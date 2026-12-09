package com.KisanSetu.KisanSetu.farmer.entity;

import com.KisanSetu.KisanSetu.village.entity.Village;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "farmers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Farmer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String phone;
    private String language;

    @ManyToOne
    @JoinColumn(name = "village_id", nullable = false)
    private Village village;

    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "user_id", unique = true)
    private com.KisanSetu.KisanSetu.user.entity.User user;
}
