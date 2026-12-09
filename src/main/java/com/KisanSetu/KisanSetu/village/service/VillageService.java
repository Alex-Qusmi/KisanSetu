package com.KisanSetu.KisanSetu.village.service;

import com.KisanSetu.KisanSetu.village.entity.Village;
import com.KisanSetu.KisanSetu.village.repository.VillageRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VillageService {
    private final VillageRepository repository;
    public VillageService(VillageRepository repository) {
        this.repository = repository;
    }
    public Village create(Village village) {return repository.save(village);}
    public List<Village> getAll() {return repository.findAll();}
    public Village findById(Long id) {return repository.findById(id).orElseThrow(() -> new RuntimeException("Village not found!"));}
    public void delete(Long id) {repository.deleteById(id);}
}
