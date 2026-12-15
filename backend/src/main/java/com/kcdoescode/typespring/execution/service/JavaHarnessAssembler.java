package com.kcdoescode.typespring.execution.service;

import com.kcdoescode.typespring.catalog.domain.Question;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Component;

@Component
public class JavaHarnessAssembler {

    static final String TEST_MARKER_PREFIX = "__TS_TEST__|";

    private static final List<String> DEFAULT_IMPORTS = List.of(
            "import java.io.*;",
            "import java.lang.annotation.*;",
            "import java.lang.reflect.*;",
            "import java.net.URI;",
            "import java.nio.file.*;",
            "import java.time.*;",
            "import java.util.*;",
            "import java.util.function.*;",
            "import java.util.stream.*;"
    );

    private static final String SPRING_STUB_ANNOTATIONS = """
                @Retention(RetentionPolicy.RUNTIME) @interface Service {}
                @Retention(RetentionPolicy.RUNTIME) @interface RestController {}
                @Retention(RetentionPolicy.RUNTIME) @interface Controller {}
                @Retention(RetentionPolicy.RUNTIME) @interface Autowired {}
                @Retention(RetentionPolicy.RUNTIME) @interface RequestMapping { String value() default ""; }
                @Retention(RetentionPolicy.RUNTIME) @interface GetMapping { String value() default ""; }
                @Retention(RetentionPolicy.RUNTIME) @interface PostMapping { String value() default ""; }
                @Retention(RetentionPolicy.RUNTIME) @interface PathVariable {}
                @Retention(RetentionPolicy.RUNTIME) @interface RequestBody {}
                @Retention(RetentionPolicy.RUNTIME) @interface Valid {}
                @Retention(RetentionPolicy.RUNTIME) @interface Validated {}
                @Retention(RetentionPolicy.RUNTIME) @interface ConfigurationProperties { String prefix() default ""; }
                @Retention(RetentionPolicy.RUNTIME) @interface Min { long value(); }
                @Retention(RetentionPolicy.RUNTIME) @interface NotBlank {}
                @Retention(RetentionPolicy.RUNTIME) @interface Transactional { boolean readOnly() default false; }
                @Retention(RetentionPolicy.RUNTIME) @interface RestControllerAdvice {}
                @Retention(RetentionPolicy.RUNTIME) @interface ExceptionHandler { Class<?>[] value() default {}; }
            """;

