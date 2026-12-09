package com.KisanSetu.KisanSetu.notification.controller;

import com.KisanSetu.KisanSetu.notification.entity.Notification;
import com.KisanSetu.KisanSetu.notification.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.security.core.Authentication;
import com.KisanSetu.KisanSetu.notification.dto.NotificationResponse;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService service;
    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @PostMapping
    public Notification create(@RequestBody Notification notification) {
        return service.create(notification);
    }

    @PostMapping("/send-to-village/{informationId}")
    public List<Notification> sendToVillage(@PathVariable Long informationId) {
        return service.sendToVillage(informationId);
    }
    @GetMapping("/my")
    public List<NotificationResponse> getMyNotifications(
            Authentication authentication) {

        return service.getMyNotifications(authentication.getName());
    }
    @GetMapping
    public List<Notification> getAll() {
        return service.getAll();
    }
    @GetMapping("/{id}")
    public Notification findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @DeleteMapping("/{id}")
    public void deleteById(@PathVariable Long id) {
        service.delete(id);
    }
}
