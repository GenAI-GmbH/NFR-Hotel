import { CommonModule } from '@angular/common';
import { Component, inject, signal, WritableSignal, computed, OnInit, effect } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { BlogService } from '../../../../shared/services/blog/blog.service';
import { BlogRequest } from '../../../../models/blogRequest';

@Component({
  selector: 'app-blog-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './blog-form.component.html',
  styleUrls: ['./blog-form.component.css'] // plural
})
export class BlogFormComponent implements OnInit {
  private readonly _fb = inject(FormBuilder);
  private readonly _blogService = inject(BlogService);

  // read the selected blog to edit from the service signal
  blogToEdit = computed(() => this._blogService.blogToEdit());

  // image handling
  coverImage: WritableSignal<File | null> = signal(null);
  imagePreview: WritableSignal<string | ArrayBuffer | null> = signal(null);
  isDragOver: WritableSignal<boolean> = signal(false);

  /**
   * We align the form to your backend BlogRequest:
   * {
   *   title, description, htmlContent, category, language,
   *   metaTitle, metaDescription, metaKeywords
   * }
   * If you also support blogStatus (DRAFT/PUBLISHED) on the backend,
   * keep the optional control below and map it through.
   */
  postForm: FormGroup = this._fb.group({
    blogId: [null],                // used when editing existing
    title: ['', Validators.required],
    description: [''],
    htmlContent: ['', Validators.required],
    category: ['', Validators.required],
    language: ['EN', Validators.required],
    metaTitle: [''],
    metaDescription: [''],
    metaKeywords: [''],
    blogStatus: ['PUBLISHED'],     // optional: only if your backend supports it
  });

  constructor() {
    // Patch the form when user enters edit mode
    effect(() => {
      const blog = this.blogToEdit();
      if (!blog) return;

      // Patch fields based on your Blog model -> BlogRequest mapping
      this.postForm.patchValue({
        blogId: blog.blogId,                 // your list code uses blogId
        title: blog.title,
        description: blog.description ?? '',
        htmlContent: blog.htmlContent ?? '',
        category: blog.category,
        language: blog.language ?? 'EN',
        metaTitle: blog.metaTitle ?? '',
        metaDescription: blog.metaDescription ?? '',
        metaKeywords: blog.metaKeywords ?? '',
        blogStatus: blog.blogStatus ?? 'PUBLISHED'
      });

      if (blog.imageUrl) {
        this.imagePreview.set(
          blog.imageUrl.startsWith('http')
            ? blog.imageUrl
            : this.getImageUrl(blog.imageUrl)
        );
      } else {
        this.imagePreview.set(null);
      }
      this.coverImage.set(null); // reset to force explicit re-upload if needed
    });
  }

  ngOnInit(): void {}

  // ---------- file handlers ----------
  handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    this.coverImage.set(file);
    const reader = new FileReader();
    reader.onload = () => this.imagePreview.set(reader.result);
    reader.readAsDataURL(file);
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] || null;
    if (file) this.handleFile(file);
  }
  onDragOver(e: DragEvent)  { e.preventDefault(); this.isDragOver.set(true); }
  onDragLeave(e: DragEvent) { e.preventDefault(); this.isDragOver.set(false); }
  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragOver.set(false);
    const file = e.dataTransfer?.files[0];
    if (file) this.handleFile(file);
  }

  // ---------- actions ----------
  addNow() {
    if (this.postForm.invalid) { this.postForm.markAllAsTouched(); return; }
    this.postForm.patchValue({ blogStatus: 'PUBLISHED', blogId: null });

    const req = this.asRequest(this.postForm.value);
    this._blogService.createBlog(req, this.coverImage() ?? undefined).subscribe({
      next: () => this.clearEdit(),
      error: (err) => console.error('Error creating blog', err),
    });
  }

  saveAsDraft() {
    if (this.postForm.invalid) { this.postForm.markAllAsTouched(); return; }
    this.postForm.patchValue({ blogStatus: 'DRAFT', blogId: null });

    const req = this.asRequest(this.postForm.value);
    this._blogService.createBlog(req, this.coverImage() ?? undefined).subscribe({
      next: () => this.clearEdit(),
      error: (err) => console.error('Error saving draft', err),
    });
  }

  updateBlog() {
    const blog = this.blogToEdit();
    if (!blog) return;
    if (this.postForm.invalid) { this.postForm.markAllAsTouched(); return; }

    // default to publish on update (customize if you want)
    this.postForm.patchValue({ blogStatus: 'PUBLISHED' });

    const req = this.asRequest(this.postForm.value);
    this._blogService
      .updateBlog$(blog.blogId, req, this.coverImage() ?? undefined)
      .subscribe({
        next: () => this.clearEdit(),
        error: (err) => console.error('Error updating blog', err),
      });
  }

  saveEditAsDraft() {
    const blog = this.blogToEdit();
    if (!blog) return;
    if (this.postForm.invalid) { this.postForm.markAllAsTouched(); return; }

    this.postForm.patchValue({ blogStatus: 'DRAFT' });
    const req = this.asRequest(this.postForm.value);

    this._blogService
      .updateBlog$(blog.blogId, req, this.coverImage() ?? undefined)
      .subscribe({
        next: () => this.clearEdit(),
        error: (err) => console.error('Error saving draft', err),
      });
  }

  cancelEdits() { this.clearEdit(); }

  clearEdit() {
    // reset form and editing state
    this.imagePreview.set(null);
    this.coverImage.set(null);
    this.postForm.reset({
      blogId: null,
      title: '',
      description: '',
      htmlContent: '',
      category: '',
      language: 'EN',
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      blogStatus: 'PUBLISHED',
    });
    this._blogService.blogToEdit.set(null);
  }

  // ---------- helpers ----------
  private asRequest(v: any): BlogRequest {
    // Map reactive-form value to your backend BlogRequest
    return {
      title: v.title,
      description: v.description ?? '',
      htmlContent: v.htmlContent,
      category: v.category,
      language: v.language ?? 'EN',
      metaTitle: v.metaTitle ?? '',
      metaDescription: v.metaDescription ?? '',
      metaKeywords: v.metaKeywords ?? '',
      // If the backend supports this field, include it in BlogRequest model and pass it through:
      blogStatus: v.blogStatus, // remove if your backend doesn't use it
    } as BlogRequest;
  }

  getImageUrl(path: string) {
    return environment.apiUrl + path;
  }
}
