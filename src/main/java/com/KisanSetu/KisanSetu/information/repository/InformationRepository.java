package com.KisanSetu.KisanSetu.information.repository;

import com.KisanSetu.KisanSetu.information.entity.Information;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InformationRepository extends JpaRepository<Information, Long> {
    List<Information> findByVillageId(Long villageId);
}
