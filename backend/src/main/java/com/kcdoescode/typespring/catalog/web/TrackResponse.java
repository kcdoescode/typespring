package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.domain.Track;

public record TrackResponse(
        String slug,
        String title,
        String description,
        int sortOrder
) {

    public static TrackResponse from(Track track) {
        return new TrackResponse(
                track.getSlug(),
                track.getTitle(),
                track.getDescription(),
                track.getSortOrder()
        );
    }
}
