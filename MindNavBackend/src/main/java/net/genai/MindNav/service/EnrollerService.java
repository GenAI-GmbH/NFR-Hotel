package net.genai.MindNav.service;

import net.genai.MindNav.dto.EnrollerDTO;
import net.genai.MindNav.enums.EnglishLevel;
import net.genai.MindNav.model.Enroller;
import net.genai.MindNav.repository.EnrollerRepository;
import net.genai.MindNav.specification.EnrollerSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;

@Service
public class EnrollerService {
    private final EnrollerRepository repository;

    public EnrollerService(EnrollerRepository repository) {
        this.repository = repository;
    }


    public Page<Enroller> filterEnrollers(Integer minExperience,
                                          EnglishLevel englishLevel,
                                          String noticePeriod,
                                          String expectedSalaryCurrency,
                                          LocalDate submittedDateFrom,
                                          LocalDate submittedDateTo,
                                          Pageable pageable) {
        return repository.findAll(
                EnrollerSpecification.withFilters(minExperience, englishLevel, noticePeriod, expectedSalaryCurrency, submittedDateFrom, submittedDateTo),
                pageable
        );
    }


    public Enroller getEnrollerById(Long id) {
        return repository.findById(id).orElse(null);
    }





    public Enroller saveEnrollerWithFiles(EnrollerDTO dto,
                                          MultipartFile cv,
                                          MultipartFile photo,
                                          MultipartFile projects) {
        // Step 1: Save base info first
        Enroller enroller = new Enroller();
        enroller.setFullName(dto.getFullName());
        enroller.setEmail(dto.getEmail());
        enroller.setPhoneNumber(dto.getPhoneNumber());
        enroller.setGender(dto.getGender());
        enroller.setEnglishLevel(dto.getEnglishLevel());
        enroller.setYearsOfExperience(dto.getYearsOfExperience());
        enroller.setAvailableForWorkAbroad(dto.getAvailableForWorkAbroad());
        enroller.setCurrentIndustry(dto.getCurrentIndustry());
        enroller.setSubmittedDate(LocalDate.now());

        enroller = repository.save(enroller); // get ID

        // Step 2: Create assets folder
        String baseDir = "assets/" + enroller.getId();
        Path basePath = Paths.get(baseDir);
        try {
            Files.createDirectories(basePath);
        } catch (IOException e) {
            throw new RuntimeException("Could not create directory for enroller files", e);
        }

        // Step 3: Save files if they exist
        try {
            if (cv != null && !cv.isEmpty()) {
                String cvFileName = "cv_" + cv.getOriginalFilename();
                Path cvPath = basePath.resolve(cvFileName);
                cv.transferTo(cvPath.toFile());
                enroller.setCvUrl(cvPath.toString());
            }

            if (photo != null && !photo.isEmpty()) {
                String photoFileName = "photo_" + photo.getOriginalFilename();
                Path photoPath = basePath.resolve(photoFileName);
                photo.transferTo(photoPath.toFile());
                enroller.setPhotoUrl(photoPath.toString());
            }

            if (projects != null && !projects.isEmpty()) {
                String projectFileName = "projects_" + projects.getOriginalFilename();
                Path projectPath = basePath.resolve(projectFileName);
                projects.transferTo(projectPath.toFile());
                enroller.setProjectsUrl(projectPath.toString());
            }
        } catch (IOException e) {
            throw new RuntimeException("Error while saving files", e);
        }

        // Step 4: Update entity with file paths
        return repository.save(enroller);
    }
}
