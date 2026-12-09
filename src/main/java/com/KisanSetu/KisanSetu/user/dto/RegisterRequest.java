package com.KisanSetu.KisanSetu.user.dto;


import jakarta.validation.constraints.*;

public record RegisterRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
        String name,

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^[0-9]{10}$",
                message = "Phone must contain exactly 10 digits")
        String phone,

        @Email(message = "Enter a valid email address")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, message = "Password must be at least 8 characters")
        String password,

        @NotNull(message = "Village ID is required")
        @Positive(message = "Village ID must be positive")
        Long villageId,

        @NotBlank(message = "Language is required")
        @Size(max = 30, message = "Language cannot exceed 30 characters")
        String language

){}
