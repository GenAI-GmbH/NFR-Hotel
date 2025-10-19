// projects/dashboard/src/app/shared/services/blog/blog.service.ts
import { Injectable, signal, WritableSignal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import { BlogContainer } from '../../../models/blogContainer';
import { Blog } from '../../../models/blog';
import { BlogRequest } from '../../../models/blogRequest';

@Injectable({ providedIn: 'root' })
export class BlogService {
  forEach(arg0: (element: any) => void) {
    throw new Error('Method not implemented.');
  }
  private baseUrl = environment.apiUrl + '/mindnav/blogs';

  /** NEW: full list of containers for list pages */
  readonly containers = signal<BlogContainer[]>([]);

  /** (kept) Full list of blogs if other screens still use it */
  blogToEdit: WritableSignal<Blog | null> = signal<Blog | null>(null);


  private _blogs = signal<Blog[] | null>(null);
  public readonly blogs = this._blogs.asReadonly();   // <-- must exist
  // ✅ expose a read-only signal for components

  constructor(private http: HttpClient) {}

  // ---------- RAW Observable endpoints ----------
  getAllBlogContainers$(): Observable<BlogContainer[]> {
    return this.http.get<BlogContainer[]>(`${this.baseUrl}/dashboard/blog-containers`);
  }

  getBlogContainerById$(id: string): Observable<BlogContainer> {
    return this.http.get<BlogContainer>(`${this.baseUrl}/dashboard/blog-container/${id}`);
  }

  getAllBlogs$(): Observable<Blog[]> {
    return this.http.get<Blog[]>(`${this.baseUrl}/dashboard/blogs`);
  }

getAllBlogs2(): void {
  this.http.get<Blog[]>('/api/blogs').subscribe({
    next: (list) => this._blogs.set(list),
    error: (err) => {
      console.error('getAllBlogs failed', err);
      this._blogs.set([]);
    }
  });
}

  getBlogById$(id: string): Observable<Blog> {
    return this.http.get<Blog>(`${this.baseUrl}/dashboard/blog/${id}`);
  }

  createBlog(blogRequest: BlogRequest, image?: File, video?: File): Observable<Blog> {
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
  /** NEW: Loads containers and updates the `containers` signal. */
  getAllBlogContainers(): void {
    this.getAllBlogContainers$().subscribe({
      next: (items) => {
        // normalize translation dates (createdAt/updatedDate/publishedAt may arrive as arrays)
        const normalized = items.map(c => ({
          ...c,
          blogTranslations: (c as any).blogTranslations?.map((t: any) => ({
            ...t,
            createdAt:   this.parseJavaLocalDateTime(t.createdAt),
            updatedDate: this.parseJavaLocalDateTime(t.updatedDate),
            publishedAt: this.parseJavaLocalDateTime(t.publishedAt),
          })) ?? []
        }));
        this.containers.set(normalized);
        console.log('Loaded containers:', normalized.length);
      },
      error: (err) => console.error('getAllBlogContainers failed', err),
    });
  }

  /** (kept) If other pages still rely on blogs list */
  getAllBlogs(): void {
    this.getAllBlogs$().subscribe({
      next: (items) => {
        const normalized = items.map(b => ({
          ...b,
          createdAt:   this.parseJavaLocalDateTime((b as any).createdAt),
          updatedDate: this.parseJavaLocalDateTime((b as any).updatedDate),
          publishedAt: this.parseJavaLocalDateTime((b as any).publishedAt),
          metaTitle:       (b as any).meta?.title ?? (b as any).metaTitle ?? '',
          metaDescription: (b as any).meta?.description ?? (b as any).metaDescription ?? '',
          metaKeywords:    (b as any).meta?.keywords ?? (b as any).metaKeywords ?? '',
          containerId: (b as any).blog?.blogContainerId ?? null,
        }));
        this._blogs.set(normalized);
      },
      error: (err) => console.error('getAllBlogs failed', err),
    });
  }

  /** NEW: Deletes a container and updates `containers` signal. */
  deleteBlogContainer(id: string): void {
    this.deleteBlogContainer$(id)
      .pipe(
        tap(() => {
          this.containers.update(list => list.filter(c => (c as any).blogContainerId !== id));
        })
      )
      .subscribe({
        error: (err) => console.error('deleteBlogContainer failed', err),
      });
  }

  // shared date normalizer
  private parseJavaLocalDateTime(input: any): Date | null {
    if (!input) return null;
    if (Array.isArray(input)) {
      const [y, m, d, hh = 0, mm = 0, ss = 0, ns = 0] = input.map(Number);
      const ms = Math.floor((ns ?? 0) / 1_000_000);
      return new Date(y, m - 1, d, hh, mm, ss, ms);
    }
    if (typeof input === 'string') {
      const parts = input.split(',').map(Number);
      if (parts.length >= 3) {
        const [y, m, d, hh = 0, mm = 0, ss = 0, ns = 0] = parts;
        const ms = Math.floor((ns ?? 0) / 1_000_000);
        return new Date(y, m - 1, d, hh, mm, ss, ms);
      }
      const fallback = new Date(input);
      return isNaN(fallback.getTime()) ? null : fallback;
    }
    if (input instanceof Date) return input;
    return null;
  }



  // blog.service.ts (add this small builder)
  buildBlogRequest(payload: {
    language: 'EN'|'AR'|'FR';
    title: string;
    category: string;
    description?: string;
    htmlContent: string;
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
    blogStatus: 'PUBLISHED'|'DRAFT';
    // if your backend needs containerId in the request body to link:
    blogContainerId?: string | null;
  }): BlogRequest {
    // adapt to your exact BlogRequest shape
    return {
      language: payload.language,
      title: payload.title,
      description: payload.description ?? '',
      htmlContent: payload.htmlContent,
      category: payload.category,
      blogStatus: payload.blogStatus,
      metaTitle: payload.metaTitle,
      metaDescription: payload.metaDescription,
      metaKeywords: payload.metaKeywords,
      blogContainerId: payload.blogContainerId ?? null
    } as unknown as BlogRequest;
  }

}
