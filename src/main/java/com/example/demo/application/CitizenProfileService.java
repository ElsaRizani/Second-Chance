package com.example.demo.application;

import com.example.demo.domain.CitizenProfile;
import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Map;

@Service
public class CitizenProfileService {

    private final CitizenProfileRepository citizenProfileRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    public CitizenProfileService(
            CitizenProfileRepository citizenProfileRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService) {
        this.citizenProfileRepository = citizenProfileRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
    }

    // Regjistrim publik i qytetarit te ri (krijon User me me rol CITIZEN dhe
    // menjere CitizenProfile)
    @Transactional
    public CitizenProfileEntity registerCitizen(
            String email,
            String password,
            String fullName,
            String address,
            String phone) {

        validateUniqueFields(email, phone, null);

        UserEntity userEntity = new UserEntity();
        userEntity.setEmail(email.trim());
        userEntity.setFullName(fullName.trim());
        userEntity.setPasswordHash(passwordEncoder.encode(password));
        userEntity.setRole(RoleEnum.CITIZEN);
        UserEntity savedUser = userRepository.save(userEntity);

        CitizenProfile domainProfile = new CitizenProfile(
                null,
                savedUser.getId(),
                address != null ? address.trim() : "",
                phone != null ? phone.trim() : "");

        CitizenProfileEntity profileEntity = new CitizenProfileEntity();
        profileEntity.setUserid(savedUser);
        profileEntity.setAddress(domainProfile.getAddress());
        profileEntity.setPhone(domainProfile.getPhone());

        CitizenProfileEntity savedProfile = citizenProfileRepository.save(profileEntity);

        auditLogService.log(
                "CITIZEN_REGISTERED",
                "CITIZEN_PROFILE",
                savedProfile.getId().toString(),
                Map.of(
                        "userId", savedUser.getId(),
                        "email", savedUser.getEmail(),
                        "fullName", savedUser.getFullName()
                )
        );

        return savedProfile;
    }

    // Shtim i qytetarit nga Admini
    @Transactional
    public CitizenProfileEntity createCitizenByAdmin(
            Long currentUserId,
            String email,
            String password,
            String fullName,
            String address,
            String phone) {

        requireAdmin(currentUserId);
        return registerCitizen(email, password, fullName, address, phone);
    }

    // Perditesimi i profilit (Admin mund te editoje secilin; Citizen vetem profilin
    // e vet)
    @Transactional
    public CitizenProfileEntity updateCitizenProfile(
            Long profileId,
            Long currentUserId,
            String fullName,
            String address,
            String phone) {

        UserEntity currentUser = getAuthorizedUser(currentUserId);
        CitizenProfileEntity profile = citizenProfileRepository.findById(profileId)
                .orElseThrow(
                        () -> new IllegalArgumentException("Profili i qytetarit me id " + profileId + " nuk u gjet."));

        boolean isAdmin = currentUser.getRole() == RoleEnum.ADMIN;
        boolean isOwner = profile.getUserid() != null && profile.getUserid().getId().equals(currentUserId);

        if (!isAdmin && !isOwner) {
            throw new SecurityException("Nuk keni të drejtë të përditësoni këtë profil.");
        }

        validateUniqueFields(null, phone, profileId);

        if (fullName != null && !fullName.trim().isEmpty() && profile.getUserid() != null) {
            profile.getUserid().setFullName(fullName.trim());
            userRepository.save(profile.getUserid());
        }

        if (address != null) {
            profile.setAddress(address.trim());
        }
        if (phone != null) {
            profile.setPhone(phone.trim());
        }

        CitizenProfileEntity savedProfile = citizenProfileRepository.save(profile);

        auditLogService.log(
            "CITIZEN_PROFILE_UPDATED",
            "CITIZEN_PROFILE",
            savedProfile.getId().toString(),
            Map.of(
                "updatedBy", currentUserId,
                "isAdmin", isAdmin
            )
        );
        
        return savedProfile;
    }

    // Fshirja e qytetarit (Vetem ADMIN)
    @Transactional
    public void deleteCitizen(Long profileId, Long currentUserId) {
        requireAdmin(currentUserId);

        CitizenProfileEntity profile = citizenProfileRepository.findById(profileId)
                .orElseThrow(
                        () -> new IllegalArgumentException("Profili i qytetarit me id " + profileId + " nuk u gjet."));

        UserEntity user = profile.getUserid();

        auditLogService.log(
            "CITIZEN_DELETED",
            "CITIZEN_PROFILE",
            profile.getId().toString(),
            Map.of(
                "userId", user != null ? user.getId() : -1L,
                "email", user != null ? user.getEmail() : "Unknown",
                "deletedBy", currentUserId
            )
        );

        citizenProfileRepository.delete(profile);
        if (user != null) {
            userRepository.delete(user);
        }
    }

    // Leximi i te gjithe qytetareve (Vetem ADMIN)
    @Transactional(readOnly = true)
    public List<CitizenProfileEntity> getAllCitizens(Long currentUserId) {
        requireAdmin(currentUserId);
        return citizenProfileRepository.findAll();
    }

    // Leximi i profilit sipas ID (Admin ose vete qytetari)
    @Transactional(readOnly = true)
    public CitizenProfileEntity getCitizenById(Long profileId, Long currentUserId) {
        UserEntity currentUser = getAuthorizedUser(currentUserId);
        CitizenProfileEntity profile = citizenProfileRepository.findById(profileId)
                .orElseThrow(
                        () -> new IllegalArgumentException("Profili i qytetarit me id " + profileId + " nuk u gjet."));

        boolean isAdmin = currentUser.getRole() == RoleEnum.ADMIN;
        boolean isOwner = profile.getUserid() != null && profile.getUserid().getId().equals(currentUserId);

        if (!isAdmin && !isOwner) {
            throw new SecurityException("Nuk keni te drejte te shikoni kete profil.");
        }

        return profile;
    }

    // Leximi i profilit tim nga User ID
    @Transactional(readOnly = true)
    public CitizenProfileEntity getMyProfile(Long currentUserId) {
        getAuthorizedUser(currentUserId);
        return citizenProfileRepository.findByUserid_Id(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Nuk u gjet profil qytetari per perdoruesin me id " + currentUserId));
    }

    private UserEntity getAuthorizedUser(Long currentUserId) {
        if (currentUserId == null) {
            throw new IllegalArgumentException("Header-i X-User-Id mungon ose eshte i pavlefshem.");
        }
        return userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Perdoruesi me id " + currentUserId + " nuk u gjet."));
    }

    private void requireAdmin(Long currentUserId) {
        UserEntity user = getAuthorizedUser(currentUserId);
        if (user.getRole() != RoleEnum.ADMIN) {
            throw new SecurityException("Vetem ADMIN ka te drejte te kryeje kete veprim.");
        }
    }

    private void validateUniqueFields(String email, String phone, Long currentProfileId) {
        if (email != null && userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email-i " + email + " tashmë është në përdorim.");
        }

        if (phone != null && !phone.trim().isEmpty()) {
            boolean phoneExists = citizenProfileRepository.existsByPhone(phone.trim());
            if (phoneExists) {
                if (currentProfileId == null || !isSameProfilePhone(currentProfileId, phone.trim())) {
                    throw new IllegalArgumentException("Numri i telefonit " + phone + " tashmë ekziston.");
                }
            }
        }
    }

    private boolean isSameProfilePhone(Long profileId, String phone) {
        return citizenProfileRepository.findById(profileId)
                .map(p -> phone.equals(p.getPhone()))
                .orElse(false);
    }
}
