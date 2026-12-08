package com.example.demo.web;

import com.example.demo.application.AuthService;
import com.example.demo.infrastructure.UserEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        UserEntity user = authService.login(request.email(), request.password());
        String jobTitle = authService.findJobTitle(user);
        return ResponseEntity.ok(LoginResponse.fromEntity(user, jobTitle));
    }
}