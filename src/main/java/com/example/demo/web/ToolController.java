package com.example.demo.web;

import com.example.demo.application.ToolService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tools")
public class ToolController {

    private final ToolService toolService;

    public ToolController(ToolService toolService) {
        this.toolService = toolService;
    }

    @PostMapping
    public ResponseEntity<String> createTool(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody ToolRequest request) {
        toolService.createTool(
                currentUserId,
                request.type(),
                request.quantity(),
                request.shelterId()
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Mjeti u shtua me sukses.");
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateTool(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id,
            @RequestBody ToolRequest request) {
        toolService.updateTool(
                id,
                currentUserId,
                request.type(),
                request.quantity(),
                request.shelterId()
        );
        return ResponseEntity.ok("Mjeti u përditësua me sukses.");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTool(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id) {
        toolService.deleteTool(id, currentUserId);
        return ResponseEntity.ok("Mjeti u fshi me sukses.");
    }

    @GetMapping
    public ResponseEntity<List<ToolResponse>> getAllTools(
            @RequestHeader("X-User-Id") Long currentUserId) {
        List<ToolResponse> responses = toolService.getAllTools(currentUserId)
                .stream()
                .map(ToolResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/shelter/{shelterId}")
    public ResponseEntity<List<ToolResponse>> getToolsByShelter(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long shelterId) {
        List<ToolResponse> responses = toolService.getToolsByShelter(currentUserId, shelterId)
                .stream()
                .map(ToolResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }
}