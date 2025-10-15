// src/app/features/enrollers/models/enroller.model.ts
export type Gender = 'Male' | 'Female';
export type EnglishLevel = 'BEGINNER' | 'INTERMEDIATE' | 'FLUENT' | 'NATIVE';

export interface Enroller {
  id: number;

  // Personal
  fullName: string;
  title?: string | null;
  email: string;
  phoneNumber?: string;      // <-- not "phone"
  submittedAt?: string;      
  company?: string | null;
  currentJobTitle?: string | null;
  nationality?: string | null;
  gender?: Gender | null;
  industriesWorkedIn?: string | null;
  currentIndustry?: string | null;
  whatsappNumber?: string | null;
  currentResidence?: string | null;

  reviewed: boolean;

  // Files (URLs set by backend)
  photoUrl?: string | null;
  cvUrl?: string | null;
  projectsUrl?: string | null;

  // Details
  dateOfBirth?: string | null; // ISO date string
  degreeOfEducation?: string | null;
  englishLevel?: EnglishLevel | null;
  facultySpecialization?: string | null;
  linkedinProfile?: string | null;
  portfolioLink?: string | null;
  yearsOfExperience?: number;
  currentJob?: string | null;
  availableForWorkAbroad?: boolean;
  noticePeriod?: string | null;
  currentSalaryCurrency?: string | null;
  expectedSalaryCurrency?: string | null;

  submissionCode?: string;
}
