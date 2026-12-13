package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<PaymentEntity, Long> {
    // transactionId = ID e sesionit te Stripe Checkout (cs_...)
    Optional<PaymentEntity> findByTransactionId(String transactionId);

    Optional<PaymentEntity> findFirstByDonation_IdOrderByIdDesc(Long donationId);

    Optional<PaymentEntity> findFirstByDogSponsorship_IdOrderByIdDesc(Long sponsorshipId);

    List<PaymentEntity> findAllByOrderByIdDesc();
}
