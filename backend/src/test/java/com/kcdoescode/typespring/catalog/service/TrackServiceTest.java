package com.kcdoescode.typespring.catalog.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kcdoescode.typespring.catalog.domain.Track;
import com.kcdoescode.typespring.catalog.domain.TrackRepository;
import com.kcdoescode.typespring.catalog.web.TrackResponse;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class TrackServiceTest {

    @Mock
    private TrackRepository trackRepository;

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
}
