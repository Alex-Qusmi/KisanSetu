package com.KisanSetu.KisanSetu.feedback.entity;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.information.entity.Information;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name ="feedback")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Feedback {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "farmer_id", nullable = false)
    private Farmer farmer;

    @ManyToOne
    @JoinColumn(name = "information_id", nullable = false)
    private Information information;

    private String response;
    private String comment;
}
