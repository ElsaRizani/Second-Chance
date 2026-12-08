package com.example.demo.web;

import com.example.demo.infrastructure.CitizenProfileEntity;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;

class CitizenProfileResponseTest {

    @Test
    void responseDoesNotExposeLegacyPersonalId() throws Exception {
        CitizenProfileEntity entity = new CitizenProfileEntity();
        entity.setPersonalId("legacy-personal-id");

        String json = new ObjectMapper().writeValueAsString(
                CitizenProfileResponse.fromEntity(entity));

        assertFalse(json.contains("personalId"));
        assertFalse(json.contains("legacy-personal-id"));
    }
}