package com.example.demo.web;

import com.example.demo.application.DogPhotoService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class DogPhotoController {

    private final DogPhotoService dogPhotoService;

    public DogPhotoController(DogPhotoService dogPhotoService) {
        this.dogPhotoService = dogPhotoService;
    }

    @GetMapping("/api/dogs/{dogId}/photos")
    public List<String> getDogPhotos(@PathVariable Long dogId) {
        return dogPhotoService.getPhotoUrls(dogId);
    }
}