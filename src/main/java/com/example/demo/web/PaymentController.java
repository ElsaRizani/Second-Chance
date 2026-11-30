package com.example.demo.web;

import com.example.demo.application.PaymentService;
import com.example.demo.infrastructure.PaymentEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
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