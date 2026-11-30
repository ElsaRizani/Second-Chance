package com.example.demo.web;

import com.example.demo.application.DonationService;
import com.example.demo.infrastructure.DonationEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @PostMapping
    public ResponseEntity<DonationEntity> createDonation(
            @RequestParam Long citizenId,
            @RequestParam BigDecimal amount,
            @RequestParam String currency) {
        DonationEntity created = donationService.createDonation(citizenId, amount, currency);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public List<DonationEntity> getAllDonations() {
        return donationService.getAllDonations();
    }

    @PatchMapping("/{id}/confirm")
    public DonationEntity confirmDonation(@PathVariable Long id) {
        return donationService.completeDonationAfterPayment(id);
    }

    @PatchMapping("/{id}/cancel")
    public DonationEntity cancelDonation(@PathVariable Long id) {
        return donationService.cancelDonation(id);
    }
}