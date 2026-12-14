package com.kcdoescode.typespring.catalog.domain;

import com.kcdoescode.typespring.catalog.web.ModuleSummaryResponse;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ModuleRepository extends JpaRepository<Module, Long> {

    @Query("""
            SELECT new com.kcdoescode.typespring.catalog.web.ModuleSummaryResponse(
                m.slug,
                m.title,
                m.description,
                m.sortOrder,
                COUNT(q.id)
            )
            FROM Module m
            LEFT JOIN Question q ON q.module = m
            WHERE m.track.id = :trackId
            GROUP BY m.id, m.slug, m.title, m.description, m.sortOrder
            ORDER BY m.sortOrder ASC, m.id ASC
            """)
    List<ModuleSummaryResponse> findSummariesByTrackId(@Param("trackId") Long trackId);

    @Query("SELECT m FROM Module m JOIN FETCH m.track WHERE m.slug = :slug")
    Optional<Module> findWithTrackBySlug(@Param("slug") String slug);
}
