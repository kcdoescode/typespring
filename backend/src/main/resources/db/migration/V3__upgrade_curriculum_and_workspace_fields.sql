ALTER TABLE questions
    ADD COLUMN IF NOT EXISTS prompt TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS starter_code TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS sample_output TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS test_harness TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS lesson_type VARCHAR(20) NOT NULL DEFAULT 'STANDARD'
        CHECK (lesson_type IN ('STANDARD', 'DEBUG', 'INTERVIEW'));

INSERT INTO modules (track_id, slug, title, description, sort_order)
SELECT t.id, v.slug, v.title, v.description, v.sort_order
FROM (
    VALUES
        (
            'core-java',
            'java-basics',
            'Chapter 1: First Steps',
            'Start from scratch with Java 25 Hello, World!, primitive variables, and clean string manipulation.',
            1
        ),
        (
            'core-java',
            'control-flow-and-methods',
            'Chapter 2: Decisions & Loops',
            'Master conditional branching with if / else, modern arrow switch expressions, and counting for loops.',
            2
        ),
        (
            'core-java',
            'methods-and-arrays',
            'Chapter 3: Methods & Collections',
            'Extract reusable helper methods and iterate cleanly over typed Java lists with for-each loops.',
            3
        ),
        (
            'core-java',
            'modern-java-and-io',
            'Chapter 4: Modern Java & I/O',
            'Build fluency with records, text blocks, streams, exhaustive switch expressions, Optional, and try-with-resources.',
            4
        ),
        (
            'core-java',
            'java-interview-lab',
            'Chapter 5: Java Interview Lab',
            'Solve classic Java coding interview problems and debug subtle runtime defects.',
            5
        ),
        (
            'spring-boot',
            'dependency-injection',
            'Chapter 1: Spring Core & DI',
            'Master constructor-injected services, typed @ConfigurationProperties records, and @Transactional boundaries.',
            1
        ),
        (
            'spring-boot',
            'rest-controllers',
            'Chapter 2: REST APIs & DTOs',
            'Build clean Spring MVC endpoints with path variables, Bean Validation, and RFC 9457 ProblemDetail responses.',
            2
        ),
        (
            'spring-boot',
            'spring-interview-lab',
            'Chapter 3: Spring Boot Interview Lab',
            'Diagnose broken Spring MVC controllers and refactor legacy field injection into immutable constructor injection.',
            3
        )
) AS v (track_slug, slug, title, description, sort_order)
JOIN tracks t ON t.slug = v.track_slug
ON CONFLICT (slug) DO UPDATE SET
    track_id = EXCLUDED.track_id,
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    sort_order = EXCLUDED.sort_order,
    updated_at = NOW();

INSERT INTO questions (
    module_id,
    slug,
    title,
    difficulty,
    lesson_type,
    sort_order,
    prompt,
    code,
    starter_code,
    sample_output,
    test_harness,
    explanation,
    callouts
)
SELECT
    m.id,
    v.slug,
    v.title,
    v.difficulty,
    v.lesson_type,
    v.sort_order,
    v.prompt,
    v.code,
    v.starter_code,
    v.sample_output,
    v.test_harness,
    v.explanation,
    v.callouts::jsonb
