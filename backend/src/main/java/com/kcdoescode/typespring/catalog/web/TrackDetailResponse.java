package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.domain.Track;
import java.util.List;

public record TrackDetailResponse(
        String slug,
        String title,
        String description,
        List<ModuleSummaryResponse> modules
) {

    public static TrackDetailResponse of(Track track, List<ModuleSummaryResponse> modules) {
        return new TrackDetailResponse(
                track.getSlug(),
                track.getTitle(),
                track.getDescription(),
                List.copyOf(modules)
        );
    }
}
