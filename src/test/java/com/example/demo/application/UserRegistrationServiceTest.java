package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.ClinicRepository;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserRegistrationServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private CitizenProfileRepository citizenProfileRepository;
    @Mock
    private StaffRepository staffRepository;
    @Mock
    private ClinicRepository clinicRepository;

    private PasswordEncoder passwordEncoder;
    private UserRegistrationService registrationService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        registrationService = new UserRegistrationService(
                userRepository,
                citizenProfileRepository,
                staffRepository,
                clinicRepository,
                passwordEncoder);
    }

    @Test
    void createUserStoresEncodedPassword() {
        when(userRepository.existsByEmail("person@example.com")).thenReturn(false);
        when(userRepository.save(any(UserEntity.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        registrationService.createUser(
                "person@example.com", "test-password", RoleEnum.CITIZEN, "Test Person");

        ArgumentCaptor<UserEntity> savedUser = ArgumentCaptor.forClass(UserEntity.class);
        verify(userRepository).save(savedUser.capture());

        String storedPassword = savedUser.getValue().getPasswordHash();
        assertNotEquals("test-password", storedPassword);
        assertTrue(passwordEncoder.matches("test-password", storedPassword));
    }
}