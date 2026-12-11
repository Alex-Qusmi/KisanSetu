package com.KisanSetu.KisanSetu.information.service;

import com.KisanSetu.KisanSetu.information.entity.Information;
import com.KisanSetu.KisanSetu.information.repository.InformationRepository;
import com.KisanSetu.KisanSetu.notification.repository.NotificationRepository;
import com.KisanSetu.KisanSetu.village.entity.Village;
import com.KisanSetu.KisanSetu.village.repository.VillageRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class InformationService {
    private final InformationRepository repository;
    private final VillageRepository villageRepository;
    private final NotificationRepository notificationRepository;

    public InformationService(
            InformationRepository repository,
            VillageRepository villageRepository,
            NotificationRepository notificationRepository) {
        this.repository = repository;
        this.villageRepository = villageRepository;
        this.notificationRepository = notificationRepository;
    }

    public Information create(Information information) {
        if (information.getStatus() == null || information.getStatus().isBlank()) {
            information.setStatus("DRAFT");
        }
        if (information.getVillage() != null) {
            Long villageId = information.getVillage().getId();
            Village village = villageRepository.findById(villageId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.BAD_REQUEST, "Village not found with ID " + villageId));
            information.setVillage(village);
        }
        return repository.save(information);
    }

    public Information verify(Long id) {
        Information information = findById(id);
        if (!"DRAFT".equalsIgnoreCase(information.getStatus())) {
            throw new RuntimeException(
                    "Only DRAFT information can be verified. Current status is: " + information.getStatus());
        }
        information.setStatus("VERIFIED");
        return repository.save(information);
    }

    public Information publish(Long id) {
        Information information = findById(id);
        if (!"VERIFIED".equalsIgnoreCase(information.getStatus())) {
            throw new RuntimeException(
                    "Only VERIFIED information can be published. Current status is: " + information.getStatus());
        }
        information.setStatus("PUBLISHED");
        return repository.save(information);
    }

    public List<Information> getAll() {
        return repository.findAll();
    }

    public List<Information> getByVillageId(Long villageId) {
        return repository.findByVillageId(villageId)
                .stream()
                .filter(information -> "PUBLISHED".equalsIgnoreCase(information.getStatus()))
                .toList();
    }

    public Information findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Information not found with ID: " + id
                ));
    }

    @Transactional
    public void delete(Long id) {
        Information information = findById(id);
        notificationRepository.deleteByInformationId(id);
        repository.delete(information);
    }
}