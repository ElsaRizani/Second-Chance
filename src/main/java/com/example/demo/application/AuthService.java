package com.example.demo.application;

import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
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

    // fjalekalimet si tekst i thjeshte per momentin.
    // me vone shtohet BCrypt
    private boolean passwordMatches(String rawPassword, String storedHash) {
        return storedHash != null && storedHash.equals(rawPassword);
    }
}