package com.example.demo.application;

import com.example.demo.infrastructure.DogPhotoEntity;
import com.example.demo.infrastructure.DogPhotoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
public class DogPhotoService {

    private final DogPhotoRepository dogPhotoRepository;

    public DogPhotoService(DogPhotoRepository dogPhotoRepository) {
        this.dogPhotoRepository = dogPhotoRepository;
    }

    @Transactional(readOnly = true)
    public List<String> getPhotoUrls(Long dogId) {
        return dogPhotoRepository.findByDogId(dogId).stream()
                .sorted(Comparator.comparing(DogPhotoEntity::isPrimary).reversed())
                .map(DogPhotoEntity::getImageUrl)
                .toList();
    }
}