package com.example.demo.application;

import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.example.demo.domain.RoleEnum;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.junit.jupiter.api.Assertions.assertEquals;

@ExtendWith(MockitoExtension.class)
class CitizenProfileServiceTest {

    @Mock
    private CitizenProfileRepository citizenProfileRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private CitizenProfileService service;

    @BeforeEach
    void setUp() {
        service = new CitizenProfileService(
                citizenProfileRepository,
                userRepository,
                passwordEncoder);
    }

    @Test
    void registerCitizenCreatesProfileWithoutPersonalId() {
        when(passwordEncoder.encode("password")).thenReturn("encoded-password");
        when(userRepository.save(any(UserEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(citizenProfileRepository.save(any(CitizenProfileEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        service.registerCitizen(
                "person@example.com",
                "password",
                "Test Person",
                "Test Address",
                "044123456");

        ArgumentCaptor<CitizenProfileEntity> profileCaptor = ArgumentCaptor.forClass(CitizenProfileEntity.class);
        verify(citizenProfileRepository).save(profileCaptor.capture());

        assertNull(profileCaptor.getValue().getPersonalId());
    }

    @Test
    void updateCitizenProfilePreservesExistingPersonalId() {
        Long adminId = 1L;
        Long profileId = 2L;

        UserEntity admin = new UserEntity();
        admin.setId(adminId);
        admin.setRole(RoleEnum.ADMIN);

        CitizenProfileEntity profile = new CitizenProfileEntity();
        profile.setPersonalId("legacy-id");

        when(userRepository.findById(adminId)).thenReturn(Optional.of(admin));
        when(citizenProfileRepository.findById(profileId)).thenReturn(Optional.of(profile));
        when(citizenProfileRepository.save(any(CitizenProfileEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CitizenProfileEntity updated = service.updateCitizenProfile(
                profileId, adminId, null, "Updated address", null);

        assertEquals("legacy-id", updated.getPersonalId());
    }
}