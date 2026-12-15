package com.example.demo.infrastructure;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository

public interface AdoptionContractRepository extends JpaRepository<AdoptionContractEntity, Long> {
    Optional<AdoptionContractEntity> findByApplication_Id(Long applicationId);
}