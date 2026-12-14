package com.kcdoescode.typespring.catalog.service;

import com.kcdoescode.typespring.catalog.domain.Module;
import com.kcdoescode.typespring.catalog.domain.ModuleRepository;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
import com.kcdoescode.typespring.catalog.web.ModuleDetailResponse;
import com.kcdoescode.typespring.catalog.web.QuestionSummaryResponse;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ModuleService {

    private final ModuleRepository moduleRepository;
    private final QuestionRepository questionRepository;

    public ModuleService(ModuleRepository moduleRepository, QuestionRepository questionRepository) {
        this.moduleRepository = moduleRepository;
        this.questionRepository = questionRepository;
    }

    @Transactional(readOnly = true)
    public ModuleDetailResponse getModuleDetail(String moduleSlug) {
        Module module = moduleRepository.findWithTrackBySlug(moduleSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found: " + moduleSlug));
        List<QuestionSummaryResponse> questions = questionRepository.findSummariesByModuleId(module.getId());
        return ModuleDetailResponse.of(module, questions);
    }
}
