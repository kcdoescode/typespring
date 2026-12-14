package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.domain.Module;
import java.util.List;

public record ModuleDetailResponse(
        String slug,
        String title,
        String description,
        String trackSlug,
        String trackTitle,
        List<QuestionSummaryResponse> questions
) {

    public static ModuleDetailResponse of(Module module, List<QuestionSummaryResponse> questions) {
        return new ModuleDetailResponse(
                module.getSlug(),
                module.getTitle(),
                module.getDescription(),
                module.getTrack().getSlug(),
                module.getTrack().getTitle(),
                List.copyOf(questions)
        );
    }
}
