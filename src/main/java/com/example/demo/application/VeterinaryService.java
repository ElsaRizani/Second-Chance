package com.example.demo.application;
import com.example.demo.application.dto.AppointmentResponse;
import com.example.demo.application.dto.ClinicResponse;
import com.example.demo.application.dto.MedicalRecordResponse;
import com.example.demo.application.dto.PendingSurrenderResponse;
import com.example.demo.application.dto.VaccinationResponse;
import com.example.demo.domain.Appointment;
import com.example.demo.domain.Clinic;
import com.example.demo.domain.JobTitleEnum;
import com.example.demo.domain.MedicalRecord;
import com.example.demo.domain.SurrenderStatusEnum;
import com.example.demo.domain.Vaccinations;

import com.example.demo.infrastructure.ClinicRepository;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogRepository;
import com.example.demo.infrastructure.MedicalRecordEntity;
import com.example.demo.infrastructure.MedicalRecordRepository;
import com.example.demo.infrastructure.StaffEntity;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.SurrenderRecordEntity;
import com.example.demo.infrastructure.SurrenderRecordRepository;
import com.example.demo.infrastructure.VaccinationsEntity;
import com.example.demo.infrastructure.VaccinationsRepository;
import com.example.demo.infrastructure.AppointmentEntity;
import com.example.demo.infrastructure.AppointmentRepository;
import com.example.demo.infrastructure.ClinicEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service 
public class VeterinaryService {
    private final ClinicRepository clinicRepository;
    private final StaffRepository staffRepository;
    private final AppointmentRepository appointmentRepository;
    private final DogRepository dogRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final VaccinationsRepository vaccinationsRepository;
    private final AuditLogService auditLogService;
    private final SurrenderRecordRepository surrenderRecordRepository;

    public VeterinaryService(ClinicRepository clinicRepository, StaffRepository staffRepository, AppointmentRepository appointmentRepository, DogRepository dogRepository, MedicalRecordRepository medicalRecordRepository, VaccinationsRepository vaccinationsRepository, AuditLogService auditLogService, SurrenderRecordRepository surrenderRecordRepository) {
        this.clinicRepository = clinicRepository;
        this.staffRepository = staffRepository;
        this.appointmentRepository = appointmentRepository;
        this.dogRepository = dogRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.vaccinationsRepository = vaccinationsRepository;
        this.auditLogService = auditLogService;
        this.surrenderRecordRepository = surrenderRecordRepository;
    }

    @Transactional
    public Long registerClinic( Long staffID, String name, int capacity, String address, String contact) {
        // e krijojme domain
        Clinic clinic = new Clinic(null, staffID, name, capacity, address, contact, 0);

        // kontrollojme kapacitetin
        if (clinic.getCapacity() <= 0) {
            throw new IllegalArgumentException("Kapaciteti duhet te jete me i madh se 0.");
        }

        // e gjejme staff-in ne db
        StaffEntity staff = staffRepository.findById(staffID).orElseThrow(() -> new IllegalArgumentException("Staff nuk u gjet."));

        // e krijojme entity
        ClinicEntity entity = new ClinicEntity();
        entity.setName(clinic.getName());
        entity.setCapacity(clinic.getCapacity());
        entity.setAddress(clinic.getAddress());
        entity.setContact(clinic.getContact());
        entity.setNumberOfDogs(clinic.getNumberOfDogs());

        // e lidhim staff-in me kliniken
        staff.setClinic(entity);
        entity.getStaff().add(staff);

        // e ruajme ne db
        ClinicEntity savedClinic = clinicRepository.save(entity);

        auditLogService.log(
            "CLINIC_REGISTERED", 
            "CLINIC", 
            savedClinic.getId().toString(), 
            Map.of(
                "name", savedClinic.getName(), 
                "address", savedClinic.getAddress()
            )
        );
        
        return savedClinic.getId();
    }

