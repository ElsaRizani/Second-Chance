package com.example.demo.application;

import com.example.demo.domain.JobTitleEnum;
import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.ClinicEntity;
import com.example.demo.infrastructure.ClinicRepository;
import com.example.demo.infrastructure.StaffEntity;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Map;

@Service
public class UserRegistrationService {

    public record RegistrationIds(Long profileId, Long userId) {
    }

    private final UserRepository userRepository;
    private final CitizenProfileRepository citizenProfileRepository;
    private final StaffRepository staffRepository;
    private final ClinicRepository clinicRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public UserRegistrationService(
            UserRepository userRepository,
            CitizenProfileRepository citizenProfileRepository,
            StaffRepository staffRepository,
            ClinicRepository clinicRepository,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.citizenProfileRepository = citizenProfileRepository;
        this.staffRepository = staffRepository;
        this.clinicRepository = clinicRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public Long createUser(String email, String passwordHash, RoleEnum role, String fullName) {
        validateUser(email, passwordHash, role, fullName);

        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email ekziston tashmë.");
        }

        UserEntity user = new UserEntity();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(passwordHash));
        user.setRole(role);
        user.setFullName(fullName.trim());

        UserEntity savedUser = userRepository.save(user);

        auditLogService.log(
            "USER_CREATED",
            "USER",
            savedUser.getId().toString(),
            Map.of(
                "email", savedUser.getEmail(),
                "role", savedUser.getRole().toString()
            )
        );

