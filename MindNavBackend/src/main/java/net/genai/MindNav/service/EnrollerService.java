package net.genai.MindNav.service;

import jakarta.transaction.Transactional;
import net.genai.MindNav.enums.EnglishLevel;
import net.genai.MindNav.model.Enroller;
import net.genai.MindNav.repository.EnrollerRepository;
import net.genai.MindNav.specification.EnrollerSpecification;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.util.FileSystemUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class EnrollerService {
    private final EnrollerRepository repository;

    @Value("${app.upload.dir}")
    private String uploadDir;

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
                EnrollerSpecification.withFilters(
                        minExperience, englishLevel, noticePeriod, expectedSalaryCurrency,
                        submittedDateFrom, submittedDateTo
                ),
                pageable
        );
    }

    public Enroller getEnrollerById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // ---------- CREATE (like Blog.createBlog) ----------
    @Transactional
    public Enroller createEnroller(Enroller enroller,
                                   MultipartFile cv,
                                   MultipartFile photo,
                                   MultipartFile projects) throws IOException {
        // persist first to get ID
        Enroller saved = repository.save(enroller);

        // save files after we have an ID
        boolean changed = false;
        if (cv != null && !cv.isEmpty()) {
            saved.setCvUrl(saveEnrollerFile(saved.getId(), cv, "cv"));
            changed = true;
        }
        if (photo != null && !photo.isEmpty()) {
            saved.setPhotoUrl(saveEnrollerFile(saved.getId(), photo, "photo"));
            changed = true;
        }
        if (projects != null && !projects.isEmpty()) {
            saved.setProjectsUrl(saveEnrollerFile(saved.getId(), projects, "projects"));
            changed = true;
        }
        return changed ? repository.save(saved) : saved;
    }

    // ---------- UPDATE (like Blog.updateBlog) ----------
    @Transactional
    public Enroller updateEnroller(Long id,
                                   Enroller updated, // may be null when using single-file endpoints
                                   MultipartFile cv,
                                   MultipartFile photo,
                                   MultipartFile projects) throws IOException {
        return repository.findById(id).map(existing -> {
            // Update scalar fields if provided
            if (updated != null) {
                existing.setFullName(updated.getFullName());
                existing.setTitle(updated.getTitle());
                existing.setEmail(updated.getEmail());
                existing.setPhoneNumber(updated.getPhoneNumber());
                existing.setCompany(updated.getCompany());
                existing.setCurrentJobTitle(updated.getCurrentJobTitle());
                existing.setNationality(updated.getNationality());
                existing.setGender(updated.getGender());
                existing.setIndustriesWorkedIn(updated.getIndustriesWorkedIn());
                existing.setCurrentIndustry(updated.getCurrentIndustry());
                existing.setWhatsappNumber(updated.getWhatsappNumber());
                existing.setCurrentResidence(updated.getCurrentResidence());
                existing.setReviewed(updated.isReviewed());
                existing.setDateOfBirth(updated.getDateOfBirth());
                existing.setDegreeOfEducation(updated.getDegreeOfEducation());
                existing.setEnglishLevel(updated.getEnglishLevel());
                existing.setFacultySpecialization(updated.getFacultySpecialization());
                existing.setLinkedinProfile(updated.getLinkedinProfile());
                existing.setPortfolioLink(updated.getPortfolioLink());
                existing.setYearsOfExperience(updated.getYearsOfExperience());
                existing.setCurrentJob(updated.getCurrentJob());
                existing.setAvailableForWorkAbroad(updated.isAvailableForWorkAbroad());
                existing.setNoticePeriod(updated.getNoticePeriod());
                existing.setCurrentSalaryCurrency(updated.getCurrentSalaryCurrency());
                existing.setExpectedSalaryCurrency(updated.getExpectedSalaryCurrency());
                existing.setSubmittedDate(updated.getSubmittedDate());
            }

            try {
                if (cv != null && !cv.isEmpty()) {
                    deleteFile(existing.getCvUrl());
                    existing.setCvUrl(saveEnrollerFile(id, cv, "cv"));
                }
                if (photo != null && !photo.isEmpty()) {
                    deleteFile(existing.getPhotoUrl());
                    existing.setPhotoUrl(saveEnrollerFile(id, photo, "photo"));
                }
                if (projects != null && !projects.isEmpty()) {
                    deleteFile(existing.getProjectsUrl());
                    existing.setProjectsUrl(saveEnrollerFile(id, projects, "projects"));
                }
            } catch (IOException e) {
                throw new RuntimeException("Failed to save enroller media", e);
            }

            return repository.save(existing);
        }).orElseThrow(() -> new RuntimeException("Enroller not found with id: " + id));
    }

    // ---------- DELETE (mirror Blog.deleteBlog) ----------
    public void deleteEnroller(Long id) {
        repository.findById(id).ifPresent(e -> {
            File folder = Paths.get(uploadDir, "enrollers", String.valueOf(id)).toFile();
            if (folder.exists()) {
                FileSystemUtils.deleteRecursively(folder);
            }
            repository.delete(e);
        });
    }

    // ---------- Helpers (same conventions as blogs) ----------
    private String saveEnrollerFile(Long enrollerId, MultipartFile file, String type) throws IOException {
        File folder = Paths.get(uploadDir, "enrollers", String.valueOf(enrollerId), type)
                .toAbsolutePath()
                .toFile();
        if (!folder.exists() && !folder.mkdirs()) {
            throw new IOException("Failed to create directory: " + folder.getAbsolutePath());
        }
        File destFile = new File(folder, file.getOriginalFilename());
        file.transferTo(destFile);

        // Return relative path for frontend
        return "/uploads/enrollers/" + enrollerId + "/" + type + "/" + file.getOriginalFilename();
    }

    private void deleteFile(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) return;
        File file = Paths.get(uploadDir, relativePath.replace("/uploads/", "")).toFile();
        if (file.exists()) file.delete();
    }


    @Transactional
    public Enroller markReviewed(Long id) {
        Enroller e = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Enroller not found: " + id));
        if (!e.isReviewed()) {
            e.setReviewed(true);
            e = repository.save(e);
        }
        return e;
    }

    public List<Enroller> getUnreviewed() {
        return repository.findByReviewedFalse();
    }

    public List<Enroller> getReviewed() {
        return repository.findByReviewedTrue();
    }
}
