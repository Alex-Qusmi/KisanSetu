
package com.KisanSetu.KisanSetu.user.controller;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.farmer.repository.FarmerRepository;
import com.KisanSetu.KisanSetu.user.dto.LoginRequest;
import com.KisanSetu.KisanSetu.user.dto.LoginResponse;
import com.KisanSetu.KisanSetu.user.dto.RegisterRequest;
import com.KisanSetu.KisanSetu.user.dto.UserResponse;
import com.KisanSetu.KisanSetu.user.entity.Role;
import com.KisanSetu.KisanSetu.user.entity.User;
import com.KisanSetu.KisanSetu.user.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final FarmerRepository farmerRepository;

    public AuthController(
            AuthService authService,
            FarmerRepository farmerRepository
    ) {
        this.authService = authService;
        this.farmerRepository = farmerRepository;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {

        User user = authService.authenticate(request);
        String token = authService.generateToken(user);

        Long farmerId = null;
        Long villageId = null;

        if (user.getRole() == Role.FARMER) {

            Farmer farmer = farmerRepository.findByUser_Phone(user.getPhone())
                    .orElseThrow(() ->
                            new RuntimeException("Farmer profile not found!")
                    );

            farmerId = farmer.getId();
            villageId = farmer.getVillage().getId();
        }

        return new LoginResponse(
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                user.getRole(),
                token,
                farmerId,
                villageId
        );
    }

    @PostMapping("/register")
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {

        User user = authService.register(request);

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                user.getRole()
        );
    }
}
