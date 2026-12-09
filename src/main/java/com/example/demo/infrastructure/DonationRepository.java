package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DonationRepository extends JpaRepository<DonationEntity, Long> {
    List<DonationEntity> findByCitizen_IdOrderByIdDesc(Long citizenId);

    List<DonationEntity> findAllByOrderByIdDesc();
}
