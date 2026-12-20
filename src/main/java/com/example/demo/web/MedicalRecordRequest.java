package com.example.demo.web;

public record MedicalRecordRequest(Long dogID, Long appointmentID, Long vetID, String diagnosis) {}