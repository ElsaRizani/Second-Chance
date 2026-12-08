package com.example.demo.web;

import com.example.demo.application.ShelterToolService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Mjetet e strehimores se menaxherit te kycur (strehimorja gjendet nga X-User-Id)
@RestController
@RequestMapping("/api/my-shelter/tools")
public class MyShelterToolController {

    private final ShelterToolService shelterToolService;

    public MyShelterToolController(ShelterToolService shelterToolService) {
        this.shelterToolService = shelterToolService;
    }

    // GET /api/my-shelter/tools
    @GetMapping
    public ResponseEntity<List<MyShelterToolResponse>> getMyShelterTools(
            @RequestHeader("X-User-Id") Long currentUserId) {
        List<MyShelterToolResponse> response = shelterToolService.getToolsOfMyShelter(currentUserId)
                .stream()
                .map(MyShelterToolResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(response);
    }

    // POST /api/my-shelter/tools
    @PostMapping
    public ResponseEntity<String> takeTool(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody TakeToolRequest request) {
        shelterToolService.takeToolForMyShelter(currentUserId, request.toolId(), request.quantity());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Mjeti u shtua në strehimore.");
    }
}