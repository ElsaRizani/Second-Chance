package com.example.demo.web;

import com.example.demo.domain.JobTitleEnum;

public record StaffRequest(
        String email,
        String passwordHash,
        String fullName,
        JobTitleEnum jobTitle,
        String licenseNumber,
        Long clinicId
) {}
