package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.domain.Tools;
import com.example.demo.infrastructure.ShelterEntity;
import com.example.demo.infrastructure.ShelterRepository;
import com.example.demo.infrastructure.ShelterToolsEntity;
import com.example.demo.infrastructure.ShelterToolsRepository;
import com.example.demo.infrastructure.ToolsEntity;
import com.example.demo.infrastructure.ToolsRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ToolService {

    private final ToolsRepository toolsRepository;
    private final ShelterToolsRepository shelterToolsRepository;
    private final ShelterRepository shelterRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public ToolService(
            ToolsRepository toolsRepository,
            ShelterToolsRepository shelterToolsRepository,
            ShelterRepository shelterRepository,
            UserRepository userRepository,
            AuditLogService auditLogService) {
        this.toolsRepository = toolsRepository;
        this.shelterToolsRepository = shelterToolsRepository;
        this.shelterRepository = shelterRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    // Shtimi i nje mjeti te ri (vetem ADMIN)
    @Transactional
    public void createTool(
            Long currentUserId,
            String type,
            int quantity,
            Long shelterId) {

        requireAdmin(currentUserId);

        if (type == null || type.trim().isEmpty()) {
            throw new IllegalArgumentException("Lloji i mjetit (type) është i detyrueshëm.");
        }
        if (quantity < 0) {
            throw new IllegalArgumentException("Sasia nuk mund të jetë negative.");
        }

        ShelterEntity shelter = null;
        if (shelterId != null) {
            shelter = shelterRepository.findById(shelterId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Shelter-i me id " + shelterId + " nuk u gjet."));
        }

        Tools domainTool = new Tools(null, type.trim(), quantity, shelterId);

        ToolsEntity entity = new ToolsEntity();
        entity.setType(domainTool.getType());
        entity.setQuantity(domainTool.getQuantity());

        ToolsEntity savedTool = toolsRepository.save(entity);

        if (shelter != null) {
            ShelterToolsEntity link = new ShelterToolsEntity();
            link.setTool(savedTool);
            link.setShelter(shelter);
            shelterToolsRepository.save(link);
        }

        auditLogService.log(
            "TOOL_CREATED",
            "TOOL",
            savedTool.getId().toString(),
            Map.of(
                "type", savedTool.getType(),
                "quantity", savedTool.getQuantity(),
                "shelterId", shelterId != null ? shelterId : 0L
            )
        );
    }

    // Perditesimi i nje mjeti (vetem ADMIN)
    @Transactional
    public void updateTool(
            Long toolId,
            Long currentUserId,
            String type,
            int quantity,
            Long shelterId) {

        requireAdmin(currentUserId);

        if (type == null || type.trim().isEmpty()) {
            throw new IllegalArgumentException("Lloji i mjetit (type) është i detyrueshëm.");
        }
        if (quantity < 0) {
            throw new IllegalArgumentException("Sasia nuk mund të jetë negative.");
        }

        ToolsEntity entity = toolsRepository.findById(toolId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Mjeti me id " + toolId + " nuk u gjet."));

        Tools domainTool = new Tools(entity.getId(), type.trim(), quantity, shelterId);

        String previousType = entity.getType();
        int previousQuantity = entity.getQuantity();

        entity.setType(domainTool.getType());
        entity.setQuantity(domainTool.getQuantity());
        toolsRepository.save(entity);

        if (shelterId != null) {
            ShelterEntity shelter = shelterRepository.findById(shelterId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Shelter-i me id " + shelterId + " nuk u gjet."));

            boolean alreadyLinked = entity.getShelterTools() != null && entity.getShelterTools().stream()
                    .anyMatch(st -> st.getShelter() != null && shelterId.equals(st.getShelter().getId()));

            if (!alreadyLinked) {
                ShelterToolsEntity link = new ShelterToolsEntity();
                link.setTool(entity);
                link.setShelter(shelter);
                shelterToolsRepository.save(link);
            }
        }

        auditLogService.log(
            "TOOL_UPDATED",
            "TOOL",
            toolId.toString(),
            Map.of(
                "previousType", previousType,
                "newType", entity.getType(),
                "previousQuantity", previousQuantity,
                "newQuantity", entity.getQuantity(),
                "shelterId", shelterId != null ? shelterId : 0L
            )
        );
    }

    // Fshirja e nje mjeti (vetem ADMIN)
    @Transactional
    public void deleteTool(Long toolId, Long currentUserId) {
        requireAdmin(currentUserId);

        ToolsEntity entity = toolsRepository.findById(toolId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Mjeti me id " + toolId + " nuk u gjet."));

        String deletedType = entity.getType();
        int deletedQuantity = entity.getQuantity();
                        
        toolsRepository.delete(entity);
                        
        auditLogService.log(
            "TOOL_DELETED",
            "TOOL",
            toolId.toString(),
            Map.of(
                "type", deletedType,
                "quantity", deletedQuantity
            )
        );
    }

    // Leximi i te gjitha mjeteve (ADMIN, STAFF dhe perdoruesit e autorizuar)
    @Transactional(readOnly = true)
    public List<ToolsEntity> getAllTools(Long currentUserId) {
        getAuthorizedUser(currentUserId);
        return toolsRepository.findAll();
    }

    // Leximi i mjeteve sipas shelter-it (ADMIN, STAFF dhe perdoruesit e autorizuar)
    @Transactional(readOnly = true)
    public List<ToolsEntity> getToolsByShelter(Long currentUserId, Long shelterId) {
        getAuthorizedUser(currentUserId);
        return toolsRepository.findDistinctByShelterTools_Shelter_Id(shelterId);
    }

    private UserEntity getAuthorizedUser(Long currentUserId) {
        if (currentUserId == null) {
            throw new IllegalArgumentException("Header-i X-User-Id mungon ose është i pavlefshëm.");
        }
        return userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Përdoruesi me id " + currentUserId + " nuk u gjet."));
    }

    private void requireAdmin(Long currentUserId) {
        UserEntity user = getAuthorizedUser(currentUserId);
        if (user.getRole() != RoleEnum.ADMIN) {
            throw new SecurityException("Vetëm ADMIN mund të shtojë, editojë ose fshijë mjetet.");
        }
    }
}