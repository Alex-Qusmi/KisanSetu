package com.KisanSetu.KisanSetu.user.dto;

import com.KisanSetu.KisanSetu.user.entity.Role;

public record UserResponse (
        Long id,
        String name,
        String phone,
        String email,
        Role role){

}
