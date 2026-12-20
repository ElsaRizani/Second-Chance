package com.example.demo.web;

public record SurrenderExaminationRequest(
    Long vetID,
    Long appointmentID,
    String diagnosis
) {}