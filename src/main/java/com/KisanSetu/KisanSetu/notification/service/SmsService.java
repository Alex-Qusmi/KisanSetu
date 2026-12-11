package com.KisanSetu.KisanSetu.notification.service;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.information.entity.Information;
import com.KisanSetu.KisanSetu.notification.dto.SmsDispatchResult;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SmsService {

    private static final int MAX_SINGLE_SMS_CHARS = 155;

    private final MessageBuilder messageBuilder;
    private final Fast2SmsGateway fast2SmsGateway;

    public SmsService(MessageBuilder messageBuilder, Fast2SmsGateway fast2SmsGateway) {
        this.messageBuilder = messageBuilder;
        this.fast2SmsGateway = fast2SmsGateway;
    }

    public SmsDispatchResult sendBulkSms(List<String> phoneNumbers, Information information) {
        String rawMessage = messageBuilder.buildMessage(information);
        String finalMessage = trimForSingleSms(rawMessage);
        return fast2SmsGateway.sendBulkSms(phoneNumbers, finalMessage);
    }

    public boolean sendSms(Farmer farmer, Information information) {
        String phone = extractPhone(farmer);
        SmsDispatchResult result = sendBulkSms(List.of(phone == null ? "" : phone), information);
        return result.success();
    }

    public String sanitizePhone(String rawPhone) {
        return fast2SmsGateway.sanitizeIndianPhone(rawPhone);
    }

    public String extractPhone(Farmer farmer) {
        return farmer != null ? farmer.getPhone() : null;
    }

    private String trimForSingleSms(String rawMessage) {
        if (rawMessage == null || rawMessage.isBlank()) {
            return "KisanSetu Village Alert";
        }
        String cleaned = rawMessage.trim();
        if (cleaned.length() > MAX_SINGLE_SMS_CHARS) {
            return cleaned.substring(0, MAX_SINGLE_SMS_CHARS - 3).trim() + "...";
        }
        return cleaned;
    }
}