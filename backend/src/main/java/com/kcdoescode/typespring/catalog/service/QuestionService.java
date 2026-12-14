package com.kcdoescode.typespring.catalog.service;

import com.kcdoescode.typespring.catalog.domain.Question;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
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
        List<String> moduleSlugs = questionRepository
                .findSlugsByModuleIdOrderBySortOrderAsc(question.getModule().getId());
        int index = moduleSlugs.indexOf(question.getSlug());
        String previousSlug = index > 0 ? moduleSlugs.get(index - 1) : null;
        String nextSlug = index >= 0 && index + 1 < moduleSlugs.size() ? moduleSlugs.get(index + 1) : null;
        return QuestionDetailResponse.of(question, nextSlug, previousSlug);
    }
}
