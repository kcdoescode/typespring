package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.domain.LessonType;

public record ChapterLessonSummaryResponse(
        String slug,
        String title,
        LessonType lessonType,
        int sortOrder
) {
}
