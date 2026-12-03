package com.example.demo.application.dto;

import java.time.LocalDateTime;
import com.example.demo.domain.Appointment.AppointmentStatusEnum;

public record AppointmentResponse(
    Long id,
    String dogName,
    String veterinarianName,
    String clinicName,
    LocalDateTime dateTime,
    String reason,
    AppointmentStatusEnum status
) {}

/*  DTO (Data Trasnfer Object) perdoret per te trasnferuar te dhena neper layers te ndryshem te projektit
    DTO definon se cilat te dhena deshirojna me i dergu ne front */