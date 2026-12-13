package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnnouncementRepository extends JpaRepository<AnnouncementEntity, Long> {

    // per qytetaret: vetem ato aktive, me te rejat para
    List<AnnouncementEntity> findByActiveTrueOrderByPublishedDateDescIdDesc();

    // per adminin: krejt
    List<AnnouncementEntity> findAllByOrderByPublishedDateDescIdDesc();
}
