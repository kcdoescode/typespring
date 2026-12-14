package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.domain.Difficulty;

public record QuestionSummaryResponse(
        String slug,
        String title,
        Difficulty difficulty,
        int sortOrder
) {
}