FROM (
    VALUES
        -- Core Java Chapter 1: First Steps
        (
            'java-basics',
            'hello-world',
            'Hello, World!',
            'BEGINNER',
            'STANDARD',
            1,
            $prompt$Write a Java 25 compact main method that prints "Hello, World!" to standard output. Use IO.println so no explicit class declaration is needed.$prompt$,
            $code$void main() {
    IO.println("Hello, World!");
}$code$,
            $starter$void main() {
    // Print Hello, World! using IO.println
}$starter$,
            $out$Hello, World!$out$,
            $test$main();$test$,
            'Java 25 compact source files let beginners write void main() directly without public static void main boilerplate. The java.lang.IO helper prints a line cleanly with IO.println.',
            $json$[
              {"line": 1, "label": "Compact main", "text": "Java 25 allows an instance main() method directly in a compact source file without a surrounding class."},
              {"line": 2, "label": "IO.println", "text": "IO.println writes the text followed by a newline without importing System.out."}
            ]$json$
        ),
        (
            'java-basics',
            'variables-and-types',
            'Variables & Primitive Types',
            'BEGINNER',
            'STANDARD',
            2,
            $prompt$Declare an int streak, a double accuracy, and a boolean active for a practice session. Print a single formatted summary line containing all three values.$prompt$,
            $code$void main() {
    int streak = 5;
    double accuracy = 98.5;
    boolean active = true;
    IO.println("Streak: " + streak + ", Accuracy: " + accuracy + "%, Active: " + active);
}$code$,
            $starter$void main() {
    int streak = 5;
    // Declare double accuracy = 98.5 and boolean active = true, then print the summary
}$starter$,
            $out$Streak: 5, Accuracy: 98.5%, Active: true$out$,
            $test$main();$test$,
            'Java uses statically typed primitives like int, double, and boolean so type errors are caught at compile time. Choosing clear primitive types keeps numeric calculations fast and readable.',
            $json$[
              {"line": 2, "label": "Primitive int", "text": "Stores whole numbers such as counts and streak days without object allocation."},
              {"line": 3, "label": "Primitive double", "text": "Represents 64-bit floating-point values for percentages and measurements."},
              {"line": 4, "label": "Primitive boolean", "text": "Holds strictly true or false flags for conditional checks."}
            ]$json$
        ),
        (
            'java-basics',
            'strings-and-concatenation',
            'Working with Strings',
            'BEGINNER',
            'STANDARD',
            3,
            $prompt$Normalize a student track slug by trimming surrounding spaces and converting it to uppercase. Print the formatted label alongside the trimmed character count.$prompt$,
            $code$void main() {
    String rawTrack = "  core-java  ";
    String clean = rawTrack.trim().toUpperCase();
    IO.println(clean + " (" + clean.length() + ")");
}$code$,
            $starter$void main() {
    String rawTrack = "  core-java  ";
    // Trim spaces, convert to uppercase, and print "<CLEAN> (<LENGTH>)"
}$starter$,
            $out$CORE-JAVA (9)$out$,
            $test$main();$test$,
            'Java Strings are immutable, so methods like trim() and toUpperCase() return new String instances rather than mutating the original text. Chaining string methods keeps normalization concise.',
            $json$[
              {"line": 2, "label": "String literal", "text": "Creates a String reference with leading and trailing spaces."},
              {"line": 3, "label": "Method chaining", "text": "trim() removes outer whitespace and toUpperCase() returns a new uppercase String."}
            ]$json$
        ),

        -- Core Java Chapter 2: Decisions & Loops
        (
            'control-flow-and-methods',
            'if-else-conditions',
            'Making Decisions with if / else',
            'BEGINNER',
            'STANDARD',
            1,
            $prompt$Implement gradeAccuracy(int accuracy) to return "Mastered" for 95 or higher, "Passing" for 80 to 94, and "Keep practicing" otherwise. Use clean if / else if / else branching.$prompt$,
            $code$String gradeAccuracy(int accuracy) {
    if (accuracy >= 95) {
        return "Mastered";
    } else if (accuracy >= 80) {
        return "Passing";
    }
    return "Keep practicing";
}$code$,
            $starter$String gradeAccuracy(int accuracy) {
    // Return "Mastered" (>= 95), "Passing" (>= 80), or "Keep practicing"
    return "";
}$starter$,
            $out$Mastered
Passing
Keep practicing$out$,
            $test$assert "Mastered".equals(gradeAccuracy(97)); assert "Passing".equals(gradeAccuracy(85)); assert "Keep practicing".equals(gradeAccuracy(72));$test$,
            'Ordered if / else if chains evaluate conditions top to bottom and exit on the first matching branch. Returning early keeps control flow flat and easy to verify.',
            $json$[
              {"line": 2, "label": "Upper threshold", "text": "Checking >= 95 first handles the highest tier before evaluating lower bounds."},
              {"line": 4, "label": "Secondary branch", "text": "Only runs when accuracy is below 95 and at least 80."}
            ]$json$
        ),
        (
            'control-flow-and-methods',
            'switch-expressions',
            'Modern switch Expressions',
            'BEGINNER',
            'STANDARD',
            2,
            $prompt$Implement labelForTrack(String slug) using a Java switch expression with arrow cases. Map "core-java" to "Core Java", "spring-boot" to "Spring Boot", and any other slug to "General".$prompt$,
            $code$String labelForTrack(String slug) {
    return switch (slug) {
        case "core-java" -> "Core Java";
        case "spring-boot" -> "Spring Boot";
        default -> "General";
    };
}$code$,
            $starter$String labelForTrack(String slug) {
    return switch (slug) {
        // Add arrow cases for "core-java", "spring-boot", and default
    };
}$starter$,
            $out$Core Java
Spring Boot
General$out$,
            $test$assert "Core Java".equals(labelForTrack("core-java")); assert "Spring Boot".equals(labelForTrack("spring-boot")); assert "General".equals(labelForTrack("other"));$test$,
            'Arrow switch expressions evaluate only the matching case with zero fall-through risk. Returning the switch directly avoids declaring an uninitialized temporary variable.',
            $json$[
              {"line": 2, "label": "Switch expression", "text": "Produces a value directly and requires a semicolon after the closing brace."},
              {"line": 5, "label": "Default branch", "text": "String switches are not closed over a fixed set, so default guarantees exhaustiveness."}
            ]$json$
        ),
        (
            'control-flow-and-methods',
            'for-and-while-loops',
            'Counting with for Loops',
            'BEGINNER',
            'STANDARD',
            3,
            $prompt$Implement sumRange(int limit) to compute the sum of integers from 1 through limit inclusive. Use a classic counting for loop and return the accumulated total.$prompt$,
            $code$int sumRange(int limit) {
    int total = 0;
    for (int i = 1; i <= limit; i++) {
        total += i;
    }
    return total;
}$code$,
            $starter$int sumRange(int limit) {
    int total = 0;
    // Sum integers from 1 to limit inclusive
    return total;
}$starter$,
            $out$15$out$,
            $test$assert sumRange(5) == 15; assert sumRange(0) == 0;$test$,
            'A standard for loop groups loop initialization, continuation condition, and increment in one header. Initializing the accumulator before the loop keeps iteration predictable.',
            $json$[
              {"line": 3, "label": "Inclusive bound", "text": "Using i <= limit ensures the final integer limit is included in the sum."},
              {"line": 4, "label": "Compound assignment", "text": "total += i adds the current loop counter into the running sum."}
            ]$json$
        ),

        -- Core Java Chapter 3: Methods & Collections
        (
            'methods-and-arrays',
            'first-reusable-method',
            'Writing a Reusable Method',
            'BEGINNER',
            'STANDARD',
            1,
            $prompt$Write computeWpm(int correctChars, int seconds) returning words per minute rounded to the nearest integer. Guard seconds with Math.max(seconds, 1) and treat 5 characters as one word.$prompt$,
            $code$int computeWpm(int correctChars, int seconds) {
    double minutes = Math.max(seconds, 1) / 60.0;
    double words = correctChars / 5.0;
    return (int) Math.round(words / minutes);
}$code$,
            $starter$int computeWpm(int correctChars, int seconds) {
    // Convert seconds to minutes (minimum 1s), divide by 5 chars/word, and round
    return 0;
}$starter$,
            $out$60$out$,
            $test$assert computeWpm(150, 30) == 60; assert computeWpm(0, 0) == 0;$test$,
            'Small pure methods isolate calculations like WPM math so they can be tested without UI or database dependencies. Dividing by 60.0 and 5.0 forces floating-point division before rounding.',
            $json$[
              {"line": 2, "label": "Division guard", "text": "Math.max(seconds, 1) prevents division by zero on sub-second runs."},
              {"line": 3, "label": "Floating-point literal", "text": "Dividing by 5.0 instead of 5 preserves fractional words prior to rounding."}
            ]$json$
        ),
        (
            'methods-and-arrays',
            'lists-and-for-each',
            'Looping Over a List',
            'INTERMEDIATE',
            'STANDARD',
            2,
            $prompt$Implement countPassing(List<Integer> scores, int threshold) to count how many scores are greater than or equal to threshold. Iterate using an enhanced for-each loop.$prompt$,
            $code$int countPassing(List<Integer> scores, int threshold) {
    int count = 0;
    for (int score : scores) {
        if (score >= threshold) {
            count++;
        }
    }
    return count;
}$code$,
            $starter$int countPassing(List<Integer> scores, int threshold) {
    int count = 0;
    // Loop over scores and increment count when score >= threshold
    return count;
}$starter$,
            $out$2$out$,
            $test$assert countPassing(List.of(75, 88, 96), 80) == 2;$test$,
            'Enhanced for-each loops traverse any List cleanly without off-by-one index errors. Declaring the loop variable as primitive int unboxes each Integer automatically.',
            $json$[
              {"line": 3, "label": "Enhanced for-each", "text": "Iterates over every element in scores without managing an index counter."},
              {"line": 4, "label": "Threshold check", "text": "Counts only scores meeting or exceeding the passing threshold."}
            ]$json$
        ),

        -- Core Java Chapter 4: Modern Java & I/O (existing V2 drills + workspace fields)
        (
            'modern-java-and-io',
            'immutable-record-dto',
            'Immutable Record DTO',
            'BEGINNER',
            'STANDARD',
            1,
            $prompt$Create a Java record TrackSummary(String slug, String title) with a compact constructor. Reject null or blank slugs with IllegalArgumentException and trim both strings.$prompt$,
            $code$public record TrackSummary(String slug, String title) {
    public TrackSummary {
        if (slug == null || slug.isBlank()) {
            throw new IllegalArgumentException("slug is required");
        }
        slug = slug.trim();
        title = title.strip();
    }
}$code$,
            $starter$public record TrackSummary(String slug, String title) {
    public TrackSummary {
        // Validate slug is non-blank, then trim slug and strip title
    }
}$starter$,
            $out$TrackSummary[slug=core-java, title=Core Java]$out$,
            $test$var s = new TrackSummary(" core-java ", " Core Java "); assert "core-java".equals(s.slug()); assert "Core Java".equals(s.title());$test$,
            'Java records model immutable data carriers with minimal syntax. A compact constructor lets you validate and normalize inputs before the record fields are assigned.',
            $json$[
              {"line": 1, "label": "Record header", "text": "A record generates private final fields, canonical constructor, accessors, equals, hashCode, and toString."},
              {"line": 2, "label": "Compact constructor", "text": "Compact constructors omit parameters so you can validate or normalize values before field assignment."},
              {"line": 6, "label": "Implicit assignment", "text": "Reassigning a parameter updates the value stored in the field when the compact constructor completes."}
            ]$json$
        ),
        (
            'modern-java-and-io',
            'string-formatting-and-text-blocks',
            'Formatted Text Blocks',
            'BEGINNER',
            'STANDARD',
            2,
            $prompt$Implement buildGreeting(String name, int streakDays) using a two-line Java text block and String.formatted. Output "Welcome back, <name>!" on line 1 and "Current streak: <streakDays> days" on line 2.$prompt$,
            $code$public String buildGreeting(String name, int streakDays) {
    String template = """
            Welcome back, %s!
            Current streak: %d days
            """;
    return template.formatted(name, streakDays);
}$code$,
            $starter$public String buildGreeting(String name, int streakDays) {
    // Define a multi-line text block and format name and streakDays
    return "";
}$starter$,
            $out$Welcome back, Ada!
Current streak: 7 days$out$,
            $test$assert "Welcome back, Ada!\nCurrent streak: 7 days\n".equals(buildGreeting("Ada", 7));$test$,
            'Text blocks eliminate escaped quotes and manual newline concatenation in multi-line strings. Pairing them with String.formatted keeps template parameters readable inline.',
            $json$[
              {"line": 2, "label": "Text block delimiter", "text": "Opening triple quotes require a trailing newline; shared leading indentation is stripped from the closing delimiter."},
              {"line": 6, "label": "Instance formatted()", "text": "String.formatted applies arguments directly to the text block without calling static String.format."}
            ]$json$
        ),
        (
            'modern-java-and-io',
            'stream-filter-and-grouping',
            'Stream Filter & Map',
            'INTERMEDIATE',
            'STANDARD',
            3,
            $prompt$Implement activeSlugs(List<TrackItem> items) using a Java Stream pipeline. Filter to active items, map each to its slug, sort alphabetically, and return an unmodifiable list.$prompt$,
            $code$public List<String> activeSlugs(List<TrackItem> items) {
    return items.stream()
            .filter(TrackItem::active)
            .map(TrackItem::slug)
            .sorted()
            .toList();
}$code$,
            $starter$public List<String> activeSlugs(List<TrackItem> items) {
    // Filter active items, extract slugs, sort, and return via .toList()
    return List.of();
}$starter$,
            $out$[core-java, spring-boot]$out$,
            $test$record TrackItem(String slug, boolean active) {} assert List.of("core-java", "spring-boot").equals(activeSlugs(List.of(new TrackItem("spring-boot", true), new TrackItem("draft", false), new TrackItem("core-java", true))));$test$,
            'Stream pipelines express filtering, projection, and sorting declaratively without mutable accumulator lists. Ending with Stream.toList() produces an unmodifiable list concisely.',
            $json$[
              {"line": 3, "label": "Method reference filter", "text": "Passing TrackItem::active retains only elements where the boolean accessor returns true."},
              {"line": 6, "label": "Unmodifiable toList()", "text": "Java 16+ Stream.toList() returns an unmodifiable list with less boilerplate than Collectors.toList()."}
            ]$json$
        ),
        (
            'modern-java-and-io',
            'switch-expression-pricing',
            'Switch Expression',
            'BEGINNER',
            'STANDARD',
            4,
            $prompt$Implement pointsForDifficulty(Difficulty difficulty) using an exhaustive arrow switch expression. Return 10 for BEGINNER, 25 for INTERMEDIATE, and 50 for ADVANCED.$prompt$,
            $code$public int pointsForDifficulty(Difficulty difficulty) {
    return switch (difficulty) {
        case BEGINNER -> 10;
        case INTERMEDIATE -> 25;
        case ADVANCED -> 50;
    };
}$code$,
            $starter$public int pointsForDifficulty(Difficulty difficulty) {
    return switch (difficulty) {
        // Map BEGINNER -> 10, INTERMEDIATE -> 25, ADVANCED -> 50
    };
}$starter$,
            $out$25$out$,
            $test$enum Difficulty { BEGINNER, INTERMEDIATE, ADVANCED } assert pointsForDifficulty(Difficulty.BEGINNER) == 10; assert pointsForDifficulty(Difficulty.ADVANCED) == 50;$test$,
            'Switch expressions return a value directly and prevent accidental fall-through bugs. When switching over an enum, the compiler verifies that every constant is handled.',
            $json$[
              {"line": 2, "label": "Exhaustive switch", "text": "Returning a switch expression over an enum forces every branch to be covered at compile time."},
              {"line": 3, "label": "Arrow label", "text": "Arrow cases evaluate a single expression or block and never fall through to subsequent cases."}
            ]$json$
        ),
        (
            'modern-java-and-io',
            'optional-or-else-throw',
            'Optional Lookup Helper',
            'INTERMEDIATE',
            'STANDARD',
            5,
            $prompt$Implement resolveTitle(Map<String, String> titles, String slug) using an Optional chain. Trim the mapped value, reject empty strings, and throw IllegalArgumentException when missing.$prompt$,
            $code$public String resolveTitle(Map<String, String> titles, String slug) {
    return Optional.ofNullable(titles.get(slug))
            .map(String::trim)
            .filter(title -> !title.isEmpty())
            .orElseThrow(() -> new IllegalArgumentException("Missing title for " + slug));
}$code$,
            $starter$public String resolveTitle(Map<String, String> titles, String slug) {
    // Wrap lookup in Optional.ofNullable, trim, reject empty, or throw IllegalArgumentException
    return "";
}$starter$,
            $out$Core Java$out$,
            $test$assert "Core Java".equals(resolveTitle(Map.of("core-java", "  Core Java  "), "core-java"));$test$,
            'Wrapping nullable lookups in Optional lets you chain transformations and blank checks in one expression. Using orElseThrow with a lambda avoids allocating an exception on the happy path.',
            $json$[
              {"line": 2, "label": "Nullable wrapping", "text": "Optional.ofNullable converts a potentially null map lookup into a safe transformation pipeline."},
              {"line": 5, "label": "Lazy exception supplier", "text": "orElseThrow accepts a supplier so the exception instance is created only when the value is missing."}
            ]$json$
        ),
        (
            'modern-java-and-io',
            'try-with-resources-reader',
            'Try-With-Resources',
            'INTERMEDIATE',
            'STANDARD',
            6,
            $prompt$Implement readFirstLine(Path file) using try-with-resources around Files.newBufferedReader. Return the first line or an empty string if the file has no lines.$prompt$,
            $code$public String readFirstLine(Path file) throws IOException {
    try (BufferedReader reader = Files.newBufferedReader(file)) {
        String line = reader.readLine();
        return line != null ? line : "";
    }
}$code$,
            $starter$public String readFirstLine(Path file) throws IOException {
    // Open BufferedReader in try-with-resources and safely handle null EOF
    return "";
}$starter$,
            $out$package com.kcdoescode.typespring;$out$,
            $test$Path tmp = Files.createTempFile("ts", ".txt"); Files.writeString(tmp, "hello\n"); assert "hello".equals(readFirstLine(tmp)); Files.deleteIfExists(tmp);$test$,
            'Try-with-resources guarantees that streams and readers are closed cleanly even when an exception occurs. Checking readLine() for null prevents NullPointerExceptions on empty files.',
            $json$[
              {"line": 2, "label": "Automatic closing", "text": "Any AutoCloseable declared inside try(...) is closed automatically when the block exits."},
              {"line": 4, "label": "EOF null guard", "text": "BufferedReader.readLine() returns null at end-of-file, so falling back to an empty string keeps callers safe."}
            ]$json$
        ),

        -- Core Java Chapter 5: Java Interview Lab
        (
            'java-interview-lab',
            'two-sum-hashmap',
            'Two Sum with HashMap',
            'INTERMEDIATE',
            'INTERVIEW',
            1,
            $prompt$Implement twoSum(int[] nums, int target) to return the 0-based indices of two numbers adding up to target in O(n) time. Store previously seen numbers in a HashMap<Integer, Integer>.$prompt$,
            $code$int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (seen.containsKey(complement)) {
            return new int[] { seen.get(complement), i };
        }
        seen.put(nums[i], i);
    }
    throw new IllegalArgumentException("No two sum solution");
}$code$,
            $starter$int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    // Scan once, check if target - nums[i] was seen, otherwise record nums[i] -> i
    throw new IllegalArgumentException("No two sum solution");
}$starter$,
            $out$[0, 1]$out$,
            $test$assert java.util.Arrays.equals(new int[] { 0, 1 }, twoSum(new int[] { 2, 7, 11, 15 }, 9));$test$,
            'A single-pass HashMap lookup trades O(n) space to reduce pair search from O(n^2) to O(n) time. Checking for the complement before inserting prevents reusing the same element twice.',
            $json$[
              {"line": 2, "label": "Complement lookup table", "text": "Maps each visited value to its array index for O(1) average lookup."},
              {"line": 5, "label": "Check before insert", "text": "Probing seen before putting nums[i] ensures an index is never paired with itself."}
            ]$json$
        ),
        (
            'java-interview-lab',
            'fix-null-pointer-bug',
            'Fix NullPointerException Bug',
            'INTERMEDIATE',
            'DEBUG',
            2,
            $prompt$The starter code throws a NullPointerException when slug is null because it calls slug.trim() before checking for null. Fix normalizeSlug(String slug) to return "" for null or blank inputs.$prompt$,
            $code$String normalizeSlug(String slug) {
    if (slug == null) {
        return "";
    }
    return slug.trim().toLowerCase();
}$code$,
            $starter$String normalizeSlug(String slug) {
    String trimmed = slug.trim();
    if (trimmed.isEmpty()) {
        return "";
    }
    return trimmed.toLowerCase();
}$starter$,
            $out$""
core-java$out$,
            $test$assert "".equals(normalizeSlug(null)); assert "core-java".equals(normalizeSlug("  Core-Java "));$test$,
            'Calling an instance method before guarding against null triggers a NullPointerException at runtime. Checking slug == null first handles missing input safely before trimming and lowercasing.',
            $json$[
              {"line": 2, "label": "Null guard first", "text": "Checking slug == null before calling slug.trim() prevents NullPointerException."},
              {"line": 5, "label": "Safe normalization", "text": "Once non-null is guaranteed, trim() and toLowerCase() execute safely."}
            ]$json$
        ),

        -- Spring Boot Chapter 1: Spring Core & DI
        (
            'dependency-injection',
            'constructor-injected-service',
            'Constructor-Injected Service',
            'BEGINNER',
            'STANDARD',
            1,
            $prompt$Create a Spring @Service TrackService with a private final TrackRepository injected via constructor. Add a @Transactional(readOnly = true) listAll() method mapping entities to TrackResponse DTOs.$prompt$,
            $code$@Service
public class TrackService {
    private final TrackRepository repository;
    public TrackService(TrackRepository repository) {
        this.repository = repository;
    }
    @Transactional(readOnly = true)
    public List<TrackResponse> listAll() {
        return repository.findAll().stream().map(TrackResponse::from).toList();
    }
}$code$,
            $starter$@Service
public class TrackService {
    // Inject TrackRepository via constructor and add @Transactional(readOnly = true) listAll()
}$starter$,
            $out$[{"slug":"core-java","title":"Core Java"}]$out$,
            $test$// Verified via Spring service unit and context tests$test$,
            'Constructor injection makes required collaborators explicit and enables plain-Java unit testing with mocks. Marking query methods readOnly lets JPA and the database skip dirty-checking overhead.',
            $json$[
              {"line": 3, "label": "Immutable dependency", "text": "Private final fields guarantee dependencies are initialized once and never mutated."},
              {"line": 7, "label": "Read-only transaction", "text": "@Transactional belongs on service methods; readOnly = true optimizes read queries."}
            ]$json$
        ),
        (
            'dependency-injection',
            'configuration-properties-record',
            'Typed Configuration Properties',
            'INTERMEDIATE',
            'STANDARD',
            2,
            $prompt$Define an immutable @ConfigurationProperties record PracticeProperties bound to prefix "typespring.practice". Annotate it with @Validated and enforce @Min(1) defaultTargetWpm and @NotBlank defaultTrackSlug.$prompt$,
            $code$@Validated
@ConfigurationProperties(prefix = "typespring.practice")
public record PracticeProperties(
        @Min(1) int defaultTargetWpm,
        @NotBlank String defaultTrackSlug
) {
}$code$,
            $starter$@Validated
@ConfigurationProperties(prefix = "typespring.practice")
public record PracticeProperties(
        // Add @Min(1) int defaultTargetWpm and @NotBlank String defaultTrackSlug
) {
}$starter$,
            $out$PracticeProperties[defaultTargetWpm=45, defaultTrackSlug=core-java]$out$,
            $test$// Verified via Spring Boot configuration property binding$test$,
            'Binding configuration properties to a Java record eliminates scattered @Value strings across beans. Adding @Validated validates constraints at application startup so missing config fails fast.',
            $json$[
              {"line": 2, "label": "Typed prefix binding", "text": "Maps YAML keys under typespring.practice directly onto immutable record components."},
              {"line": 4, "label": "Startup validation", "text": "@Validated enforces @Min and @NotBlank checks during context startup before traffic arrives."}
            ]$json$
        ),
        (
            'dependency-injection',
            'transactional-write-use-case',
            'Transactional Write Service',
            'ADVANCED',
            'STANDARD',
            3,
            $prompt$Write a @Transactional complete(Long reviewId) method inside ReviewService. Load the Review or throw ResourceNotFoundException, call markCompleted(Instant.now()), and return ReviewResponse.from(review).$prompt$,
            $code$@Service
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
}$code$,
            $starter$@Service
