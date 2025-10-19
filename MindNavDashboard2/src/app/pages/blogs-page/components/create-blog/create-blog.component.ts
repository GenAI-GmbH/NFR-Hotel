import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';
import { sanitizeBlog, validateBlog } from '../../../../shared/validators/blog';
import { BlogRequest } from '../../../../models/blogRequest';
import { BlogService } from '../../../../shared/services/blog/blog.service';
import { Blog } from '../../../../models/blog';

type Lang = 'EN' | 'AR';
type BlogStatus = 'DRAFT' | 'PUBLISHED';

function isBlogContentFilled(blog: BlogRequest): boolean {
  return !!(blog.title?.trim() || blog.htmlContent?.trim());
}


@Component({
  selector: 'app-create-blog',
  templateUrl: './create-blog.component.html',
  styleUrls: ['./create-blog.component.css']
})


export class CreateBlogComponent {
  activeLanguage: 'EN' | 'AR' = 'EN';

  // Shared media
  imageFile: File | null = null;
  videoFile: File | null = null;
  imagePreview: string | null = null;
  videoPreview: string | null = null;

  enabledLanguages: Set<'EN' | 'AR'> = new Set(['EN']);
  editing = false;
  editingBlogId: string | null = null;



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


  constructor(private blogService: BlogService, private router: Router) {}

  ngOnInit(): void {
    const blog = this.blogService.blogToEdit();
    if (blog) {
      this.startEdit(blog);                   // reuse your mapper
      this.blogService.blogToEdit.set(null);  // ⬅️ important: clear the edit context
    }
  }


  // Media
  onFileSelected(event: Event, type: 'image' | 'video') {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (type === 'image') {
      // Force JPEG (or switch to 'image/png' if you prefer PNG)
      this.normalizeImageFile(file, 'image/jpeg')
        .then((normalized) => {
          this.imageFile = normalized;
          // Preview from the normalized file
          const url = URL.createObjectURL(normalized);
          this.imagePreview = url;
        })
        .catch(() => {
          // Fallback: keep the original (or show a warning)
          this.imageFile = file;
          const url = URL.createObjectURL(file);
          this.imagePreview = url;
        });
    } else {
      this.videoFile = file;
      const url = URL.createObjectURL(file);
      this.videoPreview = url;
    }
  }


  setActiveLanguage(lang: 'EN' | 'AR') {
    this.activeLanguage = lang;
  }

  addLanguage(lang: 'EN' | 'AR') {
    this.enabledLanguages.add(lang);
    this.setActiveLanguage(lang);
  }

  removeLanguage(lang: 'EN' | 'AR') {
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

    
    if (this.activeLanguage === lang) this.setActiveLanguage('EN');
  }

  canRemoveLanguage(lang: 'EN' | 'AR'): boolean {
    return this.enabledLanguages.size > 1 && this.enabledLanguages.has(lang);
  }

  isLanguageEnabled(lang: 'EN' | 'AR'): boolean {
    return this.enabledLanguages.has(lang);
  }


  private getActiveModel(): BlogRequest {
    return this.activeLanguage === 'EN' ? this.blogEN:this.blogAR;
  }


startEdit(blog: Blog) {
  console.log('edittttt', blog);

  this.editing = true;
  this.editingBlogId = blog.blogId;

  // enable only this blog's language
  this.enabledLanguages = new Set([blog.language as 'EN' | 'AR']);
  this.activeLanguage = blog.language as 'EN' | 'AR';

  // choose the right model
  const target =
    blog.language === 'EN' ? this.blogEN : this.blogAR;

  target.title        = blog.title ?? '';
  target.description  = blog.description ?? '';
  target.htmlContent  = blog.htmlContent ?? '';
  target.category     = blog.category ?? '';
  target.language     = blog.language as any;

  // 🔧 read SEO from nested meta
  target.metaTitle       = blog.meta?.title ?? '';
  target.metaDescription = blog.meta?.description ?? '';
  target.metaKeywords    = blog.meta?.keywords ?? '';

  // media previews (keep existing if user doesn't upload new)
  this.imagePreview = blog.imageUrl || null;
  this.videoPreview = blog.videoUrl || null;
  this.imageFile = null;
  this.videoFile = null;
  
}


