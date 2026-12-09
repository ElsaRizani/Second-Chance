package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ShelterRepository extends JpaRepository<ShelterEntity, Long> {
    boolean existsByManager_Id(Long managerId);

    Optional<ShelterEntity> findByManager_Id(Long managerId);
}