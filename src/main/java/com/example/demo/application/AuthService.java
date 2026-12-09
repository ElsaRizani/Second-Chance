package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserEntity login(String email, String password) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            throw new IllegalArgumentException("Email-i dhe fjalëkalimi janë të detyrueshëm.");
        }

        UserEntity user = userRepository.findByEmail(email.trim())
                .orElseThrow(() -> new IllegalArgumentException("Email ose fjalëkalim i gabuar."));

        if (!passwordMatches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("Email ose fjalëkalim i gabuar.");
        }

        return user;
    }

    private boolean passwordMatches(String rawPassword, String storedHash) {
        return storedHash != null && passwordEncoder.matches(rawPassword, storedHash);
    }
}