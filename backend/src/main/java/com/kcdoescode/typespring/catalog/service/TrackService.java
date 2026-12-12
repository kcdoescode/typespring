package com.kcdoescode.typespring.catalog.service;

import com.kcdoescode.typespring.catalog.domain.TrackRepository;
import com.kcdoescode.typespring.catalog.web.TrackResponse;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TrackService {

    private final TrackRepository trackRepository;

    public TrackService(TrackRepository trackRepository) {
        this.trackRepository = trackRepository;
    }

    @Transactional(readOnly = true)
    public List<TrackResponse> listTracks() {
        return trackRepository.findAllByOrderBySortOrderAsc()
                .stream()
                .map(TrackResponse::from)
                .toList();
    }
}
