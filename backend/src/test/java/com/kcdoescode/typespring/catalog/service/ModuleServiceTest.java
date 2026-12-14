package com.kcdoescode.typespring.catalog.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LessonType;
import com.kcdoescode.typespring.catalog.domain.Module;
import com.kcdoescode.typespring.catalog.domain.ModuleRepository;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
import com.kcdoescode.typespring.catalog.domain.Track;
import com.kcdoescode.typespring.catalog.web.ModuleDetailResponse;
import com.kcdoescode.typespring.catalog.web.QuestionSummaryResponse;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class ModuleServiceTest {

    @Mock
    private ModuleRepository moduleRepository;

    @Mock
    private QuestionRepository questionRepository;

    @InjectMocks
    private ModuleService moduleService;

    @Test
    void getModuleDetailReturnsParentTrackAndOrderedQuestions() {
        Track track = new Track("core-java", "Core Java", "Java syntax.", 1);
        Module module = new Module(track, "java-basics", "Chapter 1: First Steps", "Hello world and types.", 1);
        ReflectionTestUtils.setField(module, "id", 10L);

        List<QuestionSummaryResponse> questions = List.of(
                new QuestionSummaryResponse("hello-world", "Hello, World!", Difficulty.BEGINNER, LessonType.STANDARD, 1),
                new QuestionSummaryResponse("two-sum-hashmap", "Two Sum with HashMap", Difficulty.INTERMEDIATE, LessonType.INTERVIEW, 2)
        );
        when(moduleRepository.findWithTrackBySlug("java-basics")).thenReturn(Optional.of(module));
        when(questionRepository.findSummariesByModuleId(10L)).thenReturn(questions);

        ModuleDetailResponse result = moduleService.getModuleDetail("java-basics");

        assertThat(result).isEqualTo(new ModuleDetailResponse(
                "java-basics",
                "Chapter 1: First Steps",
                "Hello world and types.",
                "core-java",
                "Core Java",
                questions
        ));
        verify(moduleRepository).findWithTrackBySlug("java-basics");
        verify(questionRepository).findSummariesByModuleId(10L);
    }

    @Test
    void getModuleDetailThrowsNotFoundWhenSlugMissing() {
        when(moduleRepository.findWithTrackBySlug("missing-module")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> moduleService.getModuleDetail("missing-module"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Module not found: missing-module");
        verifyNoInteractions(questionRepository);
    }
}
