package com.kcdoescode.typespring.catalog.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LessonType;
import com.kcdoescode.typespring.catalog.domain.LineCallout;
import com.kcdoescode.typespring.catalog.domain.Module;
import com.kcdoescode.typespring.catalog.domain.Question;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
import com.kcdoescode.typespring.catalog.domain.Track;
import com.kcdoescode.typespring.catalog.web.ChapterLessonSummaryResponse;
import com.kcdoescode.typespring.catalog.web.QuestionDetailResponse;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import java.lang.reflect.RecordComponent;
import java.util.Arrays;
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
    void getQuestionDetailComputesChapterOutlineAndNeighbors() {
        Question question = buildQuestion("q-two", 2, LessonType.INTERVIEW);
        List<ChapterLessonSummaryResponse> outline = List.of(
                new ChapterLessonSummaryResponse("q-one", "Lesson 1", LessonType.STANDARD, 1),
                new ChapterLessonSummaryResponse("q-two", "Lesson 2", LessonType.INTERVIEW, 2),
                new ChapterLessonSummaryResponse("q-three", "Lesson 3", LessonType.DEBUG, 3)
        );
        when(questionRepository.findWithModuleAndTrackBySlug("q-two")).thenReturn(Optional.of(question));
        when(questionRepository.findChapterLessonsByModuleId(10L)).thenReturn(outline);

        QuestionDetailResponse result = questionService.getQuestionDetail("q-two");

        assertThat(result.slug()).isEqualTo("q-two");
        assertThat(result.lessonType()).isEqualTo(LessonType.INTERVIEW);
        assertThat(result.prompt()).isEqualTo("Write an immutable record.");
        assertThat(result.starterCode()).isEqualTo("public record UserDto() {}");
        assertThat(result.sampleOutput()).isEqualTo("UserDto[name=Ada]");
        assertThat(result.moduleSlug()).isEqualTo("java-basics");
        assertThat(result.moduleTitle()).isEqualTo("Chapter 1: First Steps");
        assertThat(result.trackSlug()).isEqualTo("core-java");
        assertThat(result.chapterNumber()).isEqualTo(1);
        assertThat(result.lessonNumber()).isEqualTo(2);
        assertThat(result.chapterLessons()).isEqualTo(outline);
        assertThat(result.previousQuestionSlug()).isEqualTo("q-one");
        assertThat(result.nextQuestionSlug()).isEqualTo("q-three");
        assertThat(result.callouts()).containsExactly(new LineCallout(1, "Header", "Record declaration."));
        assertThat(Arrays.stream(QuestionDetailResponse.class.getRecordComponents()).map(RecordComponent::getName))
                .doesNotContain("testHarness");
    }

    @Test
    void getQuestionDetailSetsNullNeighborsAtModuleBoundaries() {
        Question first = buildQuestion("q-one", 1, LessonType.STANDARD);
        List<ChapterLessonSummaryResponse> outline = List.of(
                new ChapterLessonSummaryResponse("q-one", "Lesson 1", LessonType.STANDARD, 1)
        );
        when(questionRepository.findWithModuleAndTrackBySlug("q-one")).thenReturn(Optional.of(first));
        when(questionRepository.findChapterLessonsByModuleId(10L)).thenReturn(outline);

        QuestionDetailResponse result = questionService.getQuestionDetail("q-one");

        assertThat(result.previousQuestionSlug()).isNull();
        assertThat(result.nextQuestionSlug()).isNull();
        assertThat(result.chapterLessons()).hasSize(1);
    }

    @Test
    void getQuestionDetailThrowsNotFoundWhenSlugMissing() {
        when(questionRepository.findWithModuleAndTrackBySlug("missing-drill")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> questionService.getQuestionDetail("missing-drill"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Question not found: missing-drill");
        verify(questionRepository).findWithModuleAndTrackBySlug("missing-drill");
    }

    private Question buildQuestion(String slug, int sortOrder, LessonType lessonType) {
        Track track = new Track("core-java", "Core Java", "Java syntax.", 1);
        Module module = new Module(track, "java-basics", "Chapter 1: First Steps", "First steps.", 1);
        ReflectionTestUtils.setField(module, "id", 10L);
        return new Question(
                module,
                slug,
                "Immutable Record DTO",
                Difficulty.BEGINNER,
                lessonType,
                "Write an immutable record.",
                "public record UserDto(String name) {}",
                "public record UserDto() {}",
                "UserDto[name=Ada]",
                "SECRET_HARNESS_ASSERT",
                "Records hold immutable state.",
                List.of(new LineCallout(1, "Header", "Record declaration.")),
                sortOrder
        );
    }
}
