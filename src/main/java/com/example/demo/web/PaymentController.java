package com.example.demo.web;

import com.example.demo.application.PaymentService;
import com.example.demo.infrastructure.PaymentEntity;
import com.example.demo.infrastructure.StripeGateway;
import com.stripe.model.Event;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;
    private final StripeGateway stripeGateway;

    public PaymentController(PaymentService paymentService, StripeGateway stripeGateway) {
        this.paymentService = paymentService;
        this.stripeGateway = stripeGateway;
    }

    @PostMapping
    public ResponseEntity<PaymentEntity> createPayment(
            @RequestParam Long donationId,
            @RequestParam String paymentMethod,
            @RequestParam(required = false) String transactionId) {
        String resolvedTransactionId = (transactionId == null || transactionId.isBlank())
                ? "TXN-" + UUID.randomUUID()
                : transactionId;

        PaymentEntity created = paymentService.createPayment(
                donationId, resolvedTransactionId, paymentMethod
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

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

    @GetMapping
    public List<PaymentEntity> getAllPayments() {
        return paymentService.getAllPayments();
    }

    @PatchMapping("/{id}/complete")
    public PaymentEntity completePayment(@PathVariable Long id) {
        return paymentService.confirmPayment(id);
    }

    @PatchMapping("/{id}/fail")
    public PaymentEntity failPayment(@PathVariable Long id) {
        return paymentService.failPayment(id);
    }
}