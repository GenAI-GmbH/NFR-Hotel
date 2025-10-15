import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Enroller, EnglishLevel } from '../models/enroller.model';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class EnrollerService {
  private base = environment.apiUrl || 'http://localhost:5010'; // fallback
  private url = `${this.base}/mindnav/enrollers`;

  constructor(private http: HttpClient) {}

  // ---------- Create / Update (multipart) ----------
  create(
    enroller: Partial<Enroller>,
    files?: { cv?: File | null; photo?: File | null; projects?: File | null }
  ) {
    const fd = this.buildFormData(enroller, files);
    return this.http.post<Enroller>(this.url, fd);
  }

  update(
    id: number,
    enroller: Partial<Enroller>,
    files?: { cv?: File | null; photo?: File | null; projects?: File | null }
  ) {
    const fd = this.buildFormData(enroller, files);
    return this.http.put<Enroller>(`${this.url}/${id}`, fd);
  }

  private buildFormData(
    enroller: Partial<Enroller>,
    files?: { cv?: File | null; photo?: File | null; projects?: File | null }
  ) {
    const fd = new FormData();
    fd.append('enroller', JSON.stringify(enroller));
    if (files?.cv) fd.append('cv', files.cv);
    if (files?.photo) fd.append('photo', files.photo);
    if (files?.projects) fd.append('projects', files.projects);
    return fd;
  }

  // ---------- Read ----------
  getOne(id: number) {
    return this.http.get<Enroller>(`${this.url}/${id}`);
  }

  getReviewed() {
    return this.http.get<Enroller[]>(`${this.url}/reviewed`);
  }

  getUnreviewed() {
    return this.http.get<Enroller[]>(`${this.url}/unreviewed`);
  }

  // Optional: Server-side filtering + pagination
  getPage(opts: {
    page?: number;
    size?: number;
    minExperience?: number;
    englishLevel?: EnglishLevel;
    noticePeriod?: string;
    expectedSalaryCurrency?: string;
    submittedDateFrom?: string; // yyyy-MM-dd
    submittedDateTo?: string;   // yyyy-MM-dd
  }) {
    let params = new HttpParams();
    if (opts.page != null) params = params.set('page', String(opts.page));
    if (opts.size != null) params = params.set('size', String(opts.size));
    if (opts.minExperience != null)
      params = params.set('minExperience', String(opts.minExperience));
    if (opts.englishLevel) params = params.set('englishLevel', opts.englishLevel);
    if (opts.noticePeriod) params = params.set('noticePeriod', opts.noticePeriod);
    if (opts.expectedSalaryCurrency)
      params = params.set('expectedSalaryCurrency', opts.expectedSalaryCurrency);
    if (opts.submittedDateFrom)
      params = params.set('submittedDateFrom', opts.submittedDateFrom);
    if (opts.submittedDateTo)
      params = params.set('submittedDateTo', opts.submittedDateTo);

    // 🔑 Adjust Page<T> interface if you need pagination metadata
    return this.http.get<any>(this.url, { params });
  }

  // ---------- Mutations ----------
  markReviewed(id: number) {
    return this.http.post<Enroller>(`${this.url}/review/${id}`, {});
  }

  delete(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  // ---------- Optional single-file uploads ----------
  uploadPhoto(id: number, photo: File) {
    const fd = new FormData();
    fd.append('photo', photo);
    return this.http.post<Enroller>(`${this.url}/${id}/photo`, fd);
  }

  uploadCv(id: number, cv: File) {
    const fd = new FormData();
    fd.append('cv', cv);
    return this.http.post<Enroller>(`${this.url}/${id}/cv`, fd);
  }

  uploadProjects(id: number, projects: File) {
    const fd = new FormData();
    fd.append('projects', projects);
    return this.http.post<Enroller>(`${this.url}/${id}/projects`, fd);
  }
}
