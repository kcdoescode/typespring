package com.kcdoescode.typespring.catalog.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LineCallout;
import com.kcdoescode.typespring.catalog.domain.Module;
import com.kcdoescode.typespring.catalog.domain.Question;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
import com.kcdoescode.typespring.catalog.domain.Track;
import com.kcdoescode.typespring.catalog.web.QuestionDetailResponse;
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
class QuestionServiceTest {

    @Mock
    private QuestionRepository questionRepository;

    @InjectMocks
    private QuestionService questionService;

    @Test
    void getQuestionDetailComputesPreviousAndNextSlugsForMiddleQuestion() {
        Question question = buildQuestion("q-two", 2);
        when(questionRepository.findWithModuleAndTrackBySlug("q-two")).thenReturn(Optional.of(question));
        when(questionRepository.findSlugsByModuleIdOrderBySortOrderAsc(10L))
                .thenReturn(List.of("q-one", "q-two", "q-three"));

        QuestionDetailResponse result = questionService.getQuestionDetail("q-two");

        assertThat(result.slug()).isEqualTo("q-two");
        assertThat(result.moduleSlug()).isEqualTo("java-basics");
        assertThat(result.moduleTitle()).isEqualTo("Java Basics");
        assertThat(result.trackSlug()).isEqualTo("core-java");
        assertThat(result.previousQuestionSlug()).isEqualTo("q-one");
        assertThat(result.nextQuestionSlug()).isEqualTo("q-three");
        assertThat(result.callouts()).containsExactly(new LineCallout(1, "Header", "Record declaration."));
    }

    @Test
    void getQuestionDetailSetsNullNeighborsAtModuleBoundaries() {
        Question first = buildQuestion("q-one", 1);
        when(questionRepository.findWithModuleAndTrackBySlug("q-one")).thenReturn(Optional.of(first));
        when(questionRepository.findSlugsByModuleIdOrderBySortOrderAsc(10L))
                .thenReturn(List.of("q-one"));

        QuestionDetailResponse result = questionService.getQuestionDetail("q-one");

        assertThat(result.previousQuestionSlug()).isNull();
        assertThat(result.nextQuestionSlug()).isNull();
    }

    @Test
    void getQuestionDetailThrowsNotFoundWhenSlugMissing() {
        when(questionRepository.findWithModuleAndTrackBySlug("missing-drill")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> questionService.getQuestionDetail("missing-drill"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Question not found: missing-drill");
        verify(questionRepository).findWithModuleAndTrackBySlug("missing-drill");
    }

    private Question buildQuestion(String slug, int sortOrder) {
        Track track = new Track("core-java", "Core Java", "Java syntax.", 1);
        Module module = new Module(track, "java-basics", "Java Basics", "Records and streams.", 1);
        ReflectionTestUtils.setField(module, "id", 10L);
        return new Question(
                module,
                slug,
                "Immutable Record DTO",
                Difficulty.BEGINNER,
                "public record UserDto(String name) {}",
                "Records hold immutable state.",
                List.of(new LineCallout(1, "Header", "Record declaration.")),
                sortOrder
        );
    }
}
