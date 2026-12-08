package com.example.demo.infrastructure;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
public class PaymentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "donation_id")
    private DonationEntity donation;

    // Pagesat mujore te sponsorizimit (Stripe subscription). Nje pagese lidhet ose me donacion ose me sponsorizim.
    @ManyToOne
    @JoinColumn(name = "dog_sponsorship_id")
    private DogSponsorshipEntity dogSponsorship;

    @Column(unique = true)
    private String transactionId;
    private String stripePaymentIntentId;
    private String paymentMethod;
    private String status;
    private LocalDateTime paymentDate;

    public String getStripePaymentIntentId() { return stripePaymentIntentId; }
    public void setStripePaymentIntentId(String stripePaymentIntentId) { this.stripePaymentIntentId = stripePaymentIntentId; }

    // Getters dhe Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public DonationEntity getDonation() { return donation; }
    public void setDonation(DonationEntity donation) { this.donation = donation; }

    public DogSponsorshipEntity getDogSponsorship() { return dogSponsorship; }
    public void setDogSponsorship(DogSponsorshipEntity dogSponsorship) { this.dogSponsorship = dogSponsorship; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; }
} 