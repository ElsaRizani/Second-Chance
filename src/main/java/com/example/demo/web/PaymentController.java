package com.example.demo.web;

import com.example.demo.application.AccessControlService;
import com.example.demo.application.PaymentService;
import com.example.demo.infrastructure.StripeGateway;
import com.stripe.model.Event;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final StripeGateway stripeGateway;
    private final AccessControlService accessControl;

    public PaymentController(PaymentService paymentService, StripeGateway stripeGateway,
                             AccessControlService accessControl) {
        this.paymentService = paymentService;
        this.stripeGateway = stripeGateway;
        this.accessControl = accessControl;
    }

    // Pagesat krijohen vetem nga POST /api/donations/checkout dhe ndryshojne status vetem nga webhook-u.

    // Stripe e therret kete endpoint kur ndryshon statusi i nje pagese.
    // Trupi lexohet si tekst i paperpunuar, sepse nenshkrimi verifikohet mbi tekstin origjinal.
    @PostMapping("/stripe/webhook")
    public ResponseEntity<Void> stripeWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "Stripe-Signature", required = false) String signature) {
        Event event = stripeGateway.verifyWebhook(payload, signature);
        paymentService.handleStripeEvent(event);
        return ResponseEntity.ok().build();
    }

    // faturat e qytetarit te kycur: vetem pagesat e veta te kryera
    @GetMapping("/my")
    public List<InvoiceResponse> getMyInvoices(Authentication authentication) {
        Long userId = accessControl.currentUserId(authentication);
        return paymentService.getMyPaidPayments(userId).stream()
                .map(InvoiceResponse::from)
                .toList();
    }

    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    @GetMapping
    public List<PaymentResponse> getAllPayments() {
        return paymentService.getAllPayments().stream()
                .map(PaymentResponse::from)
                .toList();
    }
}