package com.example.demo.infrastructure;

import jakarta.persistence.*;

@Entity
@Table(name = "medical_records")
public class MedicalRecordEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "dog_id")
    private DogEntity dog;

    @ManyToOne
    @JoinColumn(name = "surrender_record_id")
    private SurrenderRecordEntity surrenderRecord;

    @ManyToOne
    @JoinColumn(name = "appointment_id")
    private AppointmentEntity appointment;

    @ManyToOne
    @JoinColumn(name = "vet_id")
    private StaffEntity vet;

    private String diagnosis;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public DogEntity getDog() {
        return dog;
    }

    public void setDog(DogEntity dog) {
        this.dog = dog;
    }

    public SurrenderRecordEntity getSurrenderRecord() {
        return surrenderRecord;
    }

    public void setSurrenderRecord(SurrenderRecordEntity surrenderRecord) {
        this.surrenderRecord = surrenderRecord;
    }

    public AppointmentEntity getAppointment() {
        return appointment;
    }

    public void setAppointment(AppointmentEntity appointment) {
        this.appointment = appointment;
    }

    public StaffEntity getVet() {
        return vet;
    }

    public void setVet(StaffEntity vet) {
        this.vet = vet;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }
}