package com.KisanSetu.KisanSetu.feedback.repository;

import com.KisanSetu.KisanSetu.feedback.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
}
