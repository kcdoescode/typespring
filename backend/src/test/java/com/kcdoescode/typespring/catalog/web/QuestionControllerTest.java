package com.kcdoescode.typespring.catalog.web;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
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
    void getQuestionDetailReturnsFullDrillPayload() throws Exception {
        when(questionService.getQuestionDetail("immutable-record-dto")).thenReturn(new QuestionDetailResponse(
                "immutable-record-dto",
                "Immutable Record DTO",
                Difficulty.BEGINNER,
                "public record UserDto(String name) {}",
                "Records hold immutable data.",
                List.of(new LineCallout(1, "Record header", "Compact syntax.")),
                "java-basics",
                "Java Basics",
                "core-java",
                "string-formatting-and-text-blocks",
                null
        ));

        mockMvc.perform(get("/api/v1/questions/immutable-record-dto"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.slug").value("immutable-record-dto"))
                .andExpect(jsonPath("$.difficulty").value("BEGINNER"))
                .andExpect(jsonPath("$.callouts.length()").value(1))
                .andExpect(jsonPath("$.callouts[0].line").value(1))
                .andExpect(jsonPath("$.moduleSlug").value("java-basics"))
                .andExpect(jsonPath("$.trackSlug").value("core-java"))
                .andExpect(jsonPath("$.nextQuestionSlug").value("string-formatting-and-text-blocks"))
                .andExpect(jsonPath("$.previousQuestionSlug").doesNotExist());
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
