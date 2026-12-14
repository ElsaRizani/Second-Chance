package com.example.demo.application;

import com.example.demo.domain.ApplicationStatusEnum;
import com.example.demo.domain.ContractStatusEnum;
import com.example.demo.domain.DogStatusEnum;
import com.example.demo.infrastructure.AdoptionApplicationEntity;
import com.example.demo.infrastructure.AdoptionApplicationRepository;
import com.example.demo.infrastructure.AdoptionContractEntity;
import com.example.demo.infrastructure.AdoptionContractRepository;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogRepository;
import com.example.demo.infrastructure.CitizenProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdoptionServiceTest {

    @Mock
    private AdoptionApplicationRepository applicationRepository;
    @Mock
    private AdoptionContractRepository contractRepository;
    @Mock
    private DogRepository dogRepository;
    @Mock
    private CitizenProfileRepository citizenRepository;
    @Mock
    private NotificationService notificationService;

    private AdoptionService adoptionService;
    private AdoptionApplicationEntity application;
    private DogEntity dog;

    @BeforeEach
    void setUp() {
        adoptionService = new AdoptionService(
                applicationRepository,
                contractRepository,
                dogRepository,
                citizenRepository,
                notificationService);

        dog = new DogEntity();
        dog.setId(10L);
        dog.setStatus(DogStatusEnum.PENDING_ADOPTION);

        CitizenProfileEntity citizen = new CitizenProfileEntity();
        citizen.setId(20L);

        application = new AdoptionApplicationEntity();
        application.setId(30L);
        application.setDog(dog);
        application.setCitizen(citizen);
        application.setStatus(ApplicationStatusEnum.DOREZUAR);
    }

    @Test
    void approvalWithoutPaidFeeLeavesApplicationAndDogUnchanged() {
        when(applicationRepository.findById(30L)).thenReturn(Optional.of(application));

        assertThrows(IllegalStateException.class,
                () -> adoptionService.approveApplication(30L, false));

        assertEquals(ApplicationStatusEnum.DOREZUAR, application.getStatus());
        assertEquals(DogStatusEnum.PENDING_ADOPTION, dog.getStatus());
        verify(applicationRepository, never()).save(any());
        verify(contractRepository, never()).save(any());
        verify(dogRepository, never()).save(any());
    }

    @Test
    void differentCitizenCanApplyWhileDogIsPendingAdoption() {
        CitizenProfileEntity anotherCitizen = new CitizenProfileEntity();
        anotherCitizen.setId(21L);
        when(dogRepository.findById(10L)).thenReturn(Optional.of(dog));
        when(citizenRepository.findById(21L)).thenReturn(Optional.of(anotherCitizen));
        when(applicationRepository.existsByDogIdAndCitizenIdAndStatus(
                10L, 21L, ApplicationStatusEnum.DOREZUAR)).thenReturn(false);

        adoptionService.submitApplication(10L, 21L, "Test reason", false, false);

        ArgumentCaptor<AdoptionApplicationEntity> applicationCaptor = ArgumentCaptor
                .forClass(AdoptionApplicationEntity.class);
        verify(applicationRepository).save(applicationCaptor.capture());
        assertEquals(anotherCitizen, applicationCaptor.getValue().getCitizen());
        assertEquals(ApplicationStatusEnum.DOREZUAR, applicationCaptor.getValue().getStatus());
        assertEquals(DogStatusEnum.PENDING_ADOPTION, dog.getStatus());
    }

    @Test
    void adoptedDogDoesNotAcceptNewApplications() {
        dog.setStatus(DogStatusEnum.ADOPTED);
        when(dogRepository.findById(10L)).thenReturn(Optional.of(dog));

        assertThrows(IllegalStateException.class,
                () -> adoptionService.submitApplication(1L, 1L, "Test reason", false, false));
        verify(applicationRepository, never()).save(any());
        verify(dogRepository, never()).save(any());
    }

    @Test
    void approvalWithPaidFeeFinalizesContractAndAdoptsDog() {
        when(applicationRepository.findById(30L)).thenReturn(Optional.of(application));

        adoptionService.approveApplication(30L, true);

        assertEquals(ApplicationStatusEnum.PRANUAR, application.getStatus());
        assertEquals(DogStatusEnum.ADOPTED, dog.getStatus());

        ArgumentCaptor<AdoptionContractEntity> contractCaptor = ArgumentCaptor.forClass(AdoptionContractEntity.class);
        verify(contractRepository).save(contractCaptor.capture());
        assertEquals(ContractStatusEnum.FINALIZED, contractCaptor.getValue().getStatus());
        verify(applicationRepository).save(application);
        verify(dogRepository).save(dog);
    }

    @Test
    void approvingOneApplicationRejectsOtherPendingApplicationsForTheDog() {
        when(applicationRepository.findById(30L)).thenReturn(Optional.of(application));

        AdoptionApplicationEntity otherApplication = new AdoptionApplicationEntity();
        otherApplication.setId(31L);
        otherApplication.setDog(dog);
        CitizenProfileEntity otherCitizen = new CitizenProfileEntity();
        otherCitizen.setId(22L);
        otherApplication.setCitizen(otherCitizen);
        otherApplication.setStatus(ApplicationStatusEnum.DOREZUAR);
        when(applicationRepository.findByDog_IdAndStatusAndIdNot(
                10L, ApplicationStatusEnum.DOREZUAR, 30L)).thenReturn(List.of(otherApplication));

        adoptionService.approveApplication(30L, true);

        assertEquals(ApplicationStatusEnum.PRANUAR, application.getStatus());
        assertEquals(ApplicationStatusEnum.REFUZUAR, otherApplication.getStatus());
        assertEquals(DogStatusEnum.ADOPTED, dog.getStatus());
        verify(applicationRepository).save(otherApplication);
    }

    @Test
    void rejectingOneApplicationKeepsDogPendingWhenAnotherExists() {
        when(applicationRepository.findById(30L)).thenReturn(Optional.of(application));

        AdoptionApplicationEntity otherApplication = new AdoptionApplicationEntity();
        otherApplication.setId(31L);
        when(applicationRepository.findByDog_IdAndStatusAndIdNot(
                10L, ApplicationStatusEnum.DOREZUAR, 30L))
                .thenReturn(List.of(otherApplication));

        adoptionService.rejectApplication(30L);

        assertEquals(ApplicationStatusEnum.REFUZUAR, application.getStatus());
        assertEquals(DogStatusEnum.PENDING_ADOPTION, dog.getStatus());
        verify(applicationRepository).save(application);
        verify(dogRepository, never()).save(any());
    }

    @Test
    void rejectingLastApplicationMakesDogAvailableAgain() {
        when(applicationRepository.findById(30L)).thenReturn(Optional.of(application));
        when(applicationRepository.findByDog_IdAndStatusAndIdNot(
                10L, ApplicationStatusEnum.DOREZUAR, 30L)).thenReturn(List.of());

        adoptionService.rejectApplication(30L);

        assertEquals(ApplicationStatusEnum.REFUZUAR, application.getStatus());
        assertEquals(DogStatusEnum.IN_SHELTER, dog.getStatus());
        verify(applicationRepository).save(application);
        verify(dogRepository).save(dog);
    }
}