    private static final Map<String, SpringLessonSpec> SPRING_SPECS = Map.of(
            "constructor-injected-service",
            new SpringLessonSpec(
                    """
                        interface TrackRepository { List<Object> findAll(); }
                        record TrackResponse() { static TrackResponse from(Object o) { return new TrackResponse(); } }
                    """,
                    """
                        __check(1, TrackService.class.isAnnotationPresent(Service.class), "@Service annotation present");
                        __check(2, Arrays.stream(TrackService.class.getDeclaredFields()).anyMatch(f -> f.getType().equals(TrackRepository.class) && Modifier.isFinal(f.getModifiers())), "TrackRepository field is private final");
                        __check(3, Arrays.stream(TrackService.class.getDeclaredConstructors()).anyMatch(c -> c.getParameterCount() == 1 && c.getParameterTypes()[0].equals(TrackRepository.class)), "Constructor injects TrackRepository");
                        Method __listAll = TrackService.class.getDeclaredMethod("listAll");
                        Transactional __tx = __listAll.getAnnotation(Transactional.class);
                        __check(4, __tx != null && __tx.readOnly(), "@Transactional(readOnly = true) on listAll()");
                    """,
                    4
            ),
            "configuration-properties-record",
            new SpringLessonSpec(
                    "",
                    """
                        __check(1, PracticeProperties.class.isRecord(), "PracticeProperties is a record");
                        __check(2, PracticeProperties.class.isAnnotationPresent(Validated.class), "@Validated on record");
                        ConfigurationProperties __cp = PracticeProperties.class.getAnnotation(ConfigurationProperties.class);
                        __check(3, __cp != null && "typespring.practice".equals(__cp.prefix()), "@ConfigurationProperties(prefix = \\"typespring.practice\\")");
                        var __components = PracticeProperties.class.getRecordComponents();
                        __check(4, __components.length == 2 && __components[0].isAnnotationPresent(Min.class) && __components[1].isAnnotationPresent(NotBlank.class), "@Min and @NotBlank constraints on record components");
                    """,
                    4
            ),
            "transactional-write-use-case",
            new SpringLessonSpec(
                    """
                        static class ResourceNotFoundException extends RuntimeException { ResourceNotFoundException(String m) { super(m); } }
                        static class Review { void markCompleted(Instant at) {} }
                        interface ReviewRepository { Optional<Review> findById(Long id); }
                        record ReviewResponse() { static ReviewResponse from(Review r) { return new ReviewResponse(); } }
                    """,
                    """
                        __check(1, ReviewService.class.isAnnotationPresent(Service.class), "@Service annotation present");
                        Method __complete = ReviewService.class.getDeclaredMethod("complete", Long.class);
                        Transactional __tx = __complete.getAnnotation(Transactional.class);
                        __check(2, __tx != null && !__tx.readOnly(), "@Transactional write boundary on complete(Long)");
                    """,
                    2
            ),
            "get-endpoint-path-variable",
            new SpringLessonSpec(
                    """
                        record TrackDetailResponse() {}
                        interface TrackService { TrackDetailResponse getBySlug(String slug); }
                    """,
                    """
                        __check(1, TrackController.class.isAnnotationPresent(RestController.class), "@RestController annotation present");
                        RequestMapping __rm = TrackController.class.getAnnotation(RequestMapping.class);
                        __check(2, __rm != null && "/api/v1/tracks".equals(__rm.value()), "@RequestMapping(\\"/api/v1/tracks\\")");
                        Method __get = TrackController.class.getDeclaredMethod("getTrack", String.class);
                        GetMapping __gm = __get.getAnnotation(GetMapping.class);
                        __check(3, __gm != null && "/{slug}".equals(__gm.value()) && __get.getParameters()[0].isAnnotationPresent(PathVariable.class), "@GetMapping(\\"/{slug}\\") with @PathVariable");
                    """,
                    3
            ),
            "post-endpoint-with-validation",
            new SpringLessonSpec(
                    """
                        record RecordAttemptRequest() {}
                        record AttemptResponse(long id) {}
                        interface AttemptService { AttemptResponse record(RecordAttemptRequest req); }
                        AttemptService attemptService = req -> new AttemptResponse(17L);
                        static class ResponseEntity<T> {
                            static <T> BodyBuilder<T> created(URI location) { return new BodyBuilder<>(); }
                            static class BodyBuilder<T> { ResponseEntity<T> body(T body) { return new ResponseEntity<>(); } }
                        }
                    """,
                    """
                        Method __post = Main.class.getDeclaredMethod("recordAttempt", RecordAttemptRequest.class);
                        PostMapping __pm = __post.getAnnotation(PostMapping.class);
                        Parameter __param = __post.getParameters()[0];
                        __check(1, __pm != null && "/api/v1/attempts".equals(__pm.value()), "@PostMapping(\\"/api/v1/attempts\\")");
                        __check(2, __param.isAnnotationPresent(Valid.class) && __param.isAnnotationPresent(RequestBody.class), "@Valid and @RequestBody on parameter");
                    """,
                    2
            ),
            "problem-detail-exception-handler",
            new SpringLessonSpec(
                    """
                        static class ResourceNotFoundException extends RuntimeException { ResourceNotFoundException(String m) { super(m); } }
                        enum HttpStatus { NOT_FOUND }
                        static class ProblemDetail {
                            final int status;
                            final String detail;
                            String title;
                            ProblemDetail(int status, String detail) { this.status = status; this.detail = detail; }
                            static ProblemDetail forStatusAndDetail(HttpStatus status, String detail) { return new ProblemDetail(404, detail); }
                            void setTitle(String title) { this.title = title; }
                        }
                    """,
                    """
                        __check(1, GlobalExceptionHandler.class.isAnnotationPresent(RestControllerAdvice.class), "@RestControllerAdvice present");
                        Method __handler = GlobalExceptionHandler.class.getDeclaredMethod("handleNotFound", ResourceNotFoundException.class);
                        ExceptionHandler __eh = __handler.getAnnotation(ExceptionHandler.class);
                        __check(2, __eh != null && __eh.value().length == 1 && __eh.value()[0].equals(ResourceNotFoundException.class), "@ExceptionHandler(ResourceNotFoundException.class)");
                        ProblemDetail __pd = new GlobalExceptionHandler().handleNotFound(new ResourceNotFoundException("missing"));
                        __check(3, __pd != null && __pd.status == 404 && "Resource not found".equals(__pd.title), "Returns 404 ProblemDetail titled Resource not found");
                    """,
                    3
            ),
            "fix-missing-rest-controller",
            new SpringLessonSpec(
                    """
                        record CreateNoteRequest(String title) {}
                        record NoteResponse(String title) {}
                    """,
                    """
                        __check(1, NoteController.class.isAnnotationPresent(RestController.class) && !NoteController.class.isAnnotationPresent(Controller.class), "Uses @RestController instead of @Controller");
                        Method __create = NoteController.class.getDeclaredMethod("create", CreateNoteRequest.class);
                        __check(2, __create.getParameters()[0].isAnnotationPresent(RequestBody.class), "Parameter annotated with @RequestBody");
                    """,
                    2
            ),
            "constructor-injection-interview",
            new SpringLessonSpec(
                    """
                        interface OrderRepository { Optional<Object> findById(Long id); }
                        record OrderSummary() { static OrderSummary from(Object o) { return new OrderSummary(); } }
                    """,
                    """
                        Field __repoField = OrderService.class.getDeclaredField("orderRepository");
                        __check(1, Modifier.isFinal(__repoField.getModifiers()) && !__repoField.isAnnotationPresent(Autowired.class), "orderRepository is final without field @Autowired");
                        __check(2, Arrays.stream(OrderService.class.getDeclaredConstructors()).anyMatch(c -> c.getParameterCount() == 1 && c.getParameterTypes()[0].equals(OrderRepository.class)), "Constructor takes OrderRepository");
                        Method __find = OrderService.class.getDeclaredMethod("findSummary", Long.class);
                        Transactional __tx = __find.getAnnotation(Transactional.class);
                        __check(3, __tx != null && __tx.readOnly(), "@Transactional(readOnly = true) on findSummary");
                    """,
                    3
            )
    );

