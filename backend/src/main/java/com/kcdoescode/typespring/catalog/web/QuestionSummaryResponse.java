package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.domain.Difficulty;
import com.kcdoescode.typespring.catalog.domain.LessonType;

public record QuestionSummaryResponse(
        String slug,
        String title,
        Difficulty difficulty,
        LessonType lessonType,
        int sortOrder
) {
}
