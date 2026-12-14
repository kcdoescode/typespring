package com.kcdoescode.typespring.catalog.domain;

import com.kcdoescode.typespring.catalog.web.ChapterLessonSummaryResponse;
import com.kcdoescode.typespring.catalog.web.QuestionSummaryResponse;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    @Query("""
            SELECT new com.kcdoescode.typespring.catalog.web.QuestionSummaryResponse(
                q.slug,
                q.title,
                q.difficulty,
                q.lessonType,
                q.sortOrder
            )
            FROM Question q
            WHERE q.module.id = :moduleId
            ORDER BY q.sortOrder ASC, q.id ASC
            """)
    List<QuestionSummaryResponse> findSummariesByModuleId(@Param("moduleId") Long moduleId);

    @Query("SELECT q FROM Question q JOIN FETCH q.module m JOIN FETCH m.track WHERE q.slug = :slug")
    Optional<Question> findWithModuleAndTrackBySlug(@Param("slug") String slug);

    @Query("""
            SELECT new com.kcdoescode.typespring.catalog.web.ChapterLessonSummaryResponse(
                q.slug,
                q.title,
                q.lessonType,
                q.sortOrder
            )
            FROM Question q
            WHERE q.module.id = :moduleId
            ORDER BY q.sortOrder ASC, q.id ASC
            """)
    List<ChapterLessonSummaryResponse> findChapterLessonsByModuleId(@Param("moduleId") Long moduleId);
}
