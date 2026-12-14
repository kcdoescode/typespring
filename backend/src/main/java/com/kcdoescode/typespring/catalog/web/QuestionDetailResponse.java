package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LessonType;
import com.kcdoescode.typespring.catalog.domain.LineCallout;
import com.kcdoescode.typespring.catalog.domain.Module;
import com.kcdoescode.typespring.catalog.domain.Question;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record QuestionDetailResponse(
        String slug,
        String title,
        Difficulty difficulty,
        LessonType lessonType,
        String prompt,
        String code,
        String starterCode,
        String sampleOutput,
        String explanation,
        List<LineCallout> callouts,
        String moduleSlug,
        String moduleTitle,
        String trackSlug,
        int chapterNumber,
        int lessonNumber,
        List<ChapterLessonSummaryResponse> chapterLessons,
        @Nullable String nextQuestionSlug,
        @Nullable String previousQuestionSlug
) {

    public static QuestionDetailResponse of(
            Question question,
            List<ChapterLessonSummaryResponse> chapterLessons,
            @Nullable String nextQuestionSlug,
            @Nullable String previousQuestionSlug
    ) {
        Module module = question.getModule();
        return new QuestionDetailResponse(
                question.getSlug(),
                question.getTitle(),
                question.getDifficulty(),
                question.getLessonType(),
                question.getPrompt(),
                question.getCode(),
                question.getStarterCode(),
                question.getSampleOutput(),
                question.getExplanation(),
                question.getCallouts(),
                module.getSlug(),
                module.getTitle(),
                module.getTrack().getSlug(),
                module.getSortOrder(),
                question.getSortOrder(),
                List.copyOf(chapterLessons),
                nextQuestionSlug,
                previousQuestionSlug
        );
    }
}
