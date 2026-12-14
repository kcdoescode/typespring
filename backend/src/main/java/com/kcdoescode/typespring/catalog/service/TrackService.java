package com.kcdoescode.typespring.catalog.service;

import com.kcdoescode.typespring.catalog.domain.ModuleRepository;
import com.kcdoescode.typespring.catalog.domain.Track;
import com.kcdoescode.typespring.catalog.domain.TrackRepository;
import com.kcdoescode.typespring.catalog.web.ModuleSummaryResponse;
import com.kcdoescode.typespring.catalog.web.TrackDetailResponse;
import com.kcdoescode.typespring.catalog.web.TrackResponse;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TrackService {

    private final TrackRepository trackRepository;
    private final ModuleRepository moduleRepository;

    public TrackService(TrackRepository trackRepository, ModuleRepository moduleRepository) {
        this.trackRepository = trackRepository;
        this.moduleRepository = moduleRepository;
    }

    @Transactional(readOnly = true)
    public List<TrackResponse> listTracks() {
        return trackRepository.findAllByOrderBySortOrderAsc()
                .stream()
                .map(TrackResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TrackDetailResponse getTrackDetail(String trackSlug) {
        Track track = trackRepository.findBySlug(trackSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Track not found: " + trackSlug));
        List<ModuleSummaryResponse> modules = moduleRepository.findSummariesByTrackId(track.getId());
        return TrackDetailResponse.of(track, modules);
    }
}
