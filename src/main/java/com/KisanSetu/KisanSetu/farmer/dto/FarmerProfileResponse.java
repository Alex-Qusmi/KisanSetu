package com.KisanSetu.KisanSetu.farmer.dto;

public record FarmerProfileResponse(
        Long farmerId,
        Long userId,
        String name,
        String phone,
        String email,
        String language,
        Long villageId,
        String villageName,
        String district,
        String state
) {}