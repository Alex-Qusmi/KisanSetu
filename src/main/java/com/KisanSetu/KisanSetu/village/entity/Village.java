package com.KisanSetu.KisanSetu.village.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name="villages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Village {
    @Id
    @GeneratedValue( strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;
    private String district;
    private String state;
    private String pincode;
}
