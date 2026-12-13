package com.example.demo.web;

import com.example.demo.application.AccessControlService;
import com.example.demo.application.DonationService;
import com.example.demo.application.PaymentService;
import com.example.demo.infrastructure.DonationEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;
    private final PaymentService paymentService;
    private final AccessControlService accessControl;

    public DonationController(DonationService donationService,
                              PaymentService paymentService,
                              AccessControlService accessControl) {
        this.donationService = donationService;
        this.paymentService = paymentService;
        this.accessControl = accessControl;
    }

    // Spring e mbush "authentication" vete me perdoruesin e kycur (nga cookie e sesionit)
    @PostMapping("/checkout")
    public ResponseEntity<DonationCheckoutResponse> startCheckout(
            Authentication authentication,
            @RequestBody DonationCheckoutRequest request) {
        Long userId = accessControl.currentUserId(authentication);
        PaymentService.CheckoutResult result =
                paymentService.startDonationCheckout(userId, request.amount(), request.confirmAmount());
        DonationEntity donation = result.donation();

        return ResponseEntity.status(HttpStatus.CREATED).body(new DonationCheckoutResponse(
                donation.getId(),
                donation.getAmount(),
                donation.getCurrency(),
                donation.getStatus(),
                result.clientSecret()));
    }

    // Donacionet e qytetarit te kycur
    @GetMapping("/my")
    public List<DonationResponse> getMyDonations(Authentication authentication) {
        Long userId = accessControl.currentUserId(authentication);
        return donationService.getMyDonations(userId).stream()
                .map(DonationResponse::from)
                .toList();
    }

    // Statusi i nje donacioni te qytetarit (faqja pas pageses e perdor kete)
    @GetMapping("/{id}")
    public DonationResponse getMyDonation(Authentication authentication, @PathVariable Long id) {
        Long userId = accessControl.currentUserId(authentication);
        return DonationResponse.from(donationService.getMyDonation(userId, id));
    }

    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    @GetMapping
    public List<StaffDonationResponse> getAllDonations() {
        return donationService.getAllDonations().stream()
                .map(StaffDonationResponse::from)
                .toList();
    }

    // qytetari anulon donacionin e vet PENDING
    @PatchMapping("/{id}/cancel")
    public DonationResponse cancelDonation(Authentication authentication, @PathVariable Long id) {
        Long userId = accessControl.currentUserId(authentication);
        return DonationResponse.from(paymentService.cancelDonation(userId, id));
    }
}
