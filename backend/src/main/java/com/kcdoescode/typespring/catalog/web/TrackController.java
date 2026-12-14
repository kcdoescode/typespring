package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.service.TrackService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/tracks")
public class TrackController {

    private final TrackService trackService;

    public TrackController(TrackService trackService) {
        this.trackService = trackService;
    }

    @GetMapping
    public List<TrackResponse> listTracks() {
        return trackService.listTracks();
    }

    @GetMapping("/{trackSlug}")
    public TrackDetailResponse getTrack(@PathVariable String trackSlug) {
        return trackService.getTrackDetail(trackSlug);
    }
}
