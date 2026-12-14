package com.kcdoescode.typespring.catalog.web;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LessonType;
import com.kcdoescode.typespring.catalog.domain.LineCallout;
import com.kcdoescode.typespring.catalog.service.QuestionService;
import com.kcdoescode.typespring.common.GlobalExceptionHandler;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(QuestionController.class)
@Import(GlobalExceptionHandler.class)
class QuestionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private QuestionService questionService;

    @Test
    void getQuestionDetailReturnsFullDrillPayloadWithoutTestHarness() throws Exception {
        when(questionService.getQuestionDetail("hello-world")).thenReturn(new QuestionDetailResponse(
                "hello-world",
                "Hello, World!",
                Difficulty.BEGINNER,
                LessonType.STANDARD,
                "Print Hello, World! using Java 25 IO.println.",
                "void main() {\n    IO.println(\"Hello, World!\");\n}",
                "void main() {\n    // TODO\n}",
                "Hello, World!",
                "Java 25 compact main removes class boilerplate.",
                List.of(new LineCallout(1, "Compact main", "Entrypoint without outer class.")),
                "java-basics",
                "Chapter 1: First Steps",
                "core-java",
                1,
                1,
                List.of(
                        new ChapterLessonSummaryResponse("hello-world", "Hello, World!", LessonType.STANDARD, 1),
                        new ChapterLessonSummaryResponse("variables-and-types", "Variables & Primitive Types", LessonType.STANDARD, 2)
                ),
                "variables-and-types",
                null
        ));

        mockMvc.perform(get("/api/v1/questions/hello-world"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.slug").value("hello-world"))
                .andExpect(jsonPath("$.difficulty").value("BEGINNER"))
                .andExpect(jsonPath("$.lessonType").value("STANDARD"))
                .andExpect(jsonPath("$.prompt").value("Print Hello, World! using Java 25 IO.println."))
                .andExpect(jsonPath("$.starterCode").value("void main() {\n    // TODO\n}"))
                .andExpect(jsonPath("$.sampleOutput").value("Hello, World!"))
                .andExpect(jsonPath("$.chapterNumber").value(1))
                .andExpect(jsonPath("$.lessonNumber").value(1))
                .andExpect(jsonPath("$.chapterLessons.length()").value(2))
                .andExpect(jsonPath("$.chapterLessons[0].slug").value("hello-world"))
                .andExpect(jsonPath("$.chapterLessons[1].lessonType").value("STANDARD"))
                .andExpect(jsonPath("$.callouts.length()").value(1))
                .andExpect(jsonPath("$.moduleSlug").value("java-basics"))
                .andExpect(jsonPath("$.trackSlug").value("core-java"))
                .andExpect(jsonPath("$.nextQuestionSlug").value("variables-and-types"))
                .andExpect(jsonPath("$.previousQuestionSlug").doesNotExist())
                .andExpect(jsonPath("$.testHarness").doesNotExist());
    }

    @Test
    void getQuestionDetailReturnsNotFoundProblemDetailWhenMissing() throws Exception {
        when(questionService.getQuestionDetail("missing-question"))
                .thenThrow(new ResourceNotFoundException("Question not found: missing-question"));

        mockMvc.perform(get("/api/v1/questions/missing-question"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.title").value("Resource not found"))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.detail").value("Question not found: missing-question"));
    }
}