  async submit(status: BlogStatus) {
    // sanitize
    this.blogEN = sanitizeBlog(this.blogEN);
    this.blogAR = sanitizeBlog(this.blogAR);

    if (this.editing) {
      // EDIT: only update the active language blog (the one user is editing)
      const model = this.getActiveModel();
      const blogId = this.editingBlogId!;
      model.blogStatus = status;

      const errors = validateBlog(model, model.language as any);
      const errorMessages: string[] = [];

      if (errors.length) {
        errorMessages.push(`<strong>${model.language}:</strong><ul>${errors.map(e => `<li>${e}</li>`).join('')}</ul>`);
      }

      // In edit mode, keep existing image/video if no new file chosen
      if (errorMessages.length) {
        Swal.fire({ title: 'Validation Errors', html: errorMessages.join('<hr/>'), icon: 'error' });
        return;
      }

      try {
        await firstValueFrom(
          this.blogService.updateBlog$(blogId, model, this.imageFile ?? undefined, this.videoFile ?? undefined)
        );
        Swal.fire({
          title: status === 'PUBLISHED' ? 'Updated & Published!' : 'Updated as Draft!',
          text: `Blog ${status === 'PUBLISHED' ? 'published' : 'saved as draft'} successfully.`,
          icon: 'success'
        });

        // refresh list
        this.blogService.getAllBlogs();
        // scroll back to list or keep here; up to you
      } catch (err) {
        Swal.fire({ title: 'Error', text: 'Failed to update blog. Please try again.', icon: 'error' });
      }
      return;
    }

    // CREATE: your existing multi-language creation flow
    const candidates: Array<{ blog: BlogRequest; lang: Lang }> = [];
    if (this.enabledLanguages.has('EN') && isBlogContentFilled(this.blogEN)) {
      candidates.push({ blog: this.blogEN, lang: 'EN' });
    }
    if (this.enabledLanguages.has('AR') && isBlogContentFilled(this.blogAR)) {
      candidates.push({ blog: this.blogAR, lang: 'AR' });
    }


    if (candidates.length === 0) {
      Swal.fire({ title: 'Nothing to submit', text: 'Please enable at least one language.', icon: 'info' });
      return;
    }

    const errorMessages: string[] = [];
    for (const { blog, lang } of candidates) {
      const errors = validateBlog(blog, lang);
      if (errors.length) {
        errorMessages.push(`<strong>${lang}:</strong><ul>${errors.map(e => `<li>${e}</li>`).join('')}</ul>`);
      }
    }

    if (!this.imageFile) {
      errorMessages.push(`<strong>Media:</strong><ul><li>Featured image is required.</li></ul>`);
    }

    if (errorMessages.length) {
      Swal.fire({ title: 'Validation Errors', html: errorMessages.join('<hr/>'), icon: 'error' });
      return;
    }

    try {
      const blogIds: string[] = [];
      for (const { blog } of candidates) {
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
        this.blogService.getAllBlogs();
        this.router.navigate(['/blogs']);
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
  }


  /** Convert any image file to a JPEG/PNG File via canvas (strips JFIF). */
  private async normalizeImageFile(
    file: File,
    targetMime: 'image/jpeg' | 'image/png' = 'image/jpeg',
    maxWidth = 2560,              // optional: resize/compress
    quality = 0.92                // only used for JPEG
  ): Promise<File> {
    // If the browser can’t decode it (e.g. HEIC), we’ll just return the original file
    // and let the backend complain (or you can show a toast).
    const canDecode = file.type.startsWith('image/');
    if (!canDecode) return file;

    // Read as data URL
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.onerror = reject;
      r.readAsDataURL(file);
    });

    // Decode into an Image/Bitmap
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = dataUrl;
    });

    // Optional resize (keeps aspect ratio)
    let { width, height } = img;
    if (width > maxWidth) {
      const scale = maxWidth / width;
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, width, height);

    // Export to desired mime
    const blob: Blob | null = await new Promise(resolve =>
      canvas.toBlob(
        resolve,
        targetMime,
        targetMime === 'image/jpeg' ? quality : undefined
      )
    );
    if (!blob) return file;

    // Build a clean filename with the right extension
    const base = (file.name || 'image').replace(/\.[^.]+$/, '');
    const ext = targetMime === 'image/png' ? 'png' : 'jpg';
    const cleanName = `${base}.${ext}`;

    return new File([blob], cleanName, { type: targetMime, lastModified: Date.now() });
  }

}
