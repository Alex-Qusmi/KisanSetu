package com.KisanSetu.KisanSetu.notification.dto;

public record SmsDispatchResult(
        boolean success,
        String deliveryStatus,
        String providerRequestId,
        String message,
        boolean simulated
) {
    public static SmsDispatchResult simulatedSuccess() {
        return new SmsDispatchResult(true, "SENT", "SIMULATED", "Simulated SMS (FAST2SMS_ENABLED=false)", true);
    }

    public static SmsDispatchResult sent(String requestId, String status, String message) {
        return new SmsDispatchResult(true, status, requestId, message, false);
    }

    public static SmsDispatchResult failed(String errorMessage) {
        return new SmsDispatchResult(false, "FAILED", null, errorMessage, false);
    }
}