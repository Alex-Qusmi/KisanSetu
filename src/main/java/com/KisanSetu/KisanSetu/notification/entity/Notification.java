package com.KisanSetu.KisanSetu.notification.entity;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.information.entity.Information;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "notification",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"farmer_id", "information_id"}
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "farmer_id", nullable = false)
    private Farmer farmer;

    @ManyToOne
    @JoinColumn(name = "information_id", nullable = false)
    private Information information;
    private String channel;
    private LocalDateTime sentAt;
    private LocalDateTime lastAttemptAt;
    private String deliveryStatus;
    private Integer retryCount = 0;
    @Column(columnDefinition = "TEXT")
    private String lastError;
    private String providerRequestId;
    private LocalDateTime updatedAt;
}
