package com.KisanSetu.KisanSetu.farmer.repository;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FarmerRepository extends JpaRepository<Farmer, Long> {
    List<Farmer> findByVillageId(Long villageId);
    Optional<Farmer> findByPhone(String phone);
    Optional<Farmer> findByUser_Phone(String phone);
}
