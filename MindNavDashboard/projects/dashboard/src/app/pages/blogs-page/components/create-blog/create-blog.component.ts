import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';
import { isBlogEmpty, sanitizeBlog, validateBlog } from '../../../../shared/validators/blog';
import { BlogRequest } from '../../../../models/blogRequest';
import { BlogService } from '../../../../shared/services/blog/blog.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';              // ✅ for <quill-editor>

type Lang = 'EN' | 'AR' | 'FR';
type BlogStatus = 'DRAFT' | 'PUBLISHED';


@Component({
  selector: 'app-create-blog',
  standalone: true,                                    // ✅ important
  imports: [CommonModule, FormsModule, QuillModule],   // ✅ add FormsModule & QuillModule
  templateUrl: './create-blog.component.html',
  styleUrl: './create-blog.component.css'
})


export class CreateBlogComponent {
  activeLanguage: 'EN' | 'AR' | 'FR' = 'EN';

  // Shared media
  imageFile: File | null = null;
  videoFile: File | null = null;
  imagePreview: string | null = null;
  videoPreview: string | null = null;

  enabledLanguages: Set<'EN' | 'AR' | 'FR'> = new Set(['EN']);

  blogEN: BlogRequest = {
    title: '',
    description: '',
    htmlContent: '',
    category: '',
    language: 'EN',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
  };
  blogAR: BlogRequest = {
    title: '',
    description: '',
    htmlContent: '',
    category: '',
    language: 'AR',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
  };
  blogFR: BlogRequest = {
    title: '',
    description: '',
    htmlContent: '',
    category: '',
    language: 'FR',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
  };

  constructor(private blogService: BlogService, private router: Router) {}

  // Media
  onFileSelected(event: Event, type: 'image' | 'video') {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (type === 'image') {
        this.imageFile = file;
        this.imagePreview = reader.result as string;
      } else {
        this.videoFile = file;
        this.videoPreview = reader.result as string;
      }
    };
    reader.readAsDataURL(file);
  }

  setActiveLanguage(lang: 'EN' | 'AR' | 'FR') {
    this.activeLanguage = lang;
  }

  addLanguage(lang: 'EN' | 'AR' | 'FR') {
    this.enabledLanguages.add(lang);
    this.setActiveLanguage(lang);
  }

  removeLanguage(lang: 'EN' | 'AR' | 'FR') {
    if (this.enabledLanguages.size <= 1) {
      Swal.fire({ title: 'Warning', text: 'You must have at least one language enabled.', icon: 'warning' });
      return;
    }

    this.enabledLanguages.delete(lang);

    const reset = (b: BlogRequest) => {
      b.title = '';
      b.description = '';
      b.htmlContent = '';
      b.category = '';
      b.metaTitle = '';
      b.metaDescription = '';
      b.metaKeywords = '';
    };

    if (lang === 'EN') reset(this.blogEN);
    else if (lang === 'AR') reset(this.blogAR);
    else if (lang === 'FR') reset(this.blogFR);

    if (this.activeLanguage === lang) this.setActiveLanguage('EN');
  }

  canRemoveLanguage(lang: 'EN' | 'AR' | 'FR'): boolean {
    return this.enabledLanguages.size > 1 && this.enabledLanguages.has(lang);
  }

  isLanguageEnabled(lang: 'EN' | 'AR' | 'FR'): boolean {
    return this.enabledLanguages.has(lang);
  }

  async submit(status: BlogStatus) {
    // Sanitize
    this.blogEN = sanitizeBlog(this.blogEN);
    this.blogAR = sanitizeBlog(this.blogAR);
    this.blogFR = sanitizeBlog(this.blogFR);

    // Only enabled languages
    const candidates: Array<{ blog: BlogRequest; lang: Lang }> = [];
    if (this.enabledLanguages.has('EN')) candidates.push({ blog: this.blogEN, lang: 'EN' });
    if (this.enabledLanguages.has('AR')) candidates.push({ blog: this.blogAR, lang: 'AR' });
    if (this.enabledLanguages.has('FR')) candidates.push({ blog: this.blogFR, lang: 'FR' });

    if (candidates.length === 0) {
      Swal.fire({ title: 'Nothing to submit', text: 'Please enable at least one language.', icon: 'info' });
      return;
    }

    const errorMessages: string[] = [];

    // Validate only non-empty
    for (const { blog, lang } of candidates) {
      if (!isBlogEmpty(blog)) {
        const errors = validateBlog(blog, lang);
        if (errors.length) {
          errorMessages.push(`<strong>${lang}:</strong><ul>${errors.map(e => `<li>${e}</li>`).join('')}</ul>`);
        }
      } else {
        errorMessages.push(`<strong>${lang}:</strong><ul><li>No content provided.</li></ul>`);
      }
    }

    // Media validation (keep as you prefer)
    if (!this.imageFile) {
      errorMessages.push(`<strong>Media:</strong><ul><li>Featured image is required.</li></ul>`);
    }
    // Make video optional (or keep required if you want)
    // if (!this.videoFile) {
    //   errorMessages.push(`<strong>Media:</strong><ul><li>Featured video is required.</li></ul>`);
    // }

    if (errorMessages.length) {
      Swal.fire({ title: 'Validation Errors', html: errorMessages.join('<hr/>'), icon: 'error' });
      return;
    }

    try {
      const blogIds: string[] = [];

      // submit each enabled blog with the chosen status
      for (const { blog } of candidates) {
        // set status for this submission
        blog.blogStatus = status;

        const created = await firstValueFrom(
          this.blogService.createBlog(blog, this.imageFile ?? undefined, this.videoFile ?? undefined)
        );
        blogIds.push(created.blogId);
      }

      if (blogIds.length > 0) {
        await firstValueFrom(this.blogService.linkBlogContainer(blogIds));
        Swal.fire({
          title: status === 'PUBLISHED' ? 'Published!' : 'Saved as Draft!',
          text: `Blogs ${status === 'PUBLISHED' ? 'published' : 'saved as draft'} successfully.`,
          icon: 'success'
        });
        this.router.navigate(['/blogs']);
      } else {
        Swal.fire({ title: 'Nothing Submitted', text: 'No blog content was provided.', icon: 'info' });
      }
    } catch (err) {
      Swal.fire({ title: 'Error', text: 'Failed to create blogs. Please try again.', icon: 'error' });
    }
  }

  /** convenience wrappers for the buttons */
  submitDraft() { return this.submit('DRAFT'); }
  submitPublished() { return this.submit('PUBLISHED'); }

  

  
  public resetForm() {
    // wipe media
    this.imageFile = null;
    this.videoFile = null;
    this.imagePreview = null;
    this.videoPreview = null;

    // reset languages to just EN
    this.enabledLanguages = new Set(['EN']);
    this.activeLanguage = 'EN';

    // clear models
    this.blogEN = { title:'', description:'', htmlContent:'', category:'', language:'EN', metaTitle:'', metaDescription:'', metaKeywords:'' };
    this.blogAR = { title:'', description:'', htmlContent:'', category:'', language:'AR', metaTitle:'', metaDescription:'', metaKeywords:'' };
    this.blogFR = { title:'', description:'', htmlContent:'', category:'', language:'FR', metaTitle:'', metaDescription:'', metaKeywords:'' };
  }
}
