package net.genai.MindNav.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import net.genai.MindNav.enums.EnglishLevel;
import net.genai.MindNav.model.Enroller;
import net.genai.MindNav.service.EnrollerService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/mindnav/enrollers")
public class EnrollerController {

    private final EnrollerService service;
    private final ObjectMapper mapper = new ObjectMapper();

    public EnrollerController(EnrollerService service) {
        this.service = service;
    }

    // Create with optional files (mirror Blog create)
    @PostMapping(consumes = {"multipart/form-data"})
    public Enroller createEnroller(
            @RequestPart("enroller") String enrollerJson,
            @RequestPart(value = "cv", required = false) MultipartFile cv,
            @RequestPart(value = "photo", required = false) MultipartFile photo,
            @RequestPart(value = "projects", required = false) MultipartFile projects
    ) throws IOException {
        Enroller enroller = mapper.readValue(enrollerJson, Enroller.class);
        return service.createEnroller(enroller, cv, photo, projects);
    }

    // Update (fields + optional new files)
    @PutMapping(value = "/{id}", consumes = {"multipart/form-data"})
    public Enroller updateEnroller(
            @PathVariable Long id,
            @RequestPart("enroller") String enrollerJson,
            @RequestPart(value = "cv", required = false) MultipartFile cv,
            @RequestPart(value = "photo", required = false) MultipartFile photo,
            @RequestPart(value = "projects", required = false) MultipartFile projects
    ) throws IOException {
        Enroller updated = mapper.readValue(enrollerJson, Enroller.class);
        return service.updateEnroller(id, updated, cv, photo, projects);
    }

    @GetMapping("/{id}")
    public Enroller getEnroller(@PathVariable Long id) {
        return service.getEnrollerById(id);
    }

    @GetMapping
    public Page<Enroller> getEnrollers(
            @RequestParam(required = false) Integer minExperience,
            @RequestParam(required = false) EnglishLevel englishLevel,
            @RequestParam(required = false) String noticePeriod,
            @RequestParam(required = false) String expectedSalaryCurrency,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate submittedDateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate submittedDateTo,
            Pageable pageable
    ) {
        return service.filterEnrollers(minExperience, englishLevel, noticePeriod,
                expectedSalaryCurrency, submittedDateFrom, submittedDateTo, pageable);
    }

    @DeleteMapping("/{id}")
    public void deleteEnroller(@PathVariable Long id) {
        service.deleteEnroller(id);
    }

    @PostMapping("/review/{id}")
    public Enroller markReviewed(@PathVariable Long id) {
        return service.markReviewed(id);
    }

    @GetMapping("/unreviewed")
    public List<Enroller> getUnreviewed() {
        return service.getUnreviewed();
    }

    @GetMapping("/reviewed")
    public List<Enroller> getReviewed() {
        return service.getReviewed();
    }

    // Optional single-file endpoints (handy for UI)
    @PostMapping("/{id}/photo")
    public Enroller uploadPhoto(@PathVariable Long id, @RequestPart("photo") MultipartFile photo) throws IOException {
        return service.updateEnroller(id, null, null, photo, null);
    }

    @PostMapping("/{id}/cv")
    public Enroller uploadCv(@PathVariable Long id, @RequestPart("cv") MultipartFile cv) throws IOException {
        return service.updateEnroller(id, null, cv, null, null);
    }

    @PostMapping("/{id}/projects")
    public Enroller uploadProjects(@PathVariable Long id, @RequestPart("projects") MultipartFile projects) throws IOException {
        return service.updateEnroller(id, null, null, null, projects);
    }
}
