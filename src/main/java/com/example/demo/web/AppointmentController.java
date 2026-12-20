package com.example.demo.web;

import com.example.demo.application.VeterinaryService;
import com.example.demo.application.dto.AppointmentResponse;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {
    private final VeterinaryService veterinaryService;

    public AppointmentController(VeterinaryService veterinaryService) {
        this.veterinaryService = veterinaryService;
    }

    @PostMapping("/schedule")
    public String scheduleAppointment(@RequestBody AppointmentRequest request) {
        Long appointmentID = veterinaryService.scheduleAppointment( request.dogID(), request.surrenderID(), request.staffID(), request.clinicID(), request.dateTime(), request.reason());

        return "Termini u caktua me sukses! ID: " + appointmentID;
    }

    @PostMapping("/complete")
    public String completeAppointment(@RequestBody AppointmentStatusRequest request) {
        veterinaryService.completeAppointment(request.appointmentID());

        return "Termini me ID " + request.appointmentID() + " u perfundua me sukses.";
    }

    @PostMapping("/cancel")
    public String cancelAppointment(@RequestBody AppointmentStatusRequest request) {
        veterinaryService.cancelAppointment(request.appointmentID());

        return "Termini me ID " + request.appointmentID() + " u anulua me sukses.";
    }

    //metoda GET per shfaqjen e te dhenave nga databaza
    @GetMapping
    public List<AppointmentResponse> getAllAppointments() {
        return veterinaryService.getAllAppointments();
    }
}