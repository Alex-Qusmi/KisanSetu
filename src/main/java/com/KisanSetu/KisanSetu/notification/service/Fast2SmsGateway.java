package com.KisanSetu.KisanSetu.notification.service;

import com.KisanSetu.KisanSetu.notification.dto.SmsDispatchResult;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

@Component
public class Fast2SmsGateway {

    private static final Logger log = LoggerFactory.getLogger(Fast2SmsGateway.class);
    private static final Pattern INDIAN_MOBILE = Pattern.compile("^[6-9]\\d{9}$");

    private final RestClient restClient;
    private final boolean enabled;
    private final String apiKey;
    private final String baseUrl;

    public Fast2SmsGateway(
            @Value("${sms.fast2sms.enabled:false}") boolean enabled,
            @Value("${sms.fast2sms.api-key:}") String apiKey,
            @Value("${sms.fast2sms.base-url:https://www.fast2sms.com/dev/bulkV2}") String baseUrl) {
        this.restClient = RestClient.create();
        this.enabled = enabled;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.baseUrl = baseUrl;
    }

    /**
     * Normalizes any Indian mobile format (+91..., 0..., spaces, hyphens) to a 10-digit number.
     * Returns null if invalid.
     */
    public String sanitizeIndianPhone(String rawPhone) {
        if (rawPhone == null || rawPhone.isBlank()) {
            return null;
        }
        String digits = rawPhone.replaceAll("\\D", "");
        if (digits.length() == 12 && digits.startsWith("91")) {
            digits = digits.substring(2);
        } else if (digits.length() == 11 && digits.startsWith("0")) {
            digits = digits.substring(1);
        }
        return INDIAN_MOBILE.matcher(digits).matches() ? digits : null;
    }

    public SmsDispatchResult sendBulkSms(List<String> rawNumbers, String message) {
        Set<String> validNumbers = new LinkedHashSet<>();
        for (String raw : rawNumbers) {
            String clean = sanitizeIndianPhone(raw);
            if (clean != null) {
                validNumbers.add(clean);
            }
        }

        if (validNumbers.isEmpty()) {
            return SmsDispatchResult.failed("No valid 10-digit Indian mobile numbers to send.");
        }

        if (!enabled) {
            log.info("[SIMULATED SMS] Would send to {} recipient(s): {} | Message ({} chars): {}",
                    validNumbers.size(), validNumbers, message.length(), message);
            return SmsDispatchResult.simulatedSuccess();
        }

        if (apiKey.isBlank()) {
            return SmsDispatchResult.failed("FAST2SMS_API_KEY is not configured.");
        }

        String numbersCsv = String.join(",", validNumbers);
        Map<String, Object> payload = Map.of(
                "route", "q",
                "message", message,
                "numbers", numbersCsv
        );

        try {
            Map<String, Object> response = restClient.post()
                    .uri(baseUrl)
                    .header("authorization", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});

            if (response == null) {
                return SmsDispatchResult.failed("Empty response from Fast2SMS.");
            }

            boolean isOk = Boolean.TRUE.equals(response.get("return"));
            String requestId = response.get("request_id") != null
                    ? String.valueOf(response.get("request_id"))
                    : null;
            String providerMsg = extractMessage(response.get("message"));

            if (!isOk) {
                log.warn("Fast2SMS rejected SMS batch: {}", providerMsg);
                return SmsDispatchResult.failed("Fast2SMS error: " + providerMsg);
            }

            String status = providerMsg.toLowerCase().contains("approval")
                    ? "PENDING_APPROVAL"
                    : "SENT";

            log.info("Fast2SMS dispatched batch to {} farmer(s) | status={} | request_id={}",
                    validNumbers.size(), status, requestId);

            return SmsDispatchResult.sent(requestId, status, providerMsg);

        } catch (RestClientResponseException ex) {
            String errorBody = ex.getResponseBodyAsString();
            log.error("Fast2SMS HTTP {} error: {}", ex.getStatusCode(), errorBody);
            return SmsDispatchResult.failed("Fast2SMS HTTP " + ex.getStatusCode().value() + ": " + errorBody);
        } catch (Exception ex) {
            log.error("Fast2SMS connection failure", ex);
            return SmsDispatchResult.failed("SMS gateway error: " + ex.getMessage());
        }
    }

    private String extractMessage(Object msgObj) {
        if (msgObj == null) {
            return "No message returned";
        }
        if (msgObj instanceof List<?> list) {
            return String.join("; ", list.stream().map(String::valueOf).toList());
        }
        return String.valueOf(msgObj);
    }
}