    public AssembledProgram assemble(Question question, String rawStudentCode) {
        String studentCode = normalizeLineEndings(rawStudentCode);
        String harness = normalizeLineEndings(question.getTestHarness()).trim();

        if (harness.isEmpty() || "main();".equals(harness)) {
            return new AssembledProgram(studentCode, false, 1);
        }

        if (harness.contains("{{STUDENT_CODE}}")) {
            return new AssembledProgram(harness.replace("{{STUDENT_CODE}}", studentCode), false, 1);
        }

        if (harness.startsWith("// Verified via")) {
            return assembleSpringLesson(question.getSlug(), studentCode);
        }

        return assembleCoreJavaHarness(studentCode, harness);
    }

    private AssembledProgram assembleSpringLesson(String slug, String studentCode) {
        ExtractedImports extracted = extractImports(studentCode, true);
        SpringLessonSpec spec = SPRING_SPECS.get(slug);
        String extraStubs = spec != null ? spec.stubs() : "";
        String checksBody = spec != null ? spec.checksBody() : "__check(1, true, \"Compiles cleanly\");";
        int expectedTests = spec != null ? spec.expectedTests() : 1;

        StringBuilder source = new StringBuilder();
        appendImports(source, extracted.imports());
        source.append("class Main {\n");
        source.append(SPRING_STUB_ANNOTATIONS);
        if (!extraStubs.isBlank()) {
            source.append(extraStubs).append("\n");
        }
        source.append(indentBlock(extracted.codeWithoutImports())).append("\n\n");
        source.append(CHECK_HELPER);
        source.append("    void main() throws Exception {\n");
        source.append(checksBody);
        source.append("    }\n");
        source.append("}\n");

        return new AssembledProgram(source.toString(), true, expectedTests);
    }

