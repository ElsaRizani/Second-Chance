package com.example.demo.web;

public record MedicalRecordRequest(Long dogID, Long appointmentID, Long vaccineID, String diagnosis) {

}