package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Pozicioni i stafit (SHELTER_MANAGER, VETERINARIAN) per user-in e kycur
@Service
public class StaffInfoService {

    private final UserRepository userRepository;
    private final StaffRepository staffRepository;

    public StaffInfoService(UserRepository userRepository, StaffRepository staffRepository) {
        this.userRepository = userRepository;
        this.staffRepository = staffRepository;
    }

    // Per stafin kthen jobTitle; per qytetaret dhe adminin kthen null
    @Transactional(readOnly = true)
    public String findJobTitleByEmail(String email) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Përdoruesi nuk u gjet."));

        if (user.getRole() != RoleEnum.STAFF) {
            return null;
        }
        return staffRepository.findByUser_Id(user.getId())
                .map(staff -> staff.getJobTitle() != null ? staff.getJobTitle().name() : null)
                .orElse(null);
    }
}