    @Transactional
    public Long scheduleAppointment(
            Long dogID,
            Long surrenderID,
            Long staffID,
            Long clinicID,
            LocalDateTime dateTime,
            String reason) {
            
        // Exactly one of dogID or surrenderID must be provided
        if ((dogID == null && surrenderID == null) ||
            (dogID != null && surrenderID != null)) {
            throw new IllegalArgumentException(
                "Duhet të specifikohet ose qeni ose regjistri i dorëzimit."
            );
        }
    
        StaffEntity staff = staffRepository.findById(staffID)
            .orElseThrow(() -> new IllegalArgumentException("Staff nuk u gjet."));
    
        ClinicEntity clinic = clinicRepository.findById(clinicID)
            .orElseThrow(() -> new IllegalArgumentException("Klinika nuk u gjet."));
    
        if (staff.getClinic() == null ||
            !staff.getClinic().getId().equals(clinicID)) {
            throw new IllegalArgumentException(
                "Staff nuk i përket kësaj klinike."
            );
        }
    
        if (dateTime == null ||
            !dateTime.isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException(
                "Data e terminit duhet të jetë në të ardhmen."
            );
        }
    
        // Declare both entities outside the conditions
        DogEntity dog = null;
        SurrenderRecordEntity surrender = null;
    
        if (dogID != null) {
            dog = dogRepository.findById(dogID)
                .orElseThrow(() ->
                    new IllegalArgumentException("Qeni nuk u gjet."));
        }
    
        if (surrenderID != null) {
            surrender = surrenderRecordRepository.findById(surrenderID)
                .orElseThrow(() ->
                    new IllegalArgumentException("Regjistri nuk u gjet."));
        
            if (surrender.getStatus() !=
                SurrenderStatusEnum.PENDING_VETERINARY_EXAMINATION) {
                throw new IllegalStateException(
                    "Ky dorëzim nuk është në pritje të ekzaminimit."
                );
            }
        }
    
        AppointmentEntity entity = new AppointmentEntity();
    
        entity.setDog(dog);
        entity.setSurrenderRecord(surrender);
        entity.setStaff(staff);
        entity.setClinic(clinic);
        entity.setDateTime(dateTime);
        entity.setReason(reason);
        entity.setStatus(Appointment.AppointmentStatusEnum.SCHEDULED);
    
        AppointmentEntity saved = appointmentRepository.save(entity);
    
        auditLogService.log(
            "APPOINTMENT_SCHEDULED",
            "APPOINTMENT",
            saved.getId().toString(),
            Map.of(
                "staffId", staffID,
                "clinicId", clinicID,
                "dateTime", dateTime.toString(),
                "reason", reason,
                "appointmentType",
                surrenderID != null ? "SURRENDER" : "REGULAR"
            )
        );
    
        return saved.getId();
    }

    @Transactional
    public void completeAppointment(Long appointmentID) {
        // e gjejme terminin
        AppointmentEntity appointment = appointmentRepository.findById(appointmentID).orElseThrow(() -> new IllegalArgumentException("Termini nuk u gjet."));

        // kontrollojme nese termini eshte i planifikuar
        if (appointment.getStatus() != Appointment.AppointmentStatusEnum.SCHEDULED) {
            throw new IllegalArgumentException("Vetem terminet e planifikuara mund te perfundojne.");
        }

        // e ndryshojme statusin
        appointment.setStatus(Appointment.AppointmentStatusEnum.COMPLETED);

        // e ruajme ndryshimin
        auditLogService.log(
            "APPOINTMENT_COMPLETED",
            "APPOINTMENT",
            appointmentID.toString(),
            Map.of(
                "previousStatus", "SCHEDULED",
                "newStatus", "COMPLETED"
            )
        );
    }

    @Transactional
    public void cancelAppointment(Long appointmentID) {
        // e gjejme terminin
        AppointmentEntity appointment = appointmentRepository.findById(appointmentID).orElseThrow(() -> new IllegalArgumentException("Termini nuk u gjet."));

        // kontrollojme nese termini mund te anulohet
        if (appointment.getStatus() != Appointment.AppointmentStatusEnum.SCHEDULED) {
            throw new IllegalArgumentException("Vetem terminet e planifikuara mund te anulohen.");
        }

        // e ndryshojme statusin
        appointment.setStatus(Appointment.AppointmentStatusEnum.CANCELLED);

        // e ruajme ndryshimin
        auditLogService.log(
            "APPOINTMENT_CANCELLED",
            "APPOINTMENT",
            appointmentID.toString(),
            Map.of(
                "previousStatus", "SCHEDULED",
                "newStatus", "CANCELLED"
            )
        );
    }

