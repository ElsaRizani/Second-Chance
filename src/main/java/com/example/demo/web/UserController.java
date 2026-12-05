package com.example.demo.web;

import com.example.demo.application.UserRegistrationService;
import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.UserEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserRegistrationService userRegistrationService;

    public UserController(UserRegistrationService userRegistrationService) {
        this.userRegistrationService = userRegistrationService;
    }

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

   
   
    //   POST /api/citizens/register  -> regjistrim publik
    //   POST /api/citizens           -> krijim nga admini
    //
    // @PostMapping("/citizens")
    // public ResponseEntity<RegistrationResponse> createCitizen(@RequestBody CitizenRequest request) {
    //     UserRegistrationService.RegistrationIds ids = userRegistrationService.createCitizen(
    //             request.email(),
    //             request.passwordHash(),
    //             request.fullName(),
    //             request.address(),
    //             request.phone(),
    //             request.personalId());
    //
    //     return ResponseEntity.status(HttpStatus.CREATED)
    //             .body(new RegistrationResponse(ids.profileId(), ids.userId(),
    //                     "Profili i qytetarit u krijua me sukses."));
    // }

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

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(@RequestHeader("X-User-Id") Long requesterUserId) {
        try {
            List<UserEntity> users = userRegistrationService.getAllUsers(requesterUserId);
            return ResponseEntity.ok(users);
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(
            @RequestHeader("X-User-Id") Long requesterUserId,
            @PathVariable Long id,
            @RequestParam(required = false) String fullName,
            @RequestParam(required = false) RoleEnum role) {
        try {
            UserEntity updated = userRegistrationService.updateUser(requesterUserId, id, fullName, role);
            return ResponseEntity.ok(updated);
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(
            @RequestHeader("X-User-Id") Long requesterUserId,
            @PathVariable Long id) {
        try {
            userRegistrationService.deleteUser(requesterUserId, id);
            return ResponseEntity.noContent().build();
        } catch (SecurityException ex) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(ex.getMessage());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }
}