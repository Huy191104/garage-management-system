package com.garage.management.controller;


import com.garage.management.dto.ApiResponse;
import com.garage.management.dto.PartRequest;
import com.garage.management.dto.PartResponse;
import com.garage.management.service.PartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/parts")
@RequiredArgsConstructor
public class PartController {


    private final PartService partService;



    // CREATE
    @PostMapping
    public ApiResponse<PartResponse> create(
            @Valid @RequestBody PartRequest request) {


        return ApiResponse.<PartResponse>builder()

                .success(true)

                .message("Create part successfully")

                .data(
                        partService.create(request)
                )

                .build();
    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<PartResponse>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {


        return ApiResponse.<List<PartResponse>>builder()

                .success(true)

                .message("Get parts successfully")

                .data(
                        partService.getAll(keyword, page, size)
                )

                .build();
    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<PartResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<PartResponse>builder()

                .success(true)

                .message("Get part successfully")

                .data(
                        partService.getById(id)
                )

                .build();
    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<PartResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody PartRequest request) {


        return ApiResponse.<PartResponse>builder()

                .success(true)

                .message("Update part successfully")

                .data(
                        partService.update(id, request)
                )

                .build();
    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        partService.delete(id);


        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete part successfully")

                .data(null)

                .build();
    }

    // UPLOAD IMAGE
    @PostMapping("/upload")
    public ApiResponse<String> uploadImage(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            if (file.isEmpty()) {
                throw new IllegalArgumentException("File is empty");
            }
            
            String filename = file.getOriginalFilename();
            if (filename == null || filename.contains("..")) {
                throw new IllegalArgumentException("Invalid file name");
            }

            // Find destination directory dynamically by searching up the directory tree
            java.io.File destDir = null;
            java.io.File currentDir = new java.io.File(".").getAbsoluteFile();
            while (currentDir != null) {
                java.io.File checkFrontend = new java.io.File(currentDir, "frontend/garage-client/public/assets/images");
                if (checkFrontend.exists() || new java.io.File(currentDir, "frontend").exists()) {
                    destDir = checkFrontend;
                    break;
                }
                currentDir = currentDir.getParentFile();
            }

            if (destDir == null) {
                destDir = new java.io.File("../../frontend/garage-client/public/assets/images");
            }
            if (!destDir.exists()) {
                destDir = new java.io.File("../frontend/garage-client/public/assets/images");
            }
            if (!destDir.exists()) {
                destDir = new java.io.File("src/main/resources/static/assets/images");
            }
            if (!destDir.exists()) {
                destDir.mkdirs();
            }

            java.io.File destFile = new java.io.File(destDir, filename).getAbsoluteFile();
            
            // Use InputStream and Files.copy to avoid file-transfer container issues
            try (java.io.InputStream in = file.getInputStream()) {
                java.nio.file.Files.copy(in, destFile.toPath(), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            }

            // Optional backup copy to backend static resources to keep them in sync
            try {
                java.io.File backendStatic = new java.io.File("src/main/resources/static/assets/images");
                if (backendStatic.exists() || backendStatic.mkdirs()) {
                    java.io.File backupFile = new java.io.File(backendStatic, filename).getAbsoluteFile();
                    if (!backupFile.getCanonicalPath().equals(destFile.getCanonicalPath())) {
                        try (java.io.InputStream in = file.getInputStream()) {
                            java.nio.file.Files.copy(in, backupFile.toPath(), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
                        }
                    }
                }
            } catch (Exception e) {
                // Ignore backup directory write failure
            }

            String relativePath = "assets/images/" + filename;
            return ApiResponse.<String>builder()
                    .success(true)
                    .message("Upload image successfully")
                    .data(relativePath)
                    .build();
        } catch (Exception e) {
            return ApiResponse.<String>builder()
                    .success(false)
                    .message("Failed to upload image: " + e.getMessage())
                    .build();
        }
    }

}