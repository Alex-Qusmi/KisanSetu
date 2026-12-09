
package com.KisanSetu.KisanSetu.farmer.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;


public record FarmerProfileRequest(

        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100)
        String name,

        @NotBlank(message = "Phone is required")
        @jakarta.validation.constraints.Pattern(
                regexp = "^[0-9]{10}$",
                message = "Phone must contain exactly 10 digits"
        )
        String phone,

        @Email(message = "Enter a valid email address")
        String email,

        @NotBlank(message = "Language is required")
        String language

) {}
