package com.example.demo.infrastructure;

import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Component
public class PhotoStorage {

    private static final long MAX_SIZE = 5L * 1024 * 1024;

    private static final Map<String, String> ALLOWED_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp");

    private final Path strayDir = Paths.get("uploads", "strays").toAbsolutePath().normalize();

    public String saveStrayPhoto(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }
        if (file.getSize() > MAX_SIZE) {
            throw new IllegalArgumentException("Fotoja nuk mund të jetë më e madhe se 5 MB.");
        }

        String extension = ALLOWED_TYPES.get(file.getContentType());
        if (extension == null) {
            throw new IllegalArgumentException("Lejohen vetëm foto JPG, PNG ose WEBP.");
        }

        String fileName = UUID.randomUUID() + extension;

        try {
            Files.createDirectories(strayDir);
            Path target = strayDir.resolve(fileName).normalize();
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Fotoja nuk u ruajt. Provo përsëri.", e);
        }

        return "/uploads/strays/" + fileName;
    }
        public void deleteStrayPhoto(String photoURL) {
        String prefix = "/uploads/strays/";
        if (photoURL == null || !photoURL.startsWith(prefix)) {
            return;
        }
        Path target = strayDir.resolve(photoURL.substring(prefix.length())).normalize();
        if (!target.startsWith(strayDir)) {
            return;
        }
        try {
            Files.deleteIfExists(target);
        } catch (IOException ignored) {
        }
    }
}