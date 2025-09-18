import { Injectable, signal, WritableSignal } from '@angular/core';
import { Blog } from '../models/blog';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BlogsService {

  private baseUrl = 'http://localhost:5010/mindnav/blogs';

  blogs: WritableSignal<Blog[]> = signal([]);
  blogToEdit = signal<Blog | null>(null);

  constructor(private http: HttpClient) {}

  // Fetch all blogs
  fetchAllBlogs(): void {
    this.http.get<Blog[]>(this.baseUrl)
      .subscribe(blogs => this.blogs.set(blogs));
  }

  // Fetch blog by ID
  fetchBlogById(id: number): Observable<Blog> {
    return this.http.get<Blog>(`${this.baseUrl}/${id}`);
  }

  // Create blog (with optional image)
  createBlog(blog: Blog, imageFile?: File): Observable<Blog> {
    // server manages timestamps; do not send coverImage inside JSON
    const { /* createdAt, updatedAt, */ coverImage, ...payload } = blog;

    const formData = new FormData();
    formData.append('blog', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    if (imageFile) formData.append('image', imageFile);

    return this.http.post<Blog>(`${this.baseUrl}`, formData).pipe(
      tap(newBlog => this.blogs.update(prev => [newBlog, ...prev]))
    );
  }

  updateBlog(id: number, blog: Blog, imageFile?: File): Observable<Blog> {
    const { /* createdAt, updatedAt, */ coverImage, ...payload } = blog;

    const formData = new FormData();
    formData.append('blog', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
    if (imageFile) formData.append('image', imageFile);

    return this.http.put<Blog>(`${this.baseUrl}/${id}`, formData).pipe(
      tap(updated =>
        this.blogs.update(prev => prev.map(b => (b.id === updated.id ? updated : b)))
      )
    );
  }

  // Delete blog
  deleteBlog(id: number): void {
    this.http.delete(`${this.baseUrl}/${id}`)
      .subscribe(() => this.blogs.update(prev => prev.filter(b => b.id !== id)));
  }

  // Fetch blogs by status
  fetchBlogsByStatus(status: 'draft' | 'published'): void {
    this.http.get<Blog[]>(`${this.baseUrl}/status/${status}`)
      .subscribe(blogs => this.blogs.set(blogs));
  }

  // Upload only image for an existing blog
  uploadImage(blogId: number, imageFile: File): Observable<Blog> {
    const formData = new FormData();
    formData.append('image', imageFile);
    return this.http.post<Blog>(`${this.baseUrl}/${blogId}/image`, formData)
      .pipe(
        tap(updatedBlog => this.blogs.update(prev => prev.map(b => b.id === updatedBlog.id ? updatedBlog : b)))
      );
  }
}
