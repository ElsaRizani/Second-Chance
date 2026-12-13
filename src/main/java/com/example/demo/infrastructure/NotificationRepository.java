package com.example.demo.infrastructure;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<NotificationEntity, Long> {

    // recipientId = id e user-it (users.id)
    List<NotificationEntity> findByRecipientIdOrderBySentAtDescIdDesc(Long recipientId);

    long countByRecipientIdAndIsReadFalse(Long recipientId);

    List<NotificationEntity> findByRecipientIdAndIsReadFalse(Long recipientId);
}
