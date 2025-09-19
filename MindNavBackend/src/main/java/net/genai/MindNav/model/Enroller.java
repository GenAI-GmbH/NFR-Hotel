package net.genai.MindNav.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import net.genai.MindNav.enums.EnglishLevel;
import net.genai.MindNav.enums.Gender;

import java.time.LocalDate;


@Getter
@Setter
@Entity
@Table(name = "enrollers")
public class Enroller {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // --- Personal Information ---
    private String fullName;
    private String title;
    private String email;
    private String phoneNumber;
    private String company;
    private String currentJobTitle;
    private String nationality;
    private Gender gender;
    private String industriesWorkedIn;
    private String currentIndustry;
    private String whatsappNumber;
    private String currentResidence;


    @Column(nullable = false)
    private boolean reviewed = false;

    private String photoUrl; // store file path or cloud URL

    // --- Professional Information ---
    private String cvUrl;        // CV file path or cloud URL
    private String projectsUrl;  // uploaded projects path

    // --- Details ---
    private LocalDate dateOfBirth;
    private String degreeOfEducation;
    private EnglishLevel englishLevel;
    private String facultySpecialization;
    private String linkedinProfile;
    private String portfolioLink;
    private int yearsOfExperience;
    private String currentJob;
    private boolean availableForWorkAbroad;
    private String noticePeriod;
    private String currentSalaryCurrency;
    private String expectedSalaryCurrency;


    private LocalDate submittedDate;

    // --- Getters & Setters ---
    // (generate with Lombok if you want)
    // @Data can simplify


    @PrePersist
    public void prePersist() {
        if (submittedDate == null) submittedDate = LocalDate.now();
    }

}
