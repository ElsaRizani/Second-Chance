package com.example.demo.web;

import com.example.demo.application.DonationService;
import com.example.demo.application.PaymentService;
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
    private final PaymentService paymentService;

    public DonationController(DonationService donationService, PaymentService paymentService) {
        this.donationService = donationService;
        this.paymentService = paymentService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<DonationCheckoutResponse> startCheckout(
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody DonationCheckoutRequest request) {
        PaymentService.CheckoutResult result =
                paymentService.startDonationCheckout(userId, request.amount(), request.confirmAmount());
        DonationEntity donation = result.donation();

        return ResponseEntity.status(HttpStatus.CREATED).body(new DonationCheckoutResponse(
                donation.getId(),
                donation.getAmount(),
                donation.getCurrency(),
                donation.getStatus(),
                result.checkoutUrl()));
    }

    @PostMapping
    public ResponseEntity<DonationEntity> createDonation(
            @RequestHeader("X-User-Id") Long userId,
            @RequestParam BigDecimal amount,
            @RequestParam BigDecimal confirmAmount) {
        DonationEntity created = donationService.createDonation(userId, amount, confirmAmount);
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