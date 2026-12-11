package com.KisanSetu.KisanSetu.notification.service;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.farmer.repository.FarmerRepository;
import com.KisanSetu.KisanSetu.information.entity.Information;
import com.KisanSetu.KisanSetu.information.repository.InformationRepository;
import com.KisanSetu.KisanSetu.notification.dto.NotificationResponse;
import com.KisanSetu.KisanSetu.notification.dto.SmsDispatchResult;
import com.KisanSetu.KisanSetu.notification.entity.Notification;
import com.KisanSetu.KisanSetu.notification.repository.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class NotificationService {
    private final NotificationRepository repository;
    private final FarmerRepository farmerRepository;
    private final InformationRepository informationRepository;
    private final SmsService smsService;

    public NotificationService(
            NotificationRepository repository,
            FarmerRepository farmerRepository,
            InformationRepository informationRepository,
            SmsService smsService) {
        this.repository = repository;
        this.farmerRepository = farmerRepository;
        this.informationRepository = informationRepository;
        this.smsService = smsService;
    }

    public Notification create(Notification notification) {
        if (notification.getFarmer() == null || notification.getFarmer().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Farmer ID is required!");
        }
        if (notification.getInformation() == null || notification.getInformation().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Information ID is required!");
        }

        Long farmerId = notification.getFarmer().getId();
        Long informationId = notification.getInformation().getId();

        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Farmer with id: " + farmerId + " not found!"));
        Information information = informationRepository.findById(informationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Information with id: " + informationId + " not found!"));

        Notification existing = repository.findFirstByFarmer_IdAndInformation_IdOrderByIdDesc(
                        farmerId,
                        informationId
                )
                .orElse(null);
        if (existing != null) {
            return existing;
        }

        notification.setId(null);
        notification.setFarmer(farmer);
        notification.setInformation(information);
        LocalDateTime now = LocalDateTime.now();
        if (notification.getUpdatedAt() == null) {
            notification.setUpdatedAt(now);
        }
        if (notification.getRetryCount() == null) {
            notification.setRetryCount(0);
        }
        return repository.save(notification);
    }

    public List<Notification> sendToVillage(Long informationId) {
        Information information = informationRepository.findById(informationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Information with id: " + informationId + " not found!"));

        if (!"PUBLISHED".equalsIgnoreCase(information.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Information cannot be sent. Current status is " + information.getStatus());
        }
        if (information.getVillage() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Information is not assigned to any village!");
        }

        Long villageId = information.getVillage().getId();
        List<Farmer> farmers = farmerRepository.findByVillageId(villageId);
        if (farmers.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "No farmers found in village #" + villageId);
        }

        LocalDateTime now = LocalDateTime.now();
        List<Notification> allProcessed = new ArrayList<>();
        List<Notification> readyToSend = new ArrayList<>();
        List<String> validPhones = new ArrayList<>();

        for (Farmer farmer : farmers) {
            boolean alreadySent = repository.existsByFarmer_IdAndInformation_IdAndDeliveryStatus(
                    farmer.getId(),
                    informationId,
                    "SENT"
            );
            if (alreadySent) {
                continue;
            }

            Notification notification = repository
                    .findFirstByFarmer_IdAndInformation_IdOrderByIdDesc(
                            farmer.getId(),
                            informationId
                    )
                    .orElseGet(Notification::new);

            notification.setFarmer(farmer);
            notification.setInformation(information);
            notification.setChannel("SMS");

            int currentRetries = notification.getRetryCount() == null ? 0 : notification.getRetryCount();
            notification.setRetryCount(currentRetries + 1);

            notification.setLastAttemptAt(now);
            notification.setUpdatedAt(now);
            notification.setLastError(null);
            notification.setSentAt(null);

            String cleanPhone = smsService.sanitizePhone(smsService.extractPhone(farmer));
            if (cleanPhone == null) {
                notification.setDeliveryStatus("FAILED");
                notification.setLastError("Invalid or missing 10-digit Indian mobile number.");
                allProcessed.add(notification);
            } else {
                validPhones.add(cleanPhone);
                readyToSend.add(notification);
                allProcessed.add(notification);
            }
        }

        if (!readyToSend.isEmpty()) {
            SmsDispatchResult result = smsService.sendBulkSms(validPhones, information);
            for (Notification notification : readyToSend) {
                notification.setDeliveryStatus(result.deliveryStatus());
                notification.setProviderRequestId(result.providerRequestId());
                if (result.success() && "SENT".equals(result.deliveryStatus())) {
                    notification.setSentAt(now);
                    notification.setLastError(null);
                } else {
                    notification.setLastError(result.message());
                }
            }
        }

        return repository.saveAll(allProcessed);
    }

    public List<NotificationResponse> getMyNotifications(String phone) {
        Farmer farmer = farmerRepository.findByUser_Phone(phone)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Farmer account not found!"));

        return repository.findByFarmer_IdOrderBySentAtDesc(farmer.getId())
                .stream()
                .map(notification -> new NotificationResponse(
                        notification.getId(),
                        notification.getInformation().getTitle(),
                        notification.getInformation().getDescription(),
                        notification.getInformation().getType(),
                        notification.getInformation().getPriority(),
                        notification.getInformation().getEligibility(),
                        notification.getInformation().getOfficialSource(),
                        notification.getInformation().getLanguage(),
                        notification.getSentAt(),
                        notification.getDeliveryStatus()
                ))
                .toList();
    }

    public List<Notification> getAll() {
        return repository.findAll();
    }

    public Notification findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Notification with id " + id + " not found!"));
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}