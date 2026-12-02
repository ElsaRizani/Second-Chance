package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ToolsRepository extends JpaRepository<ToolsEntity, Long> {
    List<ToolsEntity> findDistinctByShelterTools_Shelter_Id(Long shelterId);
}