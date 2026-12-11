package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InKindDonationRepository extends JpaRepository<InKindDonationEntity, Long> {
    List<InKindDonationEntity> findByCitizen_IdOrderByIdDesc(Long citizenId);

    List<InKindDonationEntity> findAllByOrderByIdDesc();
}
