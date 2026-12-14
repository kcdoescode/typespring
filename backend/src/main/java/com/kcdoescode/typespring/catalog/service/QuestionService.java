package com.kcdoescode.typespring.catalog.service;

import com.kcdoescode.typespring.catalog.domain.Question;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
import com.kcdoescode.typespring.catalog.web.ChapterLessonSummaryResponse;
import com.kcdoescode.typespring.catalog.web.QuestionDetailResponse;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;

    public QuestionService(QuestionRepository questionRepository) {
        this.questionRepository = questionRepository;
    }

    @Transactional(readOnly = true)
    public QuestionDetailResponse getQuestionDetail(String questionSlug) {
        Question question = questionRepository.findWithModuleAndTrackBySlug(questionSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found: " + questionSlug));
        List<ChapterLessonSummaryResponse> chapterLessons = questionRepository
                .findChapterLessonsByModuleId(question.getModule().getId());

        int index = -1;
        for (int i = 0; i < chapterLessons.size(); i++) {
            if (chapterLessons.get(i).slug().equals(question.getSlug())) {
                index = i;
                break;
            }
        }

        String previousSlug = index > 0 ? chapterLessons.get(index - 1).slug() : null;
        String nextSlug = index >= 0 && index + 1 < chapterLessons.size()
                ? chapterLessons.get(index + 1).slug()
                : null;
        return QuestionDetailResponse.of(question, chapterLessons, nextSlug, previousSlug);
    }
}
