package com.kcdoescode.typespring.catalog.web;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LessonType;
import com.kcdoescode.typespring.catalog.service.ModuleService;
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

@WebMvcTest(ModuleController.class)
@Import(GlobalExceptionHandler.class)
class ModuleControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ModuleService moduleService;

    @Test
    void getModuleDetailReturnsModuleAndQuestions() throws Exception {
        when(moduleService.getModuleDetail("java-basics")).thenReturn(new ModuleDetailResponse(
                "java-basics",
                "Chapter 1: First Steps",
                "First steps in Java 25.",
                "core-java",
                "Core Java",
                List.of(new QuestionSummaryResponse(
                        "hello-world",
                        "Hello, World!",
                        Difficulty.BEGINNER,
                        LessonType.STANDARD,
                        1
                ))
        ));

        mockMvc.perform(get("/api/v1/modules/java-basics"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.slug").value("java-basics"))
                .andExpect(jsonPath("$.trackSlug").value("core-java"))
                .andExpect(jsonPath("$.trackTitle").value("Core Java"))
                .andExpect(jsonPath("$.questions.length()").value(1))
                .andExpect(jsonPath("$.questions[0].slug").value("hello-world"))
                .andExpect(jsonPath("$.questions[0].difficulty").value("BEGINNER"))
                .andExpect(jsonPath("$.questions[0].lessonType").value("STANDARD"));
    }

    @Test
    void getModuleDetailReturnsNotFoundProblemDetailWhenMissing() throws Exception {
        when(moduleService.getModuleDetail("missing-module"))
                .thenThrow(new ResourceNotFoundException("Module not found: missing-module"));

        mockMvc.perform(get("/api/v1/modules/missing-module"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.title").value("Resource not found"))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.detail").value("Module not found: missing-module"));
    }
}
