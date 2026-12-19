package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.domain.Tools;
import com.example.demo.infrastructure.ShelterEntity;
import com.example.demo.infrastructure.ShelterRepository;
import com.example.demo.infrastructure.ShelterToolsEntity;
import com.example.demo.infrastructure.ShelterToolsRepository;
import com.example.demo.infrastructure.StaffEntity;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.ToolsEntity;
import com.example.demo.infrastructure.ToolsRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ShelterToolService {

    private final StaffRepository staffRepository;
    private final ShelterRepository shelterRepository;
    private final ToolsRepository toolsRepository;
    private final ShelterToolsRepository shelterToolsRepository;
    private final ShelterService shelterService;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public ShelterToolService(
            StaffRepository staffRepository,
            ShelterRepository shelterRepository,
            ToolsRepository toolsRepository,
            ShelterToolsRepository shelterToolsRepository,
            ShelterService shelterService,
            UserRepository userRepository,
            AuditLogService auditLogService) {
        this.staffRepository = staffRepository;
        this.shelterRepository = shelterRepository;
        this.toolsRepository = toolsRepository;
        this.shelterToolsRepository = shelterToolsRepository;
        this.shelterService = shelterService;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public void addToolToShelter(
            Long shelterId,
            Long toolId,
            int requestedQuantity,
            Long currentUserId) {

        ShelterEntity shelterEntity = shelterRepository.findById(shelterId)
                .orElseThrow(() -> new IllegalArgumentException("Strehimorja me id " + shelterId + " nuk u gjet."));

        UserEntity currentUser = userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Përdoruesi me id " + currentUserId + " nuk u gjet."));

        boolean isAdmin = currentUser.getRole() == RoleEnum.ADMIN;
        if (!isAdmin) {
            StaffEntity currentStaff = staffRepository.findByUser_Id(currentUserId)
                    .orElseThrow(() -> new SecurityException("Profili i stafit nuk u gjet për këtë përdorues."));

            StaffEntity assignedManager = shelterEntity.getManager();
            Long assignedManagerId = (assignedManager != null) ? assignedManager.getId() : null;

            if (assignedManagerId == null || !assignedManagerId.equals(currentStaff.getId())) {
                throw new SecurityException(
                        "Menaxheri me id " + currentUserId + " nuk është i caktuar për këtë strehimore.");
            }
        }

        ToolsEntity toolEntity = toolsRepository.findById(toolId)
                .orElseThrow(() -> new IllegalArgumentException("Mjeti me id " + toolId + " nuk u gjet."));

        Tools toolDomain = new Tools(
                toolEntity.getId(),
                toolEntity.getType(),
                toolEntity.getQuantity(),
                shelterId);

        if (requestedQuantity <= 0) {
            throw new IllegalArgumentException("Sasia e kërkuar duhet të jetë më e madhe se 0.");
        }

        if (requestedQuantity > toolDomain.getQuantity()) {
            throw new IllegalStateException(
                    "Nuk ka mjaftueshëm sasi në stok. Në dispozicion: " + toolDomain.getQuantity());
        }

        int previousStockQuantity = toolDomain.getQuantity();
        int newStockQuantity = previousStockQuantity - requestedQuantity;

        toolEntity.setQuantity(newStockQuantity);
        toolsRepository.save(toolEntity);

        ShelterToolsEntity allocation = shelterToolsRepository
                .findByShelterIdAndToolId(shelterId, toolId)
                .map(existing -> {
                    existing.setQuantity(existing.getQuantity() + requestedQuantity);
                    return existing;
                })
                .orElseGet(() -> new ShelterToolsEntity(shelterEntity, toolEntity, requestedQuantity));

        shelterToolsRepository.save(allocation);

        auditLogService.log(
                "TOOL_ALLOCATED_TO_SHELTER",
                "SHELTER_TOOL",
                shelterId + "-" + toolId,
                Map.of(
                        "shelterId", shelterId,
                        "toolId", toolId,
                        "toolType", toolEntity.getType(),
                        "allocatedQuantity", requestedQuantity,
                        "previousStock", previousStockQuantity,
                        "newStock", newStockQuantity
                )
        );
    }

    @Transactional(readOnly = true)
    public List<ShelterToolsEntity> getToolsByShelter(Long shelterId) {
        if (!shelterRepository.existsById(shelterId)) {
            throw new IllegalArgumentException("Strehimorja me id " + shelterId + " nuk u gjet.");
        }
        return shelterToolsRepository.findByShelterId(shelterId);
    }

    @Transactional(readOnly = true)
    public List<ShelterToolsEntity> getToolsOfMyShelter(Long currentUserId) {
        ShelterEntity shelter = shelterService.getMyShelter(currentUserId);
        return shelterToolsRepository.findByShelterId(shelter.getId());
    }

    @Transactional
    public void takeToolForMyShelter(Long currentUserId, Long toolId, int requestedQuantity) {
        ShelterEntity shelter = shelterService.getMyShelter(currentUserId);
        addToolToShelter(shelter.getId(), toolId, requestedQuantity, currentUserId);
    }
}
