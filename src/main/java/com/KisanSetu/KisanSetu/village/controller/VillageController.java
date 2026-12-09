package com.KisanSetu.KisanSetu.village.controller;

import com.KisanSetu.KisanSetu.village.entity.Village;
import com.KisanSetu.KisanSetu.village.service.VillageService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/villages")
public class VillageController {
    private final VillageService service;
    public VillageController(VillageService service) {this.service = service;}

    @PostMapping
    public Village create(@RequestBody Village village) {return service.create(village);}

    @GetMapping
    public List<Village> getAll(){ return service.getAll();}

    @GetMapping("/{id}")
    public Village findById(@PathVariable Long id){return service.findById(id);}

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){service.delete(id);}

    @PutMapping("/{id}")
    public Village update(@PathVariable long id, @RequestBody Village village){
        Village existing = service.findById(id);
        existing.setName(village.getName());
        existing.setDistrict(village.getDistrict());
        existing.setState(village.getState());
        existing.setPincode(village.getPincode());
        return service.create(existing);
        
    }
}
