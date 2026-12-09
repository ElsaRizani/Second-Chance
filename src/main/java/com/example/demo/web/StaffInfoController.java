package com.example.demo.web;

import com.example.demo.application.StaffInfoService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/staff")
public class StaffInfoController {

    private final StaffInfoService staffInfoService;

    public StaffInfoController(StaffInfoService staffInfoService) {
        this.staffInfoService = staffInfoService;
    }

    // GET /api/staff/me/job-title -> { "jobTitle": "SHELTER_MANAGER" } (ose null)
    @GetMapping("/me/job-title")
    public Map<String, String> myJobTitle(Authentication authentication) {
        Map<String, String> body = new HashMap<>(); // HashMap lejon vlere null
        body.put("jobTitle", staffInfoService.findJobTitleByEmail(authentication.getName()));
        return body;
    }
}