    private AssembledProgram assembleCoreJavaHarness(String studentCode, String rawHarness) {
        ExtractedImports extracted = extractImports(studentCode, false);
        StringBuilder classPrefix = new StringBuilder();
        String harness = rawHarness;

        if (harness.contains("record TrackItem(String slug, boolean active) {}")) {
            harness = harness.replace("record TrackItem(String slug, boolean active) {}", "").trim();
            if (!extracted.codeWithoutImports().contains("record TrackItem")) {
                classPrefix.append("    record TrackItem(String slug, boolean active) {}\n");
            }
        }
        if (harness.contains("enum Difficulty { BEGINNER, INTERMEDIATE, ADVANCED }")) {
            harness = harness.replace("enum Difficulty { BEGINNER, INTERMEDIATE, ADVANCED }", "").trim();
            if (!extracted.codeWithoutImports().contains("enum Difficulty")) {
                classPrefix.append("    enum Difficulty { BEGINNER, INTERMEDIATE, ADVANCED }\n");
            }
        }

        List<String> statements = splitStatements(harness);
        StringBuilder mainBody = new StringBuilder();
        int assertionCount = 0;

        for (String stmt : statements) {
            String trimmed = stmt.trim();
            if (trimmed.isEmpty()) {
                continue;
            }
            if (trimmed.startsWith("assert ")) {
                assertionCount++;
                String expr = trimmed.substring("assert ".length()).trim();
                mainBody.append("        try {\n");
                mainBody.append("            __check(")
                        .append(assertionCount)
                        .append(", (")
                        .append(expr)
                        .append("), \"Assertion failed\");\n");
                mainBody.append("        } catch (Throwable __t) {\n");
                mainBody.append("            System.out.println(\"")
                        .append(TEST_MARKER_PREFIX)
                        .append(assertionCount)
                        .append("|false|\" + __t.getClass().getSimpleName() + (__t.getMessage() != null ? \": \" + __t.getMessage() : \"\"));\n");
                mainBody.append("        }\n");
            } else {
                mainBody.append("        ").append(trimmed).append(";\n");
            }
        }

        StringBuilder source = new StringBuilder();
        appendImports(source, extracted.imports());
        source.append("class Main {\n");
        source.append(classPrefix);
        source.append(indentBlock(extracted.codeWithoutImports())).append("\n\n");
        source.append(CHECK_HELPER);
        source.append("    void main() throws Exception {\n");
        source.append(mainBody);
        source.append("    }\n");
        source.append("}\n");

        return new AssembledProgram(source.toString(), true, Math.max(1, assertionCount));
    }

    private static final String CHECK_HELPER = """
                static void __check(int index, boolean condition, String failureMessage) {
                    if (condition) {
                        System.out.println("__TS_TEST__|" + index + "|true|");
                    } else {
                        System.out.println("__TS_TEST__|" + index + "|false|" + failureMessage);
                    }
                }
            """;

    private static void appendImports(StringBuilder sb, Set<String> extraImports) {
        Set<String> merged = new LinkedHashSet<>(DEFAULT_IMPORTS);
        merged.addAll(extraImports);
        for (String imp : merged) {
            sb.append(imp).append("\n");
        }
        sb.append("\n");
    }

    private static ExtractedImports extractImports(String code, boolean stripSpringAndJakarta) {
        Set<String> imports = new LinkedHashSet<>();
        StringBuilder remaining = new StringBuilder();
        for (String line : code.split("\n", -1)) {
            String trimmed = line.trim();
            if (trimmed.startsWith("import ") && trimmed.endsWith(";")) {
                if (stripSpringAndJakarta
                        && (trimmed.startsWith("import org.springframework.")
                        || trimmed.startsWith("import jakarta."))) {
                    continue;
                }
                imports.add(trimmed);
            } else if (!trimmed.startsWith("package ")) {
                remaining.append(line).append("\n");
            }
        }
        return new ExtractedImports(imports, remaining.toString().stripTrailing());
    }

    private static List<String> splitStatements(String code) {
        List<String> statements = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inString = false;
        boolean inChar = false;
        boolean escaped = false;
        int braceDepth = 0;

        for (int i = 0; i < code.length(); i++) {
            char c = code.charAt(i);
            if (escaped) {
                current.append(c);
                escaped = false;
                continue;
            }
            if (c == '\\' && (inString || inChar)) {
                current.append(c);
                escaped = true;
                continue;
            }
            if (c == '"' && !inChar) {
                inString = !inString;
                current.append(c);
                continue;
            }
            if (c == '\'' && !inString) {
                inChar = !inChar;
                current.append(c);
                continue;
            }
            if (!inString && !inChar) {
                if (c == '{') {
                    braceDepth++;
                } else if (c == '}' && braceDepth > 0) {
                    braceDepth--;
                } else if (c == ';' && braceDepth == 0) {
                    statements.add(current.toString());
                    current.setLength(0);
                    continue;
                }
            }
            current.append(c);
        }
        if (!current.toString().isBlank()) {
            statements.add(current.toString());
        }
        return statements;
    }

    private static String indentBlock(String code) {
        StringBuilder sb = new StringBuilder();
        for (String line : code.split("\n", -1)) {
            sb.append("    ").append(line).append("\n");
        }
        return sb.toString().stripTrailing();
    }

    private static String normalizeLineEndings(String text) {
        return text.replace("\r\n", "\n").replace("\r", "\n");
    }

    public record AssembledProgram(String sourceCode, boolean structuredTests, int expectedTestCount) {
    }

    private record ExtractedImports(Set<String> imports, String codeWithoutImports) {
    }

    private record SpringLessonSpec(String stubs, String checksBody, int expectedTests) {
    }
}
