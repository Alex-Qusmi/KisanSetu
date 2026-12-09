package com.KisanSetu.KisanSetu.information.controller;

import com.KisanSetu.KisanSetu.information.entity.Information;
import com.KisanSetu.KisanSetu.information.service.InformationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/information")
public class InformationController {
    private final InformationService service;
    public InformationController(InformationService service) {
        this.service = service;
    }

    @PostMapping
    public Information create(@Valid @RequestBody Information information) {
        return service.create(information);
    }

    @PutMapping("/{id}/verify")
    public Information verify(@PathVariable Long id){return service.verify(id);}

    @PutMapping("/{id}/publish")
    public Information publish(@PathVariable Long id){return service.publish(id);}
    @GetMapping
    public List<Information> getAll() {
        return service.getAll();
    }

    @GetMapping("/village/{villageId}")
    public List<Information> getByVillage(@PathVariable Long villageId) {
        return service.getByVillageId(villageId);
    }
    @GetMapping("/{id}")
    public Information findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PutMapping("/{id}")
    public Information update(@PathVariable Long id, @RequestBody Information information) {
        Information existing = service.findById(id);
        existing.setTitle(information.getTitle());
        existing.setDescription(information.getDescription());
        existing.setType(information.getType());
        existing.setEligibility(information.getEligibility());
        existing.setLocation(information.getLocation());
        existing.setDeadline(information.getDeadline());
        existing.setOfficialSource(information.getOfficialSource());
        existing.setLanguage(information.getLanguage());
        existing.setPriority(information.getPriority());
        existing.setVillage(information.getVillage());
            return service.create(existing);
    }
    @DeleteMapping("/{id}")
    public void deleteById(@PathVariable Long id) {
        service.delete(id);
    }
}
