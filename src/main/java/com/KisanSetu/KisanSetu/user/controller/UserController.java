package com.KisanSetu.KisanSetu.user.controller;

import com.KisanSetu.KisanSetu.user.dto.UserResponse;
import com.KisanSetu.KisanSetu.user.entity.User;
import com.KisanSetu.KisanSetu.user.service.UserService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @PostMapping
    public UserResponse create(@RequestBody User user) {
        User saveduser = service.create(user);
        return convertToResponse(saveduser);
    }

    @GetMapping
    public List<UserResponse> getAll() {
        return service.getAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public UserResponse findById(@PathVariable Long id) {
        User user = service.findById(id);
        return convertToResponse(user);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
    private UserResponse convertToResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getPhone(),
                user.getEmail(),
                user.getRole()
        );
    }
}