// src/app/services/blog.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { BlogStatus } from 'src/app/enum/blog-enum/blog';
import { Blog } from 'src/app/interface/blog-interface/blog';

@Injectable({ providedIn: 'root' })
export class BlogService {
  private readonly base = environment.baseURL;

  constructor(private http: HttpClient) {}

  getBlogsByStatus(status: BlogStatus): Observable<Blog[]> {
    return this.http.get<Blog[]>(`${this.base}/mindnav/blogs/status/${status}`);
  }
}