public class ReviewService {
    private final ReviewRepository reviews;
    public ReviewService(ReviewRepository reviews) { this.reviews = reviews; }
    // Add @Transactional complete(Long reviewId) returning ReviewResponse
}$starter$,
            $out$ReviewResponse[id=42, completed=true]$out$,
            $test$// Verified via Spring Data JPA transaction boundary$test$,
            'Transactional service methods coordinate database reads, domain mutations, and exception rollbacks atomically. JPA tracks changes on managed entities automatically and maps the result to a DTO before returning.',
            $json$[
              {"line": 5, "label": "Transaction boundary", "text": "@Transactional commits both the lookup and mutation together or rolls back on runtime exceptions."},
              {"line": 9, "label": "Managed dirty checking", "text": "Mutating a managed entity inside a transaction flushes the update automatically at commit time."},
              {"line": 10, "label": "DTO boundary", "text": "Returning ReviewResponse prevents leaking JPA entities beyond the service boundary."}
            ]$json$
        ),

        -- Spring Boot Chapter 2: REST APIs & DTOs
        (
            'rest-controllers',
            'get-endpoint-path-variable',
            'GET Endpoint with Path Variable',
            'BEGINNER',
            'STANDARD',
            1,
            $prompt$Write a Spring @RestController mapped to "/api/v1/tracks" with constructor-injected TrackService. Expose @GetMapping("/{slug}") binding @PathVariable String slug and returning TrackDetailResponse.$prompt$,
            $code$@RestController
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
}$code$,
            $starter$@RestController
