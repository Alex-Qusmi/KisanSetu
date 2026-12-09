package com.KisanSetu.KisanSetu.farmer.service;

import com.KisanSetu.KisanSetu.farmer.dto.FarmerProfileRequest;
import com.KisanSetu.KisanSetu.farmer.dto.FarmerProfileResponse;
import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.farmer.repository.FarmerRepository;
import com.KisanSetu.KisanSetu.user.entity.User;
import com.KisanSetu.KisanSetu.user.repository.UserRepository;
import com.KisanSetu.KisanSetu.village.entity.Village;
import com.KisanSetu.KisanSetu.village.repository.VillageRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class FarmerService {
    private final FarmerRepository repository;
    private final VillageRepository villageRepository;
    private final UserRepository userRepository;

    public FarmerService(
            FarmerRepository repository,
            VillageRepository villageRepository,
            UserRepository userRepository) {
        this.repository = repository;
        this.villageRepository = villageRepository;
        this.userRepository = userRepository;
    }

    public Farmer create(Farmer farmer) {
        Long villageId = farmer.getVillage().getId();
        Village village = villageRepository.findById(villageId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Village not found"));
        farmer.setVillage(village);

        return repository.save(farmer);
    }

    public List<Farmer> getAll() {
        return repository.findAll();
    }

    public Farmer findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Farmer not found"));
    }

    public List<Farmer> getByVillage(Long villageId) {
        return repository.findByVillageId(villageId);
    }

    @Transactional
    public FarmerProfileResponse updateMyProfile(String currentPhone, FarmerProfileRequest request) {
        // Find the logged-in farmer using JWT phone number
        Farmer farmer = repository.findByUser_Phone(currentPhone)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Farmer not found"));

        User user = farmer.getUser();
        String newPhone = request.phone().trim();
        String newName = request.name().trim();

        // Check whether the new phone belongs to another farmer
        repository.findByPhone(newPhone)
                .filter(existing -> !existing.getId().equals(farmer.getId()))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already in use");
                });

        // Check whether the new phone belongs to another user
        userRepository.findByPhone(newPhone)
                .filter(existing -> !existing.getId().equals(user.getId()))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Phone number already in use");
                });

        // Normalize optional email to lowercase
        String email = request.email() == null || request.email().isBlank()
                ? null
                : request.email().trim().toLowerCase(Locale.ROOT);

        // Check email uniqueness
        if (email != null) {
            userRepository.findByEmail(email)
                    .filter(existing -> !existing.getId().equals(user.getId()))
                    .ifPresent(existing -> {
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use");
                    });
        }

        // Update both User and Farmer records
        user.setName(newName);
        user.setPhone(newPhone);
        user.setEmail(email);

        farmer.setName(newName);
        farmer.setPhone(newPhone);
        farmer.setLanguage(request.language());

        userRepository.save(user);
        Farmer savedFarmer = repository.save(farmer);

        return toProfileResponse(savedFarmer, user);
    }

    public FarmerProfileResponse getMyProfile(String currentPhone) {
        Farmer farmer = repository.findByUser_Phone(currentPhone)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Farmer not found"));

        return toProfileResponse(farmer, farmer.getUser());
    }

    private FarmerProfileResponse toProfileResponse(Farmer farmer, User user) {
        return new FarmerProfileResponse(
                farmer.getId(),
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                farmer.getLanguage(),
                farmer.getVillage().getId(),
                farmer.getVillage().getName(),
                farmer.getVillage().getDistrict(),
                farmer.getVillage().getState()
        );
    }

    public void delete(long id) {
        repository.deleteById(id);
    }
}