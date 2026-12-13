package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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

    // pagesat e nje qytetari me status te caktuar (per faturat), left join se pagesa ka ose donacion ose sponsorizim
    @Query("""
            select p from PaymentEntity p
            left join p.donation d left join d.citizen dc
            left join p.dogSponsorship s left join s.citizen sc
            where p.status = :status and (dc.userid.id = :userId or sc.userid.id = :userId)
            order by p.paymentDate desc
            """)
    List<PaymentEntity> findByOwnerAndStatus(@Param("userId") Long userId, @Param("status") String status);
}
