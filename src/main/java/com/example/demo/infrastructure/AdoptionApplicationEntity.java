package com.example.demo.infrastructure;

import jakarta.persistence.*; //built-in 'box' that has the @Entity,@Table and @Id that we need to talk to the database
import java.time.LocalDate; //allows us to use dates, for ex. when the application was submitted

import com.example.demo.domain.ApplicationStatusEnum;

@Entity

@Table(name = "adoption_applications") // this tells neon to add this specific table

public class AdoptionApplicationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // it autoincrements the ID
    // GenerationType is the different ways java can generate an ID. 4 main ones:
    // IDENTITY (database's auto-increment feature).
    // AUTO (lets hibernate decide).
    // SEQUENCE (uses sequence object).
    // TABLE (uses separate table to track IDs).
    private Long id;

    @ManyToOne
    @JoinColumn(name = "citizen_id")
    private CitizenProfileEntity citizen;

    @Enumerated(EnumType.STRING)
    private ApplicationStatusEnum status;

    private LocalDate applicationDate;

    @ManyToOne
    @JoinColumn(name = "dog_id")
    private DogEntity dog;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "contract_id")
    private AdoptionContractEntity contract;

    private String reason;
    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public Boolean getHasYard() {
        return hasYard;
    }

public void setHasYard(Boolean hasYard) {
        this.hasYard = hasYard;
    }

    public Boolean getHasOtherPets() {
        return hasOtherPets;
    }

    public void setHasOtherPets(Boolean hasOtherPets) {
        this.hasOtherPets = hasOtherPets;
    }

    private Boolean hasYard;
    private Boolean hasOtherPets;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public CitizenProfileEntity getCitizen() {
        return citizen;
    }

    public void setCitizen(CitizenProfileEntity citizen) {
        this.citizen = citizen;
    }

    public ApplicationStatusEnum getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatusEnum status) {
        this.status = status;
    }

    public LocalDate getApplicationDate() {
        return applicationDate;
    }

    public void setApplicationDate(LocalDate applicationDate) {
        this.applicationDate = applicationDate;
    }

    public DogEntity getDog() {
        return dog;
    }

    public void setDog(DogEntity dog) {
        this.dog = dog;
    }

    public AdoptionContractEntity getContract() {
        return contract;
    }

    public void setContract(AdoptionContractEntity contract) {
        this.contract = contract;
    }

}