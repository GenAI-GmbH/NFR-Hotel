// projects/dashboard/src/app/shared/services/blog/blog.service.ts
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../envoirments';
import { BlogContainer } from '../../../models/blogContainer';
import { Blog } from '../../../models/blog';
import { BlogRequest } from '../../../models/blogRequest';

@Injectable({ providedIn: 'root' })
export class BlogService {
  private baseUrl = environment.apiUrl + '/mindnav/blogs';

  // === Signals used by components ===
  /** Full list of blogs for list pages */
  readonly blogs = signal<Blog[]>([]);
  /** Currently selected blog to edit */
  readonly blogToEdit = signal<Blog | null>(null);

  constructor(private http: HttpClient) {}

  // ---------- RAW Observable endpoints (return Observable) ----------
  getAllBlogContainers$(): Observable<BlogContainer[]> {
    return this.http.get<BlogContainer[]>(`${this.baseUrl}/dashboard/blog-containers`);
  }

  getBlogContainerById$(id: string): Observable<BlogContainer> {
    return this.http.get<BlogContainer>(`${this.baseUrl}/dashboard/blog-container/${id}`);
  }

  /** Raw fetch of all blogs (Observable) */
  getAllBlogs$(): Observable<Blog[]> {
    return this.http.get<Blog[]>(`${this.baseUrl}/dashboard/blogs`);
  }

  getBlogById$(id: string): Observable<Blog> {
    return this.http.get<Blog>(`${this.baseUrl}/dashboard/blog/${id}`);
  }

  createBlog(blogRequest: BlogRequest, image?: File, video?: File): Observable<Blog> {
    console.log(blogRequest);
    const formData = new FormData();
    formData.append('blog', JSON.stringify(blogRequest));
    if (image) formData.append('image', image);
    if (video) formData.append('video', video);
    return this.http.post<Blog>(`${this.baseUrl}/dashboard/blog`, formData);
  }

  linkBlogContainer(ids: string[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/dashboard/blog-container`, ids);
  }

  updateBlog$(id: string, blogRequest: BlogRequest, image?: File, video?: File): Observable<Blog> {
    const formData = new FormData();
    formData.append('blog', JSON.stringify(blogRequest));
    if (image) formData.append('image', image);
    if (video) formData.append('video', video);
    return this.http.put<Blog>(`${this.baseUrl}/dashboard/blog/${id}`, formData);
  }

  deleteBlog$(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/dashboard/blog/${id}`);
  }

  deleteBlogContainer$(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/dashboard/blog-container/${id}`);
  }

  // ---------- Convenience methods (subscribe internally) ----------
  /** Loads blogs and updates the `blogs` signal. Used by list components. */
  getAllBlogs(): void {
    this.getAllBlogs$().subscribe({
      next: (items) => {
        const normalized = items.map(b => ({
          ...b,
          createdAt:   this.parseJavaLocalDateTime((b as any).createdAt),
          updatedDate: this.parseJavaLocalDateTime((b as any).updatedDate),
          publishedAt: this.parseJavaLocalDateTime((b as any).publishedAt),
        }));

        this.blogs.set(normalized);

        console.log('Loaded blogs:', normalized.length);
        normalized.forEach((blog, i) =>
          console.log(
            `#${i + 1}`,
            blog.blogId,
            blog.title,
            blog.createdAt,
            blog.updatedDate,
            blog.publishedAt
          )
        );
      },
      error: (err) => console.error('getAllBlogs failed', err),
    });
  }



  /** Deletes a blog and updates the `blogs` signal. Used by list components. */
  deleteBlog(id: string): void {
    this.deleteBlog$(id)
      .pipe(
        tap(() => {
          this.blogs.update((list) => list.filter((b) => b.blogId !== id));
        })
      )
      .subscribe({
        error: (err) => console.error('deleteBlog failed', err),
      });
  }

  // blog.service.ts
  private parseJavaLocalDateTime(input: any): Date | null {
    if (!input) return null;

    // Handle array from Jackson's LocalDateTime serialization: [y,m,d,hh,mm,ss,nanos]
    if (Array.isArray(input)) {
      const [y, m, d, hh = 0, mm = 0, ss = 0, ns = 0] = input.map(Number);
      const ms = Math.floor((ns ?? 0) / 1_000_000); // nanos -> millis
      return new Date(y, m - 1, d, hh, mm, ss, ms);
    }

    if (typeof input === 'string') {
      // If backend ever returns "YYYY,MM,DD,HH,mm,ss,nanos"
      const parts = input.split(',').map(Number);
      if (parts.length >= 3) {
        const [y, m, d, hh = 0, mm = 0, ss = 0, ns = 0] = parts;
        const ms = Math.floor(ns / 1_000_000);
        return new Date(y, m - 1, d, hh, mm, ss, ms);
      }
      const fallback = new Date(input);
      return isNaN(fallback.getTime()) ? null : fallback;
    }

    if (input instanceof Date) return input;
    return null;
  }

}
