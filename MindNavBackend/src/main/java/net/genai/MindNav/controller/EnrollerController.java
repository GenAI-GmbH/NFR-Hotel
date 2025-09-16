package net.genai.MindNav.controller;

import jakarta.validation.Valid;
import net.genai.MindNav.dto.EnrollerDTO;
import net.genai.MindNav.enums.EnglishLevel;
import net.genai.MindNav.model.Enroller;
import net.genai.MindNav.service.EnrollerService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/mindnav/enrollers")
public class EnrollerController {

    private final EnrollerService service;

    public EnrollerController(EnrollerService service) {
        this.service = service;
    }

    @PostMapping
    public Enroller createEnroller(
            @RequestPart("data") @Valid EnrollerDTO dto,
            @RequestPart(value = "cv", required = false) MultipartFile cv,
            @RequestPart(value = "photo", required = false) MultipartFile photo,
            @RequestPart(value = "projects", required = false) MultipartFile projects
    ) {
        return service.saveEnrollerWithFiles(dto, cv, photo, projects);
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
        return service.filterEnrollers(minExperience, englishLevel, noticePeriod, expectedSalaryCurrency, submittedDateFrom, submittedDateTo, pageable);
    }


    @GetMapping("/{id}")
    public Enroller getEnroller(@PathVariable Long id) {
        return service.getEnrollerById(id);
    }
}
