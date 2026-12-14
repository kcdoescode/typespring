package com.kcdoescode.typespring;

import static org.assertj.core.api.Assertions.assertThat;

import com.kcdoescode.typespring.catalog.domain.LessonType;
import com.kcdoescode.typespring.catalog.domain.Question;
import com.kcdoescode.typespring.catalog.domain.QuestionRepository;
import com.kcdoescode.typespring.catalog.service.ModuleService;
import com.kcdoescode.typespring.catalog.service.QuestionService;
import com.kcdoescode.typespring.catalog.service.TrackService;
import com.kcdoescode.typespring.catalog.web.ModuleDetailResponse;
import com.kcdoescode.typespring.catalog.web.ModuleSummaryResponse;
import com.kcdoescode.typespring.catalog.web.QuestionDetailResponse;
import com.kcdoescode.typespring.catalog.web.TrackDetailResponse;
import java.util.List;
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

    @Autowired
    private QuestionRepository questionRepository;

    @Test
    void contextLoadsAndV3CurriculumSeedsAreComplete() {
        TrackDetailResponse coreJava = trackService.getTrackDetail("core-java");
        assertThat(coreJava.modules())
                .extracting(ModuleSummaryResponse::slug)
                .containsExactly(
                        "java-basics",
                        "control-flow-and-methods",
                        "methods-and-arrays",
                        "modern-java-and-io",
                        "java-interview-lab"
                );
        assertThat(coreJava.modules())
                .extracting(ModuleSummaryResponse::questionCount)
                .containsExactly(3L, 3L, 2L, 6L, 2L);

        TrackDetailResponse springBoot = trackService.getTrackDetail("spring-boot");
        assertThat(springBoot.modules())
                .extracting(ModuleSummaryResponse::slug)
                .containsExactly(
                        "dependency-injection",
                        "rest-controllers",
                        "spring-interview-lab"
                );
        assertThat(springBoot.modules())
                .extracting(ModuleSummaryResponse::questionCount)
                .containsExactly(3L, 3L, 2L);

        ModuleDetailResponse chapter1 = moduleService.getModuleDetail("java-basics");
        assertThat(chapter1.questions()).hasSize(3);

        QuestionDetailResponse helloWorld = questionService.getQuestionDetail("hello-world");
        assertThat(helloWorld.chapterNumber()).isEqualTo(1);
        assertThat(helloWorld.lessonNumber()).isEqualTo(1);
        assertThat(helloWorld.code()).contains("IO.println(\"Hello, World!\")");
        assertThat(helloWorld.chapterLessons()).hasSize(3);
        assertThat(helloWorld.previousQuestionSlug()).isNull();
        assertThat(helloWorld.nextQuestionSlug()).isEqualTo("variables-and-types");

        QuestionDetailResponse twoSum = questionService.getQuestionDetail("two-sum-hashmap");
        assertThat(twoSum.lessonType()).isEqualTo(LessonType.INTERVIEW);

        QuestionDetailResponse debugSpring = questionService.getQuestionDetail("fix-missing-rest-controller");
        assertThat(debugSpring.lessonType()).isEqualTo(LessonType.DEBUG);

        List<Question> allQuestions = questionRepository.findAll();
        assertThat(allQuestions).hasSize(24);
        assertThat(allQuestions).allSatisfy(q -> {
            assertThat(q.getPrompt()).isNotBlank();
            assertThat(q.getStarterCode()).isNotBlank();
            assertThat(q.getSampleOutput()).isNotBlank();
            assertThat(q.getCallouts()).isNotEmpty();
        });
    }
}
