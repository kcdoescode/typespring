CREATE TABLE modules (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    track_id BIGINT NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
    slug VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    sort_order INT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_modules_track_sort ON modules (track_id, sort_order);

CREATE TABLE questions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    module_id BIGINT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    slug VARCHAR(120) UNIQUE NOT NULL,
    title VARCHAR(180) NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED')),
    code TEXT NOT NULL,
    explanation TEXT NOT NULL,
    callouts JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_questions_module_sort ON questions (module_id, sort_order);

INSERT INTO modules (track_id, slug, title, description, sort_order)
SELECT t.id, v.slug, v.title, v.description, v.sort_order
FROM (
    VALUES
        (
            'core-java',
            'java-basics',
            'Java Basics',
            'Practice modern Java records, text blocks, and stream transformations used in everyday backend code.',
            1
        ),
        (
            'core-java',
            'control-flow-and-methods',
            'Control Flow & Methods',
            'Drill concise switch expressions, safe Optional pipelines, and try-with-resources error handling.',
            2
        ),
        (
            'spring-boot',
            'rest-controllers',
            'REST Controllers',
            'Type clean Spring MVC endpoints with validation, ResponseEntity, and RFC 9457 ProblemDetail error handling.',
            1
        ),
        (
            'spring-boot',
            'dependency-injection',
            'Dependency Injection',
            'Reinforce constructor-injected services, typed @ConfigurationProperties records, and @Transactional boundaries.',
            2
        )
) AS v (track_slug, slug, title, description, sort_order)
JOIN tracks t ON t.slug = v.track_slug
ON CONFLICT (slug) DO NOTHING;

INSERT INTO questions (module_id, slug, title, difficulty, code, explanation, callouts, sort_order)
SELECT m.id, v.slug, v.title, v.difficulty, v.code, v.explanation, v.callouts::jsonb, v.sort_order
FROM (
    VALUES
        (
            'java-basics',
            'immutable-record-dto',
            'Immutable Record DTO',
            'BEGINNER',
            'public record TrackSummary(String slug, String title) {
    public TrackSummary {
        if (slug == null || slug.isBlank()) {
            throw new IllegalArgumentException("slug is required");
        }
        slug = slug.trim();
        title = title.strip();
    }
}',
            'Java records model immutable data carriers with minimal syntax. A compact constructor lets you validate and normalize inputs before the record fields are assigned.',
            '[
              {"line": 1, "label": "Record header", "text": "A record generates private final fields, canonical constructor, accessors, equals, hashCode, and toString."},
              {"line": 2, "label": "Compact constructor", "text": "Compact constructors omit parameters so you can validate or normalize values before field assignment."},
              {"line": 6, "label": "Implicit assignment", "text": "Reassigning a parameter updates the value stored in the field when the compact constructor completes."}
            ]',
            1
        ),
        (
            'java-basics',
            'string-formatting-and-text-blocks',
            'Formatted Text Blocks',
            'BEGINNER',
            'public String buildGreeting(String name, int streakDays) {
    String template = """
            Welcome back, %s!
            Current streak: %d days
            """;
    return template.formatted(name, streakDays);
}',
            'Text blocks eliminate escaped quotes and manual newline concatenation in multi-line strings. Pairing them with String.formatted keeps template parameters readable inline.',
            '[
              {"line": 2, "label": "Text block delimiter", "text": "Opening triple quotes require a trailing newline; shared leading indentation is stripped from the closing delimiter."},
              {"line": 6, "label": "Instance formatted()", "text": "String.formatted applies arguments directly to the text block without calling static String.format."}
            ]',
            2
        ),
        (
            'java-basics',
            'stream-filter-and-grouping',
            'Stream Filter & Map',
            'INTERMEDIATE',
            'public List<String> activeSlugs(List<TrackItem> items) {
    return items.stream()
            .filter(TrackItem::active)
            .map(TrackItem::slug)
            .sorted()
            .toList();
}',
            'Stream pipelines express filtering, projection, and sorting declaratively without mutable accumulator lists. Ending with Stream.toList() produces an unmodifiable list concisely.',
            '[
              {"line": 3, "label": "Method reference filter", "text": "Passing TrackItem::active retains only elements where the boolean accessor returns true."},
              {"line": 6, "label": "Unmodifiable toList()", "text": "Java 16+ Stream.toList() returns an unmodifiable list with less boilerplate than Collectors.toList()."}
            ]',
            3
        ),
        (
            'control-flow-and-methods',
            'switch-expression-pricing',
            'Switch Expression',
            'BEGINNER',
            'public int pointsForDifficulty(Difficulty difficulty) {
    return switch (difficulty) {
        case BEGINNER -> 10;
        case INTERMEDIATE -> 25;
        case ADVANCED -> 50;
    };
}',
            'Switch expressions return a value directly and prevent accidental fall-through bugs. When switching over an enum, the compiler verifies that every constant is handled.',
            '[
              {"line": 2, "label": "Exhaustive switch", "text": "Returning a switch expression over an enum forces every branch to be covered at compile time."},
              {"line": 3, "label": "Arrow label", "text": "Arrow cases evaluate a single expression or block and never fall through to subsequent cases."}
            ]',
            1
        ),
        (
            'control-flow-and-methods',
            'optional-or-else-throw',
            'Optional Lookup Helper',
            'INTERMEDIATE',
            'public String resolveTitle(Map<String, String> titles, String slug) {
    return Optional.ofNullable(titles.get(slug))
            .map(String::trim)
            .filter(title -> !title.isEmpty())
            .orElseThrow(() -> new IllegalArgumentException("Missing title for " + slug));
}',
            'Wrapping nullable lookups in Optional lets you chain transformations and blank checks in one expression. Using orElseThrow with a lambda avoids allocating an exception on the happy path.',
            '[
              {"line": 2, "label": "Nullable wrapping", "text": "Optional.ofNullable converts a potentially null map lookup into a safe transformation pipeline."},
              {"line": 5, "label": "Lazy exception supplier", "text": "orElseThrow accepts a supplier so the exception instance is created only when the value is missing."}
            ]',
            2
        ),
        (
            'control-flow-and-methods',
            'try-with-resources-reader',
            'Try-With-Resources',
            'INTERMEDIATE',
            'public String readFirstLine(Path file) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(file)) {
        String line = reader.readLine();
        return line != null ? line : "";
    }
}',
            'Try-with-resources guarantees that streams and readers are closed cleanly even when an exception occurs. Checking readLine() for null prevents NullPointerExceptions on empty files.',
            '[
              {"line": 2, "label": "Automatic closing", "text": "Any AutoCloseable declared inside try(...) is closed automatically when the block exits."},
              {"line": 4, "label": "EOF null guard", "text": "BufferedReader.readLine() returns null at end-of-file, so falling back to an empty string keeps callers safe."}
            ]',
            3
        ),
        (
            'rest-controllers',
            'get-endpoint-path-variable',
            'GET Endpoint with Path Variable',
            'BEGINNER',
            '@RestController
@RequestMapping("/api/v1/tracks")
public class TrackController {
    private final TrackService trackService;
    public TrackController(TrackService trackService) {
        this.trackService = trackService;
    }
    @GetMapping("/{slug}")
    public TrackDetailResponse getTrack(@PathVariable String slug) {
        return trackService.getBySlug(slug);
    }
}',
            'Spring MVC controllers delegate business work to injected services and return record DTOs directly. Path variables extract clean resource identifiers straight from REST URLs.',
            '[
              {"line": 1, "label": "@RestController", "text": "Combines @Controller and @ResponseBody so return values serialize directly to JSON."},
              {"line": 5, "label": "Constructor injection", "text": "A single constructor lets Spring wire dependencies without field-level @Autowired."},
              {"line": 9, "label": "@PathVariable binding", "text": "Binds the {slug} URI template segment to the method parameter and returns a DTO record."}
            ]',
            1
        ),
        (
            'rest-controllers',
            'post-endpoint-with-validation',
            'Validated POST Endpoint',
            'INTERMEDIATE',
            '@PostMapping("/api/v1/attempts")
public ResponseEntity<AttemptResponse> recordAttempt(
        @Valid @RequestBody RecordAttemptRequest request
) {
    AttemptResponse created = attemptService.record(request);
    URI location = URI.create("/api/v1/attempts/" + created.id());
    return ResponseEntity.created(location).body(created);
}',
            'Combining @Valid with @RequestBody enforces Bean Validation constraints before your handler executes. Returning ResponseEntity.created sets HTTP 201 and a Location header alongside the created DTO.',
            '[
              {"line": 3, "label": "@Valid trigger", "text": "Runs Jakarta Bean Validation on the request record and throws MethodArgumentNotValidException if invalid."},
              {"line": 7, "label": "201 Created response", "text": "ResponseEntity.created populates the 201 status code, Location header, and JSON response body."}
            ]',
            2
        ),
        (
            'rest-controllers',
            'problem-detail-exception-handler',
            'RFC 9457 ProblemDetail Handler',
            'INTERMEDIATE',
            '@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleNotFound(ResourceNotFoundException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, ex.getMessage());
        problem.setTitle("Resource not found");
        return problem;
    }
}',
            'Centralizing error translation in a @RestControllerAdvice keeps controllers free of try-catch boilerplate. Spring''s ProblemDetail emits standard RFC 9457 JSON error payloads automatically.',
            '[
              {"line": 1, "label": "@RestControllerAdvice", "text": "Applies exception handlers globally across all @RestController endpoints."},
              {"line": 5, "label": "ProblemDetail factory", "text": "ProblemDetail.forStatusAndDetail builds an RFC 9457 payload serialized as application/problem+json."}
            ]',
            3
        ),
        (
            'dependency-injection',
            'constructor-injected-service',
            'Constructor-Injected Service',
            'BEGINNER',
            '@Service
public class TrackService {
    private final TrackRepository repository;
    public TrackService(TrackRepository repository) {
        this.repository = repository;
    }
    @Transactional(readOnly = true)
    public List<TrackResponse> listAll() {
        return repository.findAll().stream().map(TrackResponse::from).toList();
    }
}',
            'Constructor injection makes required collaborators explicit and enables plain-Java unit testing with mocks. Marking query methods readOnly lets JPA and the database skip dirty-checking overhead.',
            '[
              {"line": 3, "label": "Immutable dependency", "text": "Private final fields guarantee dependencies are initialized once and never mutated."},
              {"line": 7, "label": "Read-only transaction", "text": "@Transactional belongs on service methods; readOnly = true optimizes read queries."}
            ]',
            1
        ),
        (
            'dependency-injection',
            'configuration-properties-record',
            'Typed Configuration Properties',
            'INTERMEDIATE',
            '@Validated
@ConfigurationProperties(prefix = "typespring.practice")
public record PracticeProperties(
        @Min(1) int defaultTargetWpm,
        @NotBlank String defaultTrackSlug
) {
}',
            'Binding configuration properties to a Java record eliminates scattered @Value strings across beans. Adding @Validated validates constraints at application startup so missing config fails fast.',
            '[
              {"line": 2, "label": "Typed prefix binding", "text": "Maps YAML keys under typespring.practice directly onto immutable record components."},
              {"line": 4, "label": "Startup validation", "text": "@Validated enforces @Min and @NotBlank checks during context startup before traffic arrives."}
            ]',
            2
        ),
        (
            'dependency-injection',
            'transactional-write-use-case',
            'Transactional Write Service',
            'ADVANCED',
            '@Service
public class ReviewService {
    private final ReviewRepository reviews;
    public ReviewService(ReviewRepository reviews) { this.reviews = reviews; }
    @Transactional
    public ReviewResponse complete(Long reviewId) {
        Review review = reviews.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found"));
        review.markCompleted(Instant.now());
        return ReviewResponse.from(review);
    }
}',
            'Transactional service methods coordinate database reads, domain mutations, and exception rollbacks atomically. JPA tracks changes on managed entities automatically and maps the result to a DTO before returning.',
            '[
              {"line": 5, "label": "Transaction boundary", "text": "@Transactional commits both the lookup and mutation together or rolls back on runtime exceptions."},
              {"line": 9, "label": "Managed dirty checking", "text": "Mutating a managed entity inside a transaction flushes the update automatically at commit time."},
              {"line": 10, "label": "DTO boundary", "text": "Returning ReviewResponse prevents leaking JPA entities beyond the service boundary."}
            ]',
            3
        )
) AS v (module_slug, slug, title, difficulty, code, explanation, callouts, sort_order)
JOIN modules m ON m.slug = v.module_slug
ON CONFLICT (slug) DO NOTHING;
