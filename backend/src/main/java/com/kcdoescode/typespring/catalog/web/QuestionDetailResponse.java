package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LineCallout;
import com.kcdoescode.typespring.catalog.domain.Module;
import com.kcdoescode.typespring.catalog.domain.Question;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record QuestionDetailResponse(
        String slug,
        String title,
        Difficulty difficulty,
        String code,
        String explanation,
        List<LineCallout> callouts,
        String moduleSlug,
        String moduleTitle,
        String trackSlug,
        @Nullable String nextQuestionSlug,
        @Nullable String previousQuestionSlug
) {

    public static QuestionDetailResponse of(
            Question question,
            @Nullable String nextQuestionSlug,
            @Nullable String previousQuestionSlug
    ) {
        Module module = question.getModule();
        return new QuestionDetailResponse(
                question.getSlug(),
                question.getTitle(),
                question.getDifficulty(),
                question.getCode(),
                question.getExplanation(),
                question.getCallouts(),
                module.getSlug(),
                module.getTitle(),
                module.getTrack().getSlug(),
                nextQuestionSlug,
                previousQuestionSlug
        );
    }
}
