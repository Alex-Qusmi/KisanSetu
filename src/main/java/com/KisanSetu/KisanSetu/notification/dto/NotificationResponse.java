
package com.KisanSetu.KisanSetu.notification.dto;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        String title,
        String description,
        String type,
        String priority,
        String eligibility,
        String officialSource,
        String language,
        LocalDateTime sentAt,
        String deliveryStatus
) {
}
