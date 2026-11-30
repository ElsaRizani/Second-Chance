package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CitizenProfileRepository extends JpaRepository<CitizenProfileEntity, Long> {
    Optional<CitizenProfileEntity> findByUserid_Id(Long userId);
    default Optional<CitizenProfileEntity> findByUser_Id(Long userId) {
        return findByUserid_Id(userId);
    }
    boolean existsByPhone(String phone);
    boolean existsByPersonalId(String personalId);
}