package com.KisanSetu.KisanSetu.farmer.controller;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.farmer.service.FarmerService;
import org.springframework.web.bind.annotation.*;
import com.KisanSetu.KisanSetu.farmer.dto.FarmerProfileRequest;
import com.KisanSetu.KisanSetu.farmer.dto.FarmerProfileResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;

import java.util.List;

@RestController
@RequestMapping("/api/farmers")
public class FarmerController {
    private final FarmerService service;
    public FarmerController(FarmerService service) {
        this.service = service;
    }

    @PostMapping
    public Farmer create(@RequestBody Farmer farmer) {
        return service.create(farmer);
    }

    @GetMapping
    public List<Farmer> getAll() {
        return service.getAll();
    }

    @GetMapping("/village/{villageId}")
    public List<Farmer> getByVillage(@PathVariable Long villageId) {
        return service.getByVillage(villageId);
    }

    @GetMapping("/{id}")
    public Farmer findById(@PathVariable long id) {
        return service.findById(id);
    }
    // Get logged-in farmer's profile
    @GetMapping("/me")
    public FarmerProfileResponse getMyProfile(Authentication authentication) {
        return service.getMyProfile(authentication.getName());
    }

    // Update logged-in farmer's profile
    @PutMapping("/me")
    public FarmerProfileResponse updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody FarmerProfileRequest request
    ) {
        return service.updateMyProfile(authentication.getName(), request);
    }
    @PutMapping("/{id}")
    public Farmer update(@PathVariable long id, @RequestBody Farmer farmer) {
        Farmer existing = service.findById(id);

        existing.setName(farmer.getName());
        existing.setPhone(farmer.getPhone());
        existing.setLanguage(farmer.getLanguage());
        existing.setVillage(farmer.getVillage());
        return service.create(existing);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable long id) {
        service.delete(id);
    }
}
