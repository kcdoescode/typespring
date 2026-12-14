package com.kcdoescode.typespring.catalog.domain;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrackRepository extends JpaRepository<Track, Long> {

    List<Track> findAllByOrderBySortOrderAsc();

    Optional<Track> findBySlug(String slug);
}
