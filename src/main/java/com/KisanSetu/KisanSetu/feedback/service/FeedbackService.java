package com.KisanSetu.KisanSetu.feedback.service;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.farmer.repository.FarmerRepository;
import com.KisanSetu.KisanSetu.feedback.entity.Feedback;
import com.KisanSetu.KisanSetu.feedback.repository.FeedbackRepository;
import com.KisanSetu.KisanSetu.information.entity.Information;
import com.KisanSetu.KisanSetu.information.repository.InformationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class FeedbackService {
    private final FeedbackRepository repository;
    private final FarmerRepository farmerRepository;
    private final InformationRepository informationRepository;

    public FeedbackService(
            FeedbackRepository repository,
            FarmerRepository farmerRepository,
            InformationRepository informationRepository) {
        this.repository = repository;
        this.farmerRepository = farmerRepository;
        this.informationRepository = informationRepository;
    }

    public Feedback createFeedbackForFarmer(String phone, Feedback feedback) {
        if (feedback.getInformation() == null || feedback.getInformation().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Information id is required!");
        }

        Long informationId = feedback.getInformation().getId();

        Farmer farmer = farmerRepository.findByUser_Phone(phone)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Farmer profile not found!"));

        Information information = informationRepository.findById(informationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Information id: " + informationId + " not found!"));

        feedback.setFarmer(farmer);
        feedback.setInformation(information);

        return repository.save(feedback);
    }

    public List<Feedback> getAll() {
        return repository.findAll();
    }

    public Feedback findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Feedback with id: " + id + " not found!"));
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }
}