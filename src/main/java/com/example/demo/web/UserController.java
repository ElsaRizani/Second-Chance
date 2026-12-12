package com.example.demo.web;

import java.util.List;

import com.example.demo.application.UserRegistrationService;
import com.example.demo.application.dto.UserResponse;
import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserRegistrationService userRegistrationService;
    private final UserRepository userRepository;

    public UserController(
            UserRegistrationService userRegistrationService,
            UserRepository userRepository) {
        this.userRegistrationService = userRegistrationService;
        this.userRepository = userRepository;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/users")
    public ResponseEntity<RegistrationResponse> createUser(@RequestBody UserRequest request) {
        Long userId = userRegistrationService.createUser(
                request.email(),
                request.passwordHash(),
                request.role(),
                request.fullName());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RegistrationResponse(userId, userId, "Përdoruesi u krijua me sukses."));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/staff")
    public ResponseEntity<RegistrationResponse> createStaff(@RequestBody StaffRequest request) {
        UserRegistrationService.RegistrationIds ids = userRegistrationService.createStaff(
                request.email(),
                request.passwordHash(),
                request.fullName(),
                request.jobTitle(),
                request.licenseNumber(),
                request.clinicId());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new RegistrationResponse(ids.profileId(), ids.userId(),
                        "Profili i stafit u krijua me sukses."));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(Authentication authentication) {
        try {
            List<UserResponse> users = userRegistrationService
                    .getAllUsersForFrontend(currentUserId(authentication));
            return ResponseEntity.ok(users);
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUserById(
            Authentication authentication,
            @PathVariable Long id) {
        try {
            UserEntity user = userRegistrationService.getUserById(id, currentUserId(authentication));

            UserResponse response = new UserResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRole().toString(),
                    user.getStaffProfile() != null ? user.getStaffProfile().getJobTitle().toString() : null);

            return ResponseEntity.ok(response);
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(
            Authentication authentication,
            @PathVariable Long id,
            @RequestParam(required = false) String fullName,
            @RequestParam(required = false) RoleEnum role) {
        try {
            UserEntity updated = userRegistrationService.updateUser(
                    currentUserId(authentication), id, fullName, role);
            return ResponseEntity.ok(updated);
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(
            Authentication authentication,
            @PathVariable Long id) {
        try {
            userRegistrationService.deleteUser(currentUserId(authentication), id);
            return ResponseEntity.noContent().build();
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    private Long currentUserId(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .map(UserEntity::getId)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user no longer exists."));
    }
}