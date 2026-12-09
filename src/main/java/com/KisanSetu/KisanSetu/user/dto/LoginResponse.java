
package com.KisanSetu.KisanSetu.user.dto;

import com.KisanSetu.KisanSetu.user.entity.Role;

public record LoginResponse(
        Long id,
        String name,
        String phone,
        String email,
        Role role,
        String token,
        Long farmerId,
        Long villageId
) {
}
