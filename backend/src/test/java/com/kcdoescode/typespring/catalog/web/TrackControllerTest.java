package com.kcdoescode.typespring.catalog.web;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kcdoescode.typespring.catalog.service.TrackService;
import com.kcdoescode.typespring.common.GlobalExceptionHandler;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(TrackController.class)
@Import(GlobalExceptionHandler.class)
class TrackControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TrackService trackService;

    @Test
    void getTracksReturnsJsonArrayOfTrackResponses() throws Exception {
        when(trackService.listTracks()).thenReturn(List.of(
                new TrackResponse("core-java", "Core Java", "Java syntax and idioms.", 1),
                new TrackResponse("spring-boot", "Spring Boot", "Spring Boot essentials.", 2)
        ));

        mockMvc.perform(get("/api/v1/tracks"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].slug").value("core-java"))
                .andExpect(jsonPath("$[0].title").value("Core Java"))
                .andExpect(jsonPath("$[0].description").value("Java syntax and idioms."))
                .andExpect(jsonPath("$[0].sortOrder").value(1))
                .andExpect(jsonPath("$[1].slug").value("spring-boot"))
                .andExpect(jsonPath("$[1].title").value("Spring Boot"))
                .andExpect(jsonPath("$[1].sortOrder").value(2));
    }

    @Test
    void getTracksReturnsProblemDetailOnUnhandledException() throws Exception {
        when(trackService.listTracks()).thenThrow(new RuntimeException("Database unavailable"));

        mockMvc.perform(get("/api/v1/tracks"))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.title").value("Internal server error"))
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.detail").value("An unexpected error occurred."));
    }
}
