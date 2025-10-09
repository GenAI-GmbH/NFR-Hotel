// src/app/services/blog.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { BlogStatus } from 'src/app/enum/blog-enum/blog';
import { Blog, BlogApi } from 'src/app/interface/blog-interface/blog';
import { map } from 'rxjs/operators';


  function dateArrayToDate(a: number[] | string): Date {
    if (Array.isArray(a)) {
      // a = [year, month(1-12), day, hour, minute, second, nano]
      const [y, m, d, hh, mm, ss, ns] = a;
      // LocalDateTime has no zone — create a local Date
      return new Date(y, (m - 1), d, hh, mm, ss, Math.floor((ns ?? 0) / 1_000_000));
    }
    // If backend later sends ISO strings, this still works
    return new Date(a);
  }

  function mapApiToBlog(x: BlogApi): Blog {
    return {
      blogId: x.blogId,
      title: x.title,
      htmlContent: x.htmlContent,
      description: x.description,
      imageUrl: x.imageUrl ?? undefined,
      category: x.category ?? undefined,
      blogStatus: x.blogStatus,
      language: x.language,
      createdAt: dateArrayToDate(x.createdAt),
      updatedAt: dateArrayToDate(x.updatedDate),
    };
  }

// src/app/shared/services/blog-service/blog.service.ts
@Injectable({ providedIn: 'root' })
export class BlogService {
  private readonly base = environment.baseURL;
  constructor(private http: HttpClient) {}
  getBlogsByStatus(status: BlogStatus, language?: string): Observable<Blog[]> {
    let url = `${this.base}/mindnav/blogs/status/${status}`;
    if (language) url += `?language=${language}`;

    return this.http.get<BlogApi[]>(url).pipe(
      map(arr => (arr ?? []).map(mapApiToBlog))
    );
  }



}
