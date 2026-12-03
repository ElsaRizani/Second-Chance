package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Kontrollon kush ka qasje ne modulin e donacioneve.
 * Perdoruesi identifikohet me header-in X-User-Id (si ne UserController).
 */
@Service
public class AccessControlService {

    private final UserRepository userRepository;

    public AccessControlService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Vetem qytetaret me profil mund te dhurojne
    @Transactional(readOnly = true)
    public CitizenProfileEntity requireCitizen(Long userId) {
        UserEntity user = requireUser(userId);
        if (user.getRole() != RoleEnum.CITIZEN) {
            throw new SecurityException("Vetem qytetaret mund te bejne donacione.");
        }
        CitizenProfileEntity citizen = user.getCitizenProfile();
        if (citizen == null) {
            throw new SecurityException("Perdoruesi nuk ka profil qytetari.");
        }
        return citizen;
    }

    // Lista e te gjitha donacioneve/pagesave eshte vetem per stafin dhe adminin
    @Transactional(readOnly = true)
    public void requireStaffOrAdmin(Long userId) {
        UserEntity user = requireUser(userId);
        if (user.getRole() != RoleEnum.ADMIN && user.getRole() != RoleEnum.STAFF) {
            throw new SecurityException("Vetem stafi ose admini ka qasje ne kete veprim.");
        }
    }

    private UserEntity requireUser(Long userId) {
        if (userId == null) {
            throw new SecurityException("Kerkohet ID e perdoruesit.");
        }
        return userRepository.findById(userId)
                .orElseThrow(() -> new SecurityException("Perdoruesi nuk u gjet."));
    }
}
