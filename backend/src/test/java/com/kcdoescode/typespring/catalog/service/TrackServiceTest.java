package com.kcdoescode.typespring.catalog.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.kcdoescode.typespring.catalog.domain.ModuleRepository;
import com.kcdoescode.typespring.catalog.domain.Track;
import com.kcdoescode.typespring.catalog.domain.TrackRepository;
import com.kcdoescode.typespring.catalog.web.ModuleSummaryResponse;
import com.kcdoescode.typespring.catalog.web.TrackDetailResponse;
import com.kcdoescode.typespring.catalog.web.TrackResponse;
import com.kcdoescode.typespring.common.ResourceNotFoundException;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class TrackServiceTest {

    @Mock
    private TrackRepository trackRepository;

    @Mock
    private ModuleRepository moduleRepository;

    @InjectMocks
    private TrackService trackService;

    @Test
    void listTracksReturnsMappedDtosInSortOrder() {
        Track coreJava = new Track(
                "core-java",
                "Core Java",
                "Java syntax and idioms.",
                1
        );
        Track springBoot = new Track(
                "spring-boot",
                "Spring Boot",
                "Controllers, services, and repositories.",
                2
        );
        when(trackRepository.findAllByOrderBySortOrderAsc()).thenReturn(List.of(coreJava, springBoot));

        List<TrackResponse> result = trackService.listTracks();

        assertThat(result).containsExactly(
                new TrackResponse("core-java", "Core Java", "Java syntax and idioms.", 1),
                new TrackResponse("spring-boot", "Spring Boot", "Controllers, services, and repositories.", 2)
        );
        verify(trackRepository).findAllByOrderBySortOrderAsc();
    }

    @Test
    void listTracksReturnsEmptyListWhenNoTracksExist() {
        when(trackRepository.findAllByOrderBySortOrderAsc()).thenReturn(List.of());

        List<TrackResponse> result = trackService.listTracks();

        assertThat(result).isEmpty();
        verify(trackRepository).findAllByOrderBySortOrderAsc();
    }

    @Test
    void getTrackDetailReturnsTrackAndOrderedModules() {
        Track coreJava = new Track("core-java", "Core Java", "Java syntax and idioms.", 1);
        ReflectionTestUtils.setField(coreJava, "id", 1L);
        List<ModuleSummaryResponse> modules = List.of(
                new ModuleSummaryResponse("java-basics", "Java Basics", "Core idioms.", 1, 3L),
                new ModuleSummaryResponse("control-flow-and-methods", "Control Flow & Methods", "Switch and Optional.", 2, 3L)
        );
        when(trackRepository.findBySlug("core-java")).thenReturn(Optional.of(coreJava));
        when(moduleRepository.findSummariesByTrackId(1L)).thenReturn(modules);

        TrackDetailResponse result = trackService.getTrackDetail("core-java");

        assertThat(result).isEqualTo(
                new TrackDetailResponse("core-java", "Core Java", "Java syntax and idioms.", modules)
        );
        verify(trackRepository).findBySlug("core-java");
        verify(moduleRepository).findSummariesByTrackId(1L);
    }

    @Test
    void getTrackDetailThrowsNotFoundWhenSlugMissing() {
        when(trackRepository.findBySlug("unknown-track")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> trackService.getTrackDetail("unknown-track"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Track not found: unknown-track");
        verifyNoInteractions(moduleRepository);
    }
}
