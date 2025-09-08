package net.genai.MindNav.service;

import net.genai.MindNav.dto.EnrollerDTO;
import net.genai.MindNav.enums.EnglishLevel;
import net.genai.MindNav.model.Enroller;
import net.genai.MindNav.repository.EnrollerRepository;
import net.genai.MindNav.specification.EnrollerSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class EnrollerService {
    private final EnrollerRepository repository;

    public EnrollerService(EnrollerRepository repository) {
        this.repository = repository;
    }

    public Enroller saveEnroller(EnrollerDTO dto) {
        Enroller enroller = new Enroller();
        enroller.setFullName(dto.getFullName());
        enroller.setEmail(dto.getEmail());
        enroller.setPhoneNumber(dto.getPhoneNumber());
        enroller.setCurrentIndustry(dto.getCurrentIndustry());
        enroller.setEnglishLevel(dto.getEnglishLevel());
        enroller.setAvailableForWorkAbroad(dto.getAvailableForWorkAbroad());
        enroller.setCvUrl(dto.getCvUrl());
        enroller.setPhotoUrl(dto.getPhotoUrl());
        enroller.setProjectsUrl(dto.getProjectsUrl());

        enroller.setSubmittedDate(LocalDate.now());


        return repository.save(enroller);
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
}
