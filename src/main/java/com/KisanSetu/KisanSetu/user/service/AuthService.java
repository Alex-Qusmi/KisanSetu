package com.KisanSetu.KisanSetu.user.service;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.farmer.repository.FarmerRepository;
import com.KisanSetu.KisanSetu.user.dto.LoginRequest;
import com.KisanSetu.KisanSetu.user.dto.RegisterRequest;
import com.KisanSetu.KisanSetu.user.entity.Role;
import com.KisanSetu.KisanSetu.user.entity.User;
import com.KisanSetu.KisanSetu.user.repository.UserRepository;
import com.KisanSetu.KisanSetu.village.entity.Village;
import com.KisanSetu.KisanSetu.village.repository.VillageRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.Locale;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final FarmerRepository farmerRepository;
    private final VillageRepository villageRepository;
    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService, FarmerRepository farmerRepository, VillageRepository villageRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.farmerRepository = farmerRepository;
        this.villageRepository = villageRepository;
    }

    public User authenticate(LoginRequest request) {
        String identifier = request.identifier().trim();

        User user;

        if (identifier.contains("@")) {
            user = userRepository.findByEmail(identifier.toLowerCase(Locale.ROOT))
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED,
                            "Invalid phone/email or password"
                    ));
        } else {
            user = userRepository.findByPhone(identifier)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED,
                            "Invalid phone/email or password"
                    ));
        }

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid phone/email or password"
            );
        }

        return user;
    }

    public String generateToken(User user) {
        return jwtService.generateToken(user);
    }
    @Transactional
    public User register(RegisterRequest request) {
        String phone = request.phone().trim();
        String email = request.email() == null || request.email().isBlank()
                ? null : request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.findByPhone(phone).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Phone number already registered"
            );
        }
        if (email != null
                && userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }
        Village village = villageRepository.findById(request.villageId())
                .orElseThrow(() ->new ResponseStatusException(HttpStatus.NOT_FOUND,"Village not found"));
        User user = new User();
        user.setName(request.name());
        user.setPhone(phone);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.FARMER);
        User savedUser = userRepository.save(user);

        Farmer farmer = new Farmer();
        farmer.setName(savedUser.getName());
        farmer.setPhone(savedUser.getPhone());
        farmer.setLanguage(request.language());
        farmer.setVillage(village);
        farmer.setUser(savedUser);
        farmerRepository.save(farmer);
        return savedUser;
    }
}
