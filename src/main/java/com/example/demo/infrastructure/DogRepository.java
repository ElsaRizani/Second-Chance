package com.example.demo.infrastructure;

import com.example.demo.domain.DogStatusEnum;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.config.JpaRepositoryConfigExtension;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository 
public interface DogRepository extends JpaRepository<DogEntity, Long> {
    boolean existsByNameAndBreed(String name, String breed);

    // Numri i qenve ne nje strehimore me statuset e dhena (p.sh. IN_SHELTER, PENDING_ADOPTION)
    long countByShelterIdAndStatusIn(Long shelterId, Collection<DogStatusEnum> statuses);

    // Te gjithe qente e nje strehimoreje
    List<DogEntity> findByShelterId(Long shelterId);

    // A eshte regjistruar tashme ne strehimore qeni nga kjo kapje
    boolean existsByCaptureRecord_Id(Long captureRecordId);

    // A eshte regjistruar tashme ne strehimore qeni nga ky dorezim
    boolean existsBySurrenderRecord_Id(Long surrenderRecordId);

    //  Qeni qe u regjistrua nga ky dorezim (nese ka)
    Optional<DogEntity> findBySurrenderRecord_Id(Long surrenderRecordId);
}