        return savedUser.getId();
    }

    @Transactional
    public RegistrationIds createCitizen(
            String email,
            String passwordHash,
            String fullName,
            String address,
            String phone,
            String personalId) {

        validateUser(email, passwordHash, RoleEnum.CITIZEN, fullName);
        if (isBlank(address)) {
            throw new IllegalArgumentException("Adresa është e detyrueshme.");
        }
        if (isBlank(phone)) {
            throw new IllegalArgumentException("Telefoni është i detyrueshëm.");
        }
        if (isBlank(personalId)) {
            throw new IllegalArgumentException("Numri personal është i detyrueshëm.");
        }

        String normalizedEmail = email.trim().toLowerCase();
        String trimmedPhone = phone.trim();
        String trimmedPersonalId = personalId.trim();

        if (!trimmedPersonalId.matches("\\d{10}")) {
            throw new IllegalArgumentException("Numri personal duhet të ketë saktësisht 10 shifra.");
        }
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email ekziston tashmë.");
        }
        if (citizenProfileRepository.existsByPhone(trimmedPhone)) {
            throw new IllegalArgumentException("Numri i telefonit ekziston tashmë.");
        }
        if (citizenProfileRepository.existsByPersonalId(trimmedPersonalId)) {
            throw new IllegalArgumentException("Ky numër personal është i regjistruar tashmë.");
        }

        UserEntity user = new UserEntity();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(passwordHash));
        user.setRole(RoleEnum.CITIZEN);
        user.setFullName(fullName.trim());

        CitizenProfileEntity citizen = new CitizenProfileEntity();
        citizen.setAddress(address.trim());
        citizen.setPhone(trimmedPhone);
        citizen.setPersonalId(trimmedPersonalId);

        UserEntity savedUser = userRepository.save(user);
        citizen.setUserid(savedUser);
        savedUser.setCitizenProfile(citizen);

        CitizenProfileEntity savedCitizen = citizenProfileRepository.save(citizen);

        auditLogService.log(
            "CITIZEN_REGISTERED",
            "USER",
            savedUser.getId().toString(),
            Map.of(
                "role", "CITIZEN",
                "profileId", savedCitizen.getId()
            )
        );

        return new RegistrationIds(savedCitizen.getId(), savedUser.getId());
    }

    @Transactional
    public RegistrationIds createStaff(
            String email,
            String passwordHash,
            String fullName,
            JobTitleEnum jobTitle,
            String licenseNumber,
            Long clinicId) {

        validateUser(email, passwordHash, RoleEnum.STAFF, fullName);
        if (jobTitle == null) {
            throw new IllegalArgumentException("Titulli i punës është i detyrueshëm.");
        }

        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email ekziston tashmë.");
        }

        UserEntity user = new UserEntity();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(passwordHash));
        user.setRole(RoleEnum.STAFF);
        user.setFullName(fullName.trim());

        StaffEntity staff = new StaffEntity();
        staff.setJobTitle(jobTitle);
        staff.setLicenseNumber(isBlank(licenseNumber) ? null : licenseNumber.trim());

        if (clinicId != null) {
            ClinicEntity clinic = clinicRepository.findById(clinicId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Klinika me id " + clinicId + " nuk u gjet."));
            staff.setClinic(clinic);
        }

        UserEntity savedUser = userRepository.save(user);
        staff.setUser(savedUser);
        savedUser.setStaffProfile(staff);

        StaffEntity savedStaff = staffRepository.save(staff);

        auditLogService.log(
            "STAFF_REGISTERED",
            "USER",
            savedUser.getId().toString(),
            Map.of(
                "role", "STAFF",
                "staffId", savedStaff.getId(),
                "jobTitle", jobTitle.toString()
            )
        );

        return new RegistrationIds(savedStaff.getId(), savedUser.getId());
    }

    @Transactional(readOnly = true)
    public List<UserEntity> getAllUsers(Long requesterUserId) {
        requireAdmin(requesterUserId);
        return userRepository.findAll();
    }

    @Transactional
    public UserEntity updateUser(Long requesterUserId, Long targetUserId, String fullName, RoleEnum role) {
        requireAdmin(requesterUserId);

        UserEntity target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new IllegalArgumentException("Përdoruesi me id " + targetUserId + " nuk u gjet."));

        if (!isBlank(fullName)) {
            target.setFullName(fullName.trim());
        }
        if (role != null) {
            target.setRole(role);
        }

        UserEntity updatedUser = userRepository.save(target);

        auditLogService.log(
            "USER_UPDATED",
            "USER",
            targetUserId.toString(),
            Map.of(
                "updatedFullName", target.getFullName(),
                "updatedRole", target.getRole().toString()
            )
        );

        return updatedUser;
    }

    @Transactional
    public void deleteUser(Long requesterUserId, Long targetUserId) {
        requireAdmin(requesterUserId);

        if (!userRepository.existsById(targetUserId)) {
            throw new IllegalArgumentException("Përdoruesi me id " + targetUserId + " nuk u gjet.");
        }
        UserEntity target = userRepository.findById(targetUserId).orElseThrow(() -> new IllegalArgumentException("Përdoruesi nuk u gjet."));

        String deletedEmail = target.getEmail();
        String deletedRole = target.getRole().toString();

        userRepository.delete(target);

        auditLogService.log(
            "USER_DELETED",
            "USER",
            targetUserId.toString(),
            Map.of(
                "email", deletedEmail,
                "role", deletedRole
            )
        );
    }

    private void requireAdmin(Long requesterUserId) {
        if (requesterUserId == null) {
            throw new SecurityException("Kërkohet ID e përdoruesit që bën kërkesën.");
        }
        UserEntity requester = userRepository.findById(requesterUserId)
                .orElseThrow(() -> new IllegalArgumentException("Përdoruesi nuk u gjet."));

        if (requester.getRole() != RoleEnum.ADMIN) {
            throw new SecurityException("Vetëm ADMIN ka leje për këtë veprim.");
        }
    }

    private void validateUser(
            String email,
            String passwordHash,
            RoleEnum role,
            String fullName) {
        if (isBlank(email)) {
            throw new IllegalArgumentException("Email është i detyrueshëm.");
        }
        if (isBlank(passwordHash)) {
            throw new IllegalArgumentException("Password është i detyrueshëm.");
        }
        if (role == null) {
            throw new IllegalArgumentException("Roli është i detyrueshëm.");
        }
        if (isBlank(fullName)) {
            throw new IllegalArgumentException("Emri dhe mbiemri janë të detyrueshëm.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    @Transactional(readOnly = true)
    public List<com.example.demo.application.dto.UserResponse> getAllUsersForFrontend(Long requesterUserId) {
        requireAdmin(requesterUserId);

        return userRepository.findAll().stream().map(user -> {
            String jobTitle = null;
            if (user.getStaffProfile() != null && user.getStaffProfile().getJobTitle() != null) {
                jobTitle = user.getStaffProfile().getJobTitle().toString();
            }

            return new com.example.demo.application.dto.UserResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRole().toString(),
                    jobTitle);
        }).collect(java.util.stream.Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserEntity getUserById(Long targetUserId, Long requesterUserId) {
        requireAdmin(requesterUserId);
        return userRepository.findById(targetUserId)
                .orElseThrow(() -> new IllegalArgumentException("Përdoruesi nuk u gjet."));
    }
}