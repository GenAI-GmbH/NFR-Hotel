import { CommonModule } from '@angular/common';
import { Component, inject, signal, WritableSignal, computed, OnInit, effect } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BlogsService } from '../../services/blogs.service';
import { Blog } from '../../models/blog';
import { environment } from '../../../../envoirments';

@Component({
  selector: 'app-blog-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './blog-form.component.html',
  styleUrl: './blog-form.component.css'
})
export class BlogFormComponent implements OnInit {
  private readonly _FormBuilder = inject(FormBuilder);
  private readonly _BlogsService = inject(BlogsService);

  blogToEdit = computed<Blog | null>(() => this._BlogsService.blogToEdit());
  coverImage: WritableSignal<File | null> = signal(null);                 // file kept ONLY as a signal
  imagePreview: WritableSignal<string | ArrayBuffer | null> = signal(null);
  isDragOver: WritableSignal<boolean> = signal(false);

  // ✅ No coverImage in form (server gets it via multipart "image" part)
  postForm: FormGroup = this._FormBuilder.group({
    id: [null],
    title: ['', Validators.required],
    content: ['', Validators.required],
    category: ['', Validators.required],
    status: ['PUBLISHED'],
  });

  constructor() {
    effect(() => {
      const blog = this.blogToEdit();
      if (blog) {
        this.postForm.patchValue({
          id: blog.id,
          title: blog.title,
          content: blog.content,
          category: blog.category,
          status: 'PUBLISHED', // default to publish when entering edit mode
        });

        if (blog.coverImage) {
          this.imagePreview.set(
            blog.coverImage.startsWith('http')
              ? blog.coverImage
              : this.getImageUrl(blog.coverImage)
          );
        }
      }
    });
  }

  ngOnInit(): void {}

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

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) this.handleFile(file);
  }

  addNow() {
    if (this.postForm.valid) {
      this.postForm.patchValue({ status: 'PUBLISHED', id: null }); // ensure create
      this._BlogsService
        .createBlog(this.postForm.value as Blog, this.coverImage() ?? undefined)
        .subscribe({
          next: () => this.clearEdit(),
          error: (err) => console.error('Error creating blog', err),
        });
    } else {
      this.postForm.markAllAsTouched();
    }
  }

  saveAsDraft() {
    if (this.postForm.valid) {
      this.postForm.patchValue({ status: 'DRAFT', id: null }); // ensure create
      this._BlogsService
        .createBlog(this.postForm.value as Blog, this.coverImage() ?? undefined)
        .subscribe({
          next: () => this.clearEdit(),
          error: (err) => console.error('Error saving draft', err),
        });
    } else {
      this.postForm.markAllAsTouched();
    }
  }

  updateBlog(): void {
    const blog = this.blogToEdit();
    if (!blog) return;

    if (this.postForm.valid) {
      // default publish when updating
      this.postForm.patchValue({ status: 'PUBLISHED' });

      this._BlogsService
        .updateBlog(
          blog.id!,
          this.postForm.value as Blog,
          this.coverImage() ?? undefined
        )
        .subscribe({
          next: () => this.clearEdit(),
          error: (err) => console.error('Error updating blog', err),
        });
    } else {
      this.postForm.markAllAsTouched();
    }
  }

  // Explicit "Save as Draft" while editing
  saveEditAsDraft(): void {
    const blog = this.blogToEdit();
    if (!blog) return;

    if (this.postForm.valid) {
      this.postForm.patchValue({ status: 'DRAFT' });

      this._BlogsService
        .updateBlog(
          blog.id!,
          this.postForm.value as Blog,
          this.coverImage() ?? undefined
        )
        .subscribe({
          next: () => this.clearEdit(),
          error: (err) => console.error('Error saving draft', err),
        });
    } else {
      this.postForm.markAllAsTouched();
    }
  }

  cancelEdits(): void {
    this.clearEdit();
  }

  clearEdit(): void {
    setTimeout(() => {
      this.imagePreview.set(null);
      this.coverImage.set(null);
      this.postForm.reset({
        id: null,
        title: '',
        content: '',
        category: '',
        status: 'PUBLISHED',
      });
      this._BlogsService.blogToEdit.set(null);
    });
  }

  getImageUrl(path: string) {
    return environment.apiUrl + path;
  }
}
