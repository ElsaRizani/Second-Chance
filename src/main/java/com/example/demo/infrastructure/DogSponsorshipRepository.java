package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

@Repository
public interface DogSponsorshipRepository extends JpaRepository<DogSponsorshipEntity, Long> {
    List<DogSponsorshipEntity> findByCitizen_IdOrderByIdDesc(Long citizenId);

    List<DogSponsorshipEntity> findAllByOrderByIdDesc();

    boolean existsByCitizen_IdAndDog_IdAndStatusIn(Long citizenId, Long dogId, Collection<String> statuses);
}
