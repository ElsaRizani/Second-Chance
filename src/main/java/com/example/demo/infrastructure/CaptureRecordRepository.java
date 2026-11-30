package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CaptureRecordRepository extends JpaRepository<CaptureRecordEntity, Long> {
    boolean existsByStrayReport_Id(Long strayReportId);
    List<CaptureRecordEntity> findAllByRecordedBy_Id(Long recordedById);
}