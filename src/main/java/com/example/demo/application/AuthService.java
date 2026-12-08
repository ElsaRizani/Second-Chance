package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StaffRepository staffRepository;

    public AuthService(UserRepository userRepository, StaffRepository staffRepository) {
        this.userRepository = userRepository;
        this.staffRepository = staffRepository;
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

    // Per stafin kthen pozicionin (SHELTER_MANAGER, VETERINARIAN...); per te tjeret null
    @Transactional(readOnly = true)
    public String findJobTitle(UserEntity user) {
        if (user.getRole() != RoleEnum.STAFF) {
            return null;
        }
        return staffRepository.findByUser_Id(user.getId())
                .map(staff -> staff.getJobTitle() != null ? staff.getJobTitle().name() : null)
                .orElse(null);
    }

    private boolean passwordMatches(String rawPassword, String storedHash) {
        return storedHash != null && storedHash.equals(rawPassword);
    }
}