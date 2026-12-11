package com.example.demo.web;

import com.example.demo.application.PaymentService;
import com.example.demo.infrastructure.StripeGateway;
import com.stripe.model.Event;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final StripeGateway stripeGateway;

    public PaymentController(PaymentService paymentService, StripeGateway stripeGateway) {
        this.paymentService = paymentService;
        this.stripeGateway = stripeGateway;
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

    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    @GetMapping
    public List<PaymentResponse> getAllPayments() {
        return paymentService.getAllPayments().stream()
                .map(PaymentResponse::from)
                .toList();
    }
}