@RequestMapping("/api/v1/tracks")
public class TrackController {
    // Inject TrackService and expose @GetMapping("/{slug}")
}$starter$,
            $out$200 OK {"slug":"core-java","title":"Core Java"}$out$,
            $test$// Verified via @WebMvcTest TrackControllerTest$test$,
            'Spring MVC controllers delegate business work to injected services and return record DTOs directly. Path variables extract clean resource identifiers straight from REST URLs.',
            $json$[
              {"line": 1, "label": "@RestController", "text": "Combines @Controller and @ResponseBody so return values serialize directly to JSON."},
              {"line": 5, "label": "Constructor injection", "text": "A single constructor lets Spring wire dependencies without field-level @Autowired."},
              {"line": 9, "label": "@PathVariable binding", "text": "Binds the {slug} URI template segment to the method parameter and returns a DTO record."}
            ]$json$
        ),
        (
            'rest-controllers',
            'post-endpoint-with-validation',
            'Validated POST Endpoint',
            'INTERMEDIATE',
            'STANDARD',
            2,
            $prompt$Implement a @PostMapping("/api/v1/attempts") handler accepting @Valid @RequestBody RecordAttemptRequest. Persist via attemptService.record(request) and return HTTP 201 Created with Location header and body.$prompt$,
            $code$@PostMapping("/api/v1/attempts")
public ResponseEntity<AttemptResponse> recordAttempt(
        @Valid @RequestBody RecordAttemptRequest request
) {
    AttemptResponse created = attemptService.record(request);
    URI location = URI.create("/api/v1/attempts/" + created.id());
    return ResponseEntity.created(location).body(created);
}$code$,
            $starter$@PostMapping("/api/v1/attempts")
public ResponseEntity<AttemptResponse> recordAttempt(
        @Valid @RequestBody RecordAttemptRequest request
) {
    // Record attempt and return ResponseEntity.created(location).body(created)
}$starter$,
            $out$201 Created Location: /api/v1/attempts/17$out$,
            $test$// Verified via Spring MVC validation and ResponseEntity contract$test$,
            'Combining @Valid with @RequestBody enforces Bean Validation constraints before your handler executes. Returning ResponseEntity.created sets HTTP 201 and a Location header alongside the created DTO.',
            $json$[
              {"line": 3, "label": "@Valid trigger", "text": "Runs Jakarta Bean Validation on the request record and throws MethodArgumentNotValidException if invalid."},
              {"line": 7, "label": "201 Created response", "text": "ResponseEntity.created populates the 201 status code, Location header, and JSON response body."}
            ]$json$
        ),
        (
            'rest-controllers',
            'problem-detail-exception-handler',
            'RFC 9457 ProblemDetail Handler',
            'INTERMEDIATE',
            'STANDARD',
            3,
            $prompt$Create a @RestControllerAdvice GlobalExceptionHandler handling ResourceNotFoundException. Build a 404 ProblemDetail with ex.getMessage() and title "Resource not found".$prompt$,
            $code$@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleNotFound(ResourceNotFoundException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, ex.getMessage());
        problem.setTitle("Resource not found");
        return problem;
    }
}$code$,
            $starter$@RestControllerAdvice