    @Transactional
    public Long createMedicalRecord(Long dogID, Long appointmentID, Long vetID, String diagnosis) {
        // e kontrollojme nese qeni ekziston
        DogEntity dog = dogRepository.findById(dogID).orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));

        // e kontrollojme nese veterinari ekziston
        StaffEntity vet = staffRepository.findById(vetID).orElseThrow(() -> new IllegalArgumentException("Veterinari nuk u gjet."));

        // e kontrollojme vaksinimin nese eshte specifikuar
        AppointmentEntity appointment = appointmentRepository.findById(appointmentID).orElseThrow(() -> new IllegalArgumentException("Vizita nuk u gjet."));

        // e krijojme domain
        MedicalRecord record = new MedicalRecord(null, dogID, appointmentID, vetID, diagnosis);

        // mapojme te dhenat ne entity
        MedicalRecordEntity entity = new MedicalRecordEntity();
        entity.setDog(dog);
        entity.setAppointment(appointment);
        entity.setVet(vet);
        entity.setDiagnosis(record.getDiagnosis());

        // e ruajme ne db
        MedicalRecordEntity savedRecord = medicalRecordRepository.save(entity);

        if (dog.getSurrenderRecord() != null) {
            SurrenderRecordEntity surrender = dog.getSurrenderRecord();
            surrender.setStatus(SurrenderStatusEnum.APPROVED);
            surrenderRecordRepository.save(surrender);
        }

        auditLogService.log(
            "MEDICAL_RECORD_CREATED",
            "MEDICAL_RECORD",
            savedRecord.getId().toString(),
            Map.of(
                "dogId", dogID,
                "vetId", vetID,
                "diagnosis", diagnosis
            )
        );

        return savedRecord.getId();
    }

    @Transactional
    public Long registerVaccination(Long dogID, String vaccineName, int dose, LocalDateTime lastDoseDate) {
        // kontrollojme nese qeni ekziston
        DogEntity dog = dogRepository.findById(dogID).orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));

        // kontrollojme te dhenat e vaksinimit
        if (vaccineName == null || vaccineName.isBlank()) {
            throw new IllegalArgumentException("Emri i vaksines eshte i detyrueshem.");
        }

        if (dose <= 0) {
            throw new IllegalArgumentException("Doza duhet te jete me e madhe se zero.");
        }

        if (lastDoseDate == null || lastDoseDate.isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("Data e vaksinimit nuk eshte valide.");
        }

        // Krijojme objektin ne domain
        Vaccinations vaccination = new Vaccinations(null, dogID, vaccineName, dose, lastDoseDate);

        // E mapojme objektin ne entity
        VaccinationsEntity entity = new VaccinationsEntity();
        entity.setDog(dog);
        entity.setVaccineName(vaccination.getVaccineName());
        entity.setDose(vaccination.getDose());
        entity.setLastDoseDate(vaccination.getLastDoseDate());
        entity.setNextDoseDate(vaccination.getNextDoseDate());

        // E ruajme vaksinimin ne databaze
        VaccinationsEntity savedVaccination = vaccinationsRepository.save(entity);

        auditLogService.log(
            "VACCINATION_REGISTERED",
            "VACCINATION",
            savedVaccination.getId().toString(),
            Map.of(
                "dogId", dogID,
                "vaccineName", vaccineName,
                "dose", dose
            )
        );

        return savedVaccination.getId();
    }

    // metodat per shfaqjen e krejt rreshteve neper tabela
    public List<ClinicResponse> getAllClinics() {
        return clinicRepository.findAll().stream()
        .map(clinic -> new ClinicResponse(
            clinic.getId(), 
            clinic.getName(), 
            clinic.getCapacity(), 
            clinic.getNumberOfDogs(), 
            clinic.getAddress(), 
            clinic.getContact())).toList();
    }

    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAll().stream()
            .map(appointment -> new AppointmentResponse(
                appointment.getId(),
                appointment.getDog() != null ? appointment.getDog().getName() : appointment.getSurrenderRecord() != null ? appointment.getSurrenderRecord().getName() : "Unknown",
                appointment.getStaff() != null && appointment.getStaff().getUser() != null ? appointment.getStaff().getUser().getFullName() : "Unknown",
                appointment.getClinic() != null ? appointment.getClinic().getName() : "Unknown",
                appointment.getDateTime(),
                appointment.getReason(),
                appointment.getStatus()
            )).toList();
    }

    @Transactional(readOnly = true)
    public List<MedicalRecordResponse> getAllMedicalRecords() {
        return medicalRecordRepository.findAll().stream()
            .map(record -> new MedicalRecordResponse(
                record.getId(),
                record.getDog() != null ? record.getDog().getName() : record.getSurrenderRecord() != null ? record.getSurrenderRecord().getName() : "Unknown dog",
                record.getVet() != null && record.getVet().getUser() != null ? record.getVet().getUser().getFullName() : "Unknown veterinarian",
                record.getAppointment() != null ? record.getAppointment().getId() : null,
                record.getDiagnosis()
            )).toList();
    }

    public List<VaccinationResponse> getAllVaccinations() {
        return vaccinationsRepository.findAll().stream()
            .map(vaccination -> new VaccinationResponse(
                vaccination.getId(),
                vaccination.getDog().getName(),
                vaccination.getVaccineName(),
                vaccination.getDose(),
                vaccination.getLastDoseDate(),
                vaccination.getNextDoseDate()
            )).toList();
    }

    @Transactional
    public Long examineSurrender(Long surrenderId, Long vetId, Long appointmentId, String diagnosis) {

        SurrenderRecordEntity surrender = surrenderRecordRepository.findById(surrenderId).orElseThrow(() -> new IllegalArgumentException("Dorëzimi nuk u gjet."));

        StaffEntity vet = staffRepository.findById(vetId).orElseThrow(() -> new IllegalArgumentException("Veterinari nuk u gjet."));

        if (vet.getJobTitle() != JobTitleEnum.VETERINARIAN) { 
            throw new SecurityException("Vetëm veterinerët mund të ekzaminojnë dorëzimet.");
        }

        if (medicalRecordRepository.existsBySurrenderRecord_Id(surrenderId)) {
            throw new IllegalStateException("Ky dorëzim është ekzaminuar tashmë.");
        }

        if (surrender.getStatus() != SurrenderStatusEnum.PENDING_VETERINARY_EXAMINATION) {
            throw new IllegalStateException("Ky dorëzim nuk është në pritje të ekzaminimit.");
        }

        AppointmentEntity appointment = appointmentRepository.findById(appointmentId).orElseThrow(() -> new IllegalArgumentException("Termini nuk u gjet."));

        if (appointment.getStaff() == null || !appointment.getStaff().getId().equals(vetId)) {
            throw new SecurityException("Termini nuk i përket këtij veterineri.");
        }

        if (appointment.getStatus() != Appointment.AppointmentStatusEnum.COMPLETED) {
            throw new IllegalStateException("Termini duhet të jetë i përfunduar.");
        }

        if (diagnosis == null || diagnosis.isBlank()) {
            throw new IllegalArgumentException("Diagnoza është e detyrueshme.");
        }

        MedicalRecordEntity record = new MedicalRecordEntity();

        record.setSurrenderRecord(surrender);
        record.setVet(vet);
        record.setAppointment(appointment);
        record.setDiagnosis(diagnosis);

        MedicalRecordEntity saved = medicalRecordRepository.save(record);

        surrender.setStatus(SurrenderStatusEnum.APPROVED);

        surrenderRecordRepository.save(surrender);

        auditLogService.log(
            "SURRENDER_VETERINARY_EXAMINATION_COMPLETED",
            "SURRENDER_RECORD",
            surrenderId.toString(),
            Map.of(
                "surrenderId", surrenderId,
                "medicalRecordId", saved.getId(),
                "vetId", vetId,
                "diagnosis", diagnosis
            )
        );

        return saved.getId();
    }

    public List<PendingSurrenderResponse> getPendingSurrenders() {
        return surrenderRecordRepository.findByStatus(SurrenderStatusEnum.PENDING_VETERINARY_EXAMINATION).stream().map(surrender -> new PendingSurrenderResponse(
            surrender.getId(),
            surrender.getName()
        )).toList();
    }
}