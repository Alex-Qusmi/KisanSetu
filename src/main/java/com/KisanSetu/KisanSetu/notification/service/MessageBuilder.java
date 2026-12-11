package com.KisanSetu.KisanSetu.notification.service;

import com.KisanSetu.KisanSetu.information.entity.Information;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class MessageBuilder {

    private static final int MAX_SMS_LENGTH = 155;
    private static final int MAX_TITLE_LENGTH = 39;
    private static final int MAX_LOCATION_LENGTH = 24;
    private static final int MAX_DEPT_SOURCE_LENGTH = 30;
    private static final int MAX_URL_SOURCE_LENGTH = 45;

    private static final DateTimeFormatter SHORT_DATE_FORMAT =
            DateTimeFormatter.ofPattern("dMMM", Locale.ENGLISH);

    private static final DateTimeFormatter[] SUPPORTED_DATE_FORMATS = {
            DateTimeFormatter.ISO_LOCAL_DATE,                 // 2026-12-31
            DateTimeFormatter.ofPattern("dd-MM-yyyy"),        // 31-12-2026
            DateTimeFormatter.ofPattern("dd/MM/yyyy")         // 31/12/2026
    };

    private static final Pattern DOMAIN_URL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9.-]+\\.(in|gov|com|org|nic|edu|net|co|io|app)(/.*)?$",
            Pattern.CASE_INSENSITIVE
    );

    public String buildMessage(Information information) {
        // Stage 1: Sanitize all inputs to strict 1-byte GSM-7 ASCII
        String title = sanitizeGsm7(information.getTitle());
        if (title.isEmpty()) {
            title = "Village Notice";
        }
        title = truncateWordSafe(title, MAX_TITLE_LENGTH);

        String description = sanitizeGsm7(information.getDescription());

        String location = sanitizeGsm7(information.getLocation());
        if (location.isEmpty() && information.getVillage() != null) {
            location = sanitizeGsm7(information.getVillage().getName());
        }

        String deadlinePart = formatDeadline(information.getDeadline());
        String footer = formatSource(information.getOfficialSource());

        // Stage 2: Build fixed Line 1 (Header) and Inline Metadata (@Location, By DDMon)
        String header = "KisanSetu: " + title;
        String inlineMeta = buildInlineMeta(description, location, deadlinePart);

        // Stage 3: Reserve fixed metadata bytes FIRST to guarantee <= 155 chars (1 SMS credit)
        int reservedChars = header.length();
        if (!footer.isEmpty()) {
            reservedChars += 1 + footer.length(); // "\n" + footer
        }

        boolean hasLine2 = !description.isEmpty() || !inlineMeta.isEmpty();
        if (hasLine2) {
            reservedChars += 1; // "\n" before Line 2
            reservedChars += inlineMeta.length();
        }

        // Stage 4: Fit Description cleanly into remaining budget
        String finalDesc = "";
        if (!description.isEmpty()) {
            // Strip trailing period right before @Location / By Date to save 1 char
            String trimmedDesc = inlineMeta.isEmpty()
                    ? description
                    : description.replaceAll("\\.+$", "").trim();

            int spaceBeforeMeta = inlineMeta.isEmpty() ? 0 : 1;
            int descBudget = MAX_SMS_LENGTH - reservedChars - spaceBeforeMeta;

            if (descBudget > 10) {
                finalDesc = truncateWordSafe(trimmedDesc, descBudget);
            }
        }

        // Stage 5: Assemble strict 3-line SMS (no blank lines)
        StringBuilder sms = new StringBuilder(MAX_SMS_LENGTH);
        sms.append(header);

        if (!finalDesc.isEmpty() || !inlineMeta.isEmpty()) {
            sms.append('\n');
            if (!finalDesc.isEmpty()) {
                sms.append(finalDesc);
                if (!inlineMeta.isEmpty()) {
                    sms.append(' ');
                }
            }
            sms.append(inlineMeta);
        }

        if (!footer.isEmpty()) {
            sms.append('\n').append(footer);
        }

        // Stage 6: Hard backstop
        String result = sms.toString();
        if (result.length() > MAX_SMS_LENGTH) {
            return truncateWordSafe(result, MAX_SMS_LENGTH);
        }
        return result;
    }

    private String buildInlineMeta(String description, String location, String deadlinePart) {
        StringBuilder meta = new StringBuilder();

        // Duplicate-location check: skip @Location if description already mentions it
        if (!location.isEmpty()
                && !description.toLowerCase(Locale.ROOT).contains(location.toLowerCase(Locale.ROOT))) {
            meta.append('@').append(truncateWordSafe(location, MAX_LOCATION_LENGTH));
        }

        if (!deadlinePart.isEmpty()) {
            if (meta.length() > 0) {
                meta.append(", ");
            }
            meta.append(deadlinePart);
        }

        return meta.toString();
    }

    private String formatDeadline(String rawDeadline) {
        String cleaned = sanitizeGsm7(rawDeadline);
        if (cleaned.isEmpty()) {
            return "";
        }

        for (DateTimeFormatter formatter : SUPPORTED_DATE_FORMATS) {
            try {
                LocalDate date = LocalDate.parse(cleaned, formatter);
                return "By " + date.format(SHORT_DATE_FORMAT);
            } catch (DateTimeParseException ignored) {
                // Try next format
            }
        }

        return "By " + truncateWordSafe(cleaned, 12);
    }

    private String formatSource(String rawSource) {
        String cleaned = sanitizeGsm7(rawSource);
        if (cleaned.isEmpty()) {
            return "";
        }

        String withoutProtocol = cleaned
                .replaceFirst("(?i)^https?://", "")
                .replaceFirst("(?i)^www\\.", "")
                .replaceAll("/+$", "");

        if (DOMAIN_URL_PATTERN.matcher(withoutProtocol).matches()) {
            String compactUrl = withoutProtocol.replaceFirst("\\?.*$", "");
            if (compactUrl.length() > MAX_URL_SOURCE_LENGTH) {
                return compactUrl.substring(0, MAX_URL_SOURCE_LENGTH);
            }
            return compactUrl;
        }

        return "Src:" + truncateWordSafe(cleaned, MAX_DEPT_SOURCE_LENGTH);
    }

    private String sanitizeGsm7(String raw) {
        if (raw == null || raw.isBlank()) {
            return "";
        }

        String normalized = raw
                .replace('\u201C', '"').replace('\u201D', '"')
                .replace('\u2018', '\'').replace('\u2019', '\'')
                .replace('\u2014', '-').replace('\u2013', '-')
                .replace("\u2026", "...")
                // Replace 2-byte GSM-7 extended characters with 1-byte safe equivalents
                .replace('|', '/').replace('\\', '/')
                .replace('[', '(').replace('{', '(')
                .replace(']', ')').replace('}', ')')
                .replace('~', '-').replace('^', '-');

        // Strip any non-ASCII (Devanagari, emojis, zero-width spaces) to prevent UCS-2 3x billing
        return normalized
                .replaceAll("[^\\x20-\\x7E]", "")
                .replaceAll("\\s+", " ")
                .trim();
    }

    private String truncateWordSafe(String text, int maxLen) {
        if (text == null || text.length() <= maxLen) {
            return text == null ? "" : text;
        }
        if (maxLen <= 3) {
            return text.substring(0, Math.max(0, maxLen));
        }

        int cut = maxLen - 3;
        String sub = text.substring(0, cut);
        int lastSpace = sub.lastIndexOf(' ');
        if (lastSpace > cut / 2) {
            sub = sub.substring(0, lastSpace);
        }

        sub = sub.replaceAll("[,.;:\\-\\s]+$", "");
        return sub + "...";
    }
}