public class GlobalExceptionHandler {
    // Add @ExceptionHandler(ResourceNotFoundException.class) returning 404 ProblemDetail
}$starter$,
            $out$404 application/problem+json {"title":"Resource not found","status":404}$out$,
            $test$// Verified via @WebMvcTest 404 ProblemDetail tests$test$,
            'Centralizing error translation in a @RestControllerAdvice keeps controllers free of try-catch boilerplate. Spring''s ProblemDetail emits standard RFC 9457 JSON error payloads automatically.',
            $json$[
              {"line": 1, "label": "@RestControllerAdvice", "text": "Applies exception handlers globally across all @RestController endpoints."},
              {"line": 5, "label": "ProblemDetail factory", "text": "ProblemDetail.forStatusAndDetail builds an RFC 9457 payload serialized as application/problem+json."}
            ]$json$
        ),

        -- Spring Boot Chapter 3: Spring Boot Interview Lab
        (
            'spring-interview-lab',
            'fix-missing-rest-controller',
            'Fix Missing @RestController & @RequestBody',
            'INTERMEDIATE',
            'DEBUG',
            1,
            $prompt$The starter controller uses @Controller instead of @RestController (causing view resolution errors) and forgets @RequestBody on the POST parameter. Fix both annotations so JSON requests and responses work cleanly.$prompt$,
            $code$@RestController
@RequestMapping("/api/v1/notes")
public class NoteController {
    @PostMapping
    public NoteResponse create(@Valid @RequestBody CreateNoteRequest request) {
        return new NoteResponse(request.title());
    }
}$code$,
            $starter$@Controller
@RequestMapping("/api/v1/notes")
public class NoteController {
    @PostMapping
    public NoteResponse create(@Valid CreateNoteRequest request) {
        return new NoteResponse(request.title());
    }
}$starter$,
            $out$200 OK {"title":"Constructor DI"}$out$,
            $test$// Verified via Spring MVC @RestController and @RequestBody semantics$test$,
            'Using @Controller without @ResponseBody tells Spring MVC to resolve a template view instead of writing JSON, and omitting @RequestBody binds query/form params rather than the JSON body. Replacing @Controller with @RestController and adding @RequestBody fixes both bugs.',
            $json$[
              {"line": 1, "label": "@RestController fix", "text": "Replaces @Controller so NoteResponse serializes directly to JSON via HttpMessageConverter."},
              {"line": 5, "label": "@RequestBody fix", "text": "Deserializes the incoming JSON payload into CreateNoteRequest before @Valid runs."}
            ]$json$
        ),
        (
            'spring-interview-lab',
            'constructor-injection-interview',
            'Refactor Field Injection to Constructor Injection',
            'INTERMEDIATE',
            'INTERVIEW',
            2,
            $prompt$Refactor the legacy OrderService from field-injected @Autowired into immutable constructor injection. Make orderRepository private final and keep @Transactional(readOnly = true) on the service method.$prompt$,
            $code$@Service
public class OrderService {
    private final OrderRepository orderRepository;
    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }
    @Transactional(readOnly = true)
    public OrderSummary findSummary(Long id) {
        return OrderSummary.from(orderRepository.findById(id).orElseThrow());
    }
}$code$,
            $starter$@Service
public class OrderService {
    @Autowired
    private OrderRepository orderRepository;
    public OrderSummary findSummary(Long id) {
        return OrderSummary.from(orderRepository.findById(id).orElseThrow());
    }
}$starter$,
            $out$OrderSummary[id=101, status=PAID]$out$,
            $test$// Verified via TypeSpring constructor injection rule$test$,
            'Field injection hides dependencies, prevents fields from being final, and forces reflection in unit tests. Refactoring to a single constructor allows plain instantiation in tests and enforces non-null collaborators.',
            $json$[
              {"line": 3, "label": "Final collaborator", "text": "private final ensures OrderRepository cannot be null or reassigned after construction."},
              {"line": 4, "label": "Single constructor", "text": "Spring automatically wires constructor parameters without requiring @Autowired."},
              {"line": 7, "label": "Service transaction", "text": "@Transactional(readOnly = true) marks the query boundary on the service layer."}
            ]$json$
        )
) AS v (
    module_slug,
    slug,
    title,
    difficulty,
    lesson_type,
    sort_order,
    prompt,
    code,
    starter_code,
    sample_output,
    test_harness,
    explanation,
    callouts
)
JOIN modules m ON m.slug = v.module_slug
ON CONFLICT (slug) DO UPDATE SET
    module_id = EXCLUDED.module_id,
    title = EXCLUDED.title,
    difficulty = EXCLUDED.difficulty,
    lesson_type = EXCLUDED.lesson_type,
    sort_order = EXCLUDED.sort_order,
    prompt = EXCLUDED.prompt,
    code = EXCLUDED.code,
    starter_code = EXCLUDED.starter_code,
    sample_output = EXCLUDED.sample_output,
    test_harness = EXCLUDED.test_harness,
    explanation = EXCLUDED.explanation,
    callouts = EXCLUDED.callouts,
    updated_at = NOW();
