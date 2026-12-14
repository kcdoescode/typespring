package com.kcdoescode.typespring.catalog.web;

import com.kcdoescode.typespring.catalog.service.QuestionService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/questions")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping("/{questionSlug}")
    public QuestionDetailResponse getQuestion(@PathVariable String questionSlug) {
        return questionService.getQuestionDetail(questionSlug);
    }
}
