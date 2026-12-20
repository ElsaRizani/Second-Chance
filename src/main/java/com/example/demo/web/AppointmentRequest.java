package com.example.demo.web;

import java.time.LocalDateTime;

public record AppointmentRequest(Long dogID, Long surrenderID, Long staffID, Long clinicID, LocalDateTime dateTime, String reason) {}