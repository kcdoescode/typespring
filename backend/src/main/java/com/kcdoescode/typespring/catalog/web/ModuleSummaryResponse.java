package com.kcdoescode.typespring.catalog.web;

public record ModuleSummaryResponse(
        String slug,
        String title,
        String description,
        int sortOrder,
        long questionCount
) {
}
