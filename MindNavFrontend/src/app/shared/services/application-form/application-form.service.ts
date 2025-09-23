// src/app/shared/services/application-form/application-form.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private base = environment.baseURL ?? '';
  private url = `${this.base}/mindnav/enrollers`;

  constructor(private http: HttpClient) {}

  /**
   * Accepts the reactive form value and optional File objects, builds FormData,
   * and POSTS to /mindnav/enrollers as multipart/form-data:
   * - "enroller": JSON string
   * - "cv", "photo", "projects": files (optional)
   */
  createApplication(payload: {
    formValue: any;
    cv?: File | null;
    photo?: File | null;
    projects?: File | null; // if you want multiple, see note below
  }) {
    const { formValue, cv, photo, projects } = payload;

    // Map the form value to the backend Enroller DTO shape & enums
    const enrollerDto = mapFormToEnroller(formValue);

    const fd = new FormData();
    fd.append('enroller', JSON.stringify(enrollerDto));
    if (cv) fd.append('cv', cv);
    if (photo) fd.append('photo', photo);
    if (projects) fd.append('projects', projects);

    // Don't set Content-Type; the browser sets the multipart boundary automatically
    return this.http.post(this.url, fd);
  }
}

/** --- Mapper & helpers --- **/

// Backend enums:
// EnglishLevel: BEGINNER, INTERMEDIATE, FLUENT, NATIVE
// Gender: Male, Female (note the capitalized first letter, not all caps)
function normalizeEnglishLevel(v: string | null | undefined): 'BEGINNER'|'INTERMEDIATE'|'FLUENT'|'NATIVE' | null {
  if (!v) return null;
  const x = String(v).trim().toLowerCase();
  if (x === 'beginner') return 'BEGINNER';
  if (x === 'intermediate') return 'INTERMEDIATE';
  if (x === 'fluent') return 'FLUENT';
  if (x === 'native') return 'NATIVE';
  // your UI uses 'advanced' but backend does NOT have ADVANCED; pick closest:
  if (x === 'advanced') return 'FLUENT';
  return null;
}

function normalizeGender(v: string | null | undefined): 'Male' | 'Female' | null {
  if (!v) return null;
  const x = String(v).trim().toLowerCase();
  if (x === 'male') return 'Male';
  if (x === 'female') return 'Female';
  return null;
}

function toBoolYesNo(v: string | null | undefined): boolean | null {
  if (v == null) return null;
  const x = String(v).trim().toLowerCase();
  if (x === 'yes') return true;
  if (x === 'no') return false;
  return null;
}

function emptyToNull<T>(v: T): T | null {
  if (v === '' || v === undefined) return null;
  return v;
}

/**
 * Converts your form controls to backend model fields.
 * IMPORTANT: Fields the backend expects but UI doesn’t collect will be left null.
 */
function mapFormToEnroller(form: any) {
  return {
    // ids handled by backend
    // id: undefined,

    // --- Personal Information ---
    fullName: form.fullName ?? null,
    title: emptyToNull(form.title),
    email: form.email ?? null,
    phoneNumber: form.phone ?? null,
    company: emptyToNull(form.company),
    currentJobTitle: emptyToNull(form.currentJob), // UI names it currentJob
    nationality: emptyToNull(form.nationality),
    gender: normalizeGender(form.gender),
    industriesWorkedIn: emptyToNull(form.otherIndustries),
    currentIndustry: emptyToNull(form.industry),
    whatsappNumber: emptyToNull(form.whatsapp),
    currentResidence: emptyToNull(form.residence),

    reviewed: false,

    // file URLs are set by backend after upload
    photoUrl: null,

    // --- Professional Information ---
    cvUrl: null,
    projectsUrl: null,

    // --- Details ---
    dateOfBirth: emptyToNull(form.dob) || null, // assume yyyy-MM-dd from <input type="date">
    degreeOfEducation: emptyToNull(form.degree),
    englishLevel: normalizeEnglishLevel(form.englishLevel),
    facultySpecialization: emptyToNull(form.facultySpecialization),
    linkedinProfile: emptyToNull(form.linkedin),
    portfolioLink: emptyToNull(form.portfolio),

    // yearsOfExperience expects a number | int; your form has ranges (e.g., "2-5")
    // choose a strategy: midpoint, min, or parse int. Here we take MIN of range as an int.
    yearsOfExperience: parseYearsMin(form.experience),

    currentJob: emptyToNull(form.currentJobDetails),

    availableForWorkAbroad: toBoolYesNo(form.availability) ?? false,

    noticePeriod: emptyToNull(form.noticePeriod),

    // Your UI uses numeric salary fields named currentSalary/expectedSalary,
    // but backend fields are "...Currency".
    // If these are actually amounts, consider adding currency selects later.
    // For now, we’ll still send them into the *_Currency string fields to avoid losing data.
    currentSalaryCurrency: emptyToNull(form.currentSalary),
    expectedSalaryCurrency: emptyToNull(form.expectedSalary),

    submittedDate: null, // backend @PrePersist will set this
  };
}

function parseYearsMin(v: string | null | undefined): number {
  if (!v) return 0;
  // expected: "", "0-1", "2-5", "6-10", "10+"
  const s = String(v);
  if (s.endsWith('+')) {
    const n = parseInt(s, 10);
    return Number.isFinite(n) ? n : 0;
  }
  const m = s.match(/^(\d+)\s*-\s*(\d+)$/);
  if (m) return parseInt(m[1], 10);
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : 0;
}
