package com.kcdoescode.typespring;

import static org.assertj.core.api.Assertions.assertThat;

import com.kcdoescode.typespring.catalog.service.ModuleService;
import com.kcdoescode.typespring.catalog.service.QuestionService;
import com.kcdoescode.typespring.catalog.service.TrackService;
import com.kcdoescode.typespring.catalog.web.ModuleDetailResponse;
import com.kcdoescode.typespring.catalog.web.QuestionDetailResponse;
import com.kcdoescode.typespring.catalog.web.TrackDetailResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class TypespringApplicationTests {

    @Autowired
    private TrackService trackService;

    @Autowired
    private ModuleService moduleService;

    @Autowired
    private QuestionService questionService;

    @Test
    void contextLoadsAndCatalogSeedsAreReadable() {
        TrackDetailResponse coreJava = trackService.getTrackDetail("core-java");
        assertThat(coreJava.modules()).hasSize(2);
        assertThat(coreJava.modules()).allSatisfy(module -> assertThat(module.questionCount()).isEqualTo(3L));

        TrackDetailResponse springBoot = trackService.getTrackDetail("spring-boot");
        assertThat(springBoot.modules()).hasSize(2);
        assertThat(springBoot.modules()).allSatisfy(module -> assertThat(module.questionCount()).isEqualTo(3L));

        ModuleDetailResponse javaBasics = moduleService.getModuleDetail("java-basics");
        assertThat(javaBasics.questions()).hasSize(3);

        QuestionDetailResponse firstDrill = questionService.getQuestionDetail("immutable-record-dto");
        assertThat(firstDrill.callouts()).isNotEmpty();
        assertThat(firstDrill.previousQuestionSlug()).isNull();
        assertThat(firstDrill.nextQuestionSlug()).isEqualTo("string-formatting-and-text-blocks");
    }
}
