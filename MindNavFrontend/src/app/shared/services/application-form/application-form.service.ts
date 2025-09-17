import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  private apiUrl = 'http://localhost:3000/api/applications'; // URL حسب الباك اند

  constructor(private http: HttpClient) {}

  // إرسال الطلب الأساسي
  createApplication(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}`, formData);
  }

  // 🆕 حفظ Draft
  saveDraft(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/draft`, data);
  }
}
