package com.KisanSetu.KisanSetu.notification.repository;

import com.KisanSetu.KisanSetu.notification.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    boolean existsByFarmer_IdAndInformation_IdAndDeliveryStatus(
            Long farmerId,
            Long informationId,
            String deliveryStatus
    );

    Optional<Notification> findFirstByFarmer_IdAndInformation_IdAndDeliveryStatus(
            Long farmerId,
            Long informationId,
            String deliveryStatus
    );

    Optional<Notification> findFirstByFarmer_IdAndInformation_IdOrderByIdDesc(
            Long farmerId,
            Long informationId
    );

    @Query("""
            SELECT n FROM Notification n
            WHERE n.farmer.id = :farmerId
            ORDER BY n.sentAt DESC NULLS LAST, n.id DESC
            """)
    List<Notification> findByFarmer_IdOrderBySentAtDesc(@Param("farmerId") Long farmerId);

    @Modifying
    @Query("DELETE FROM Notification n WHERE n.information.id = :informationId")
    void deleteByInformationId(@Param("informationId") Long informationId);
}