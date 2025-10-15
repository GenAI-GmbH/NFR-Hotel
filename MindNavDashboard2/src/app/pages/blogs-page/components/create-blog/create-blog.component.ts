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
import { Blog } from '../../../../models/blog';

type Lang = 'EN' | 'AR' | 'FR';
type BlogStatus = 'DRAFT' | 'PUBLISHED';


@Component({
  selector: 'app-create-blog',
  templateUrl: './create-blog.component.html',
  styleUrls: ['./create-blog.component.css']
})


export class CreateBlogComponent {
  activeLanguage: 'EN' | 'AR' | 'FR' = 'EN';

  // Shared media
  imageFile: File | null = null;
  videoFile: File | null = null;
  imagePreview: string | null = null;
  videoPreview: string | null = null;

  enabledLanguages: Set<'EN' | 'AR' | 'FR'> = new Set(['EN']);
  editing = false;
  editingBlogId: string | null = null;

  public isSubmitting = false;   // ✅ guard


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


  private getActiveModel(): BlogRequest {
    return this.activeLanguage === 'EN' ? this.blogEN
         : this.activeLanguage === 'AR' ? this.blogAR
         : this.blogFR;
  
  }


startEdit(blog: Blog) {
  console.log('edittttt', blog);

  this.editing = true;
  this.editingBlogId = blog.blogId;

  // enable only this blog's language
  this.enabledLanguages = new Set([blog.language as 'EN' | 'AR' | 'FR']);
  this.activeLanguage = blog.language as 'EN' | 'AR' | 'FR';

  // choose the right model
  const target =
    blog.language === 'EN' ? this.blogEN :
    blog.language === 'AR' ? this.blogAR : this.blogFR;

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

  private hasMeaningfulContent(b: BlogRequest) {
    return !!(b.title?.trim() || b.htmlContent?.trim());
  }


  async submit(status: BlogStatus) {
    if (this.isSubmitting) return;     // ✅ prevent double fire
    this.isSubmitting = true;
    try {
      // sanitize
      this.blogEN = sanitizeBlog(this.blogEN);
      this.blogAR = sanitizeBlog(this.blogAR);
      this.blogFR = sanitizeBlog(this.blogFR);

      if (this.editing) {
        const model = this.getActiveModel();
        model.blogStatus = status;

        // validate edited language only
        const errors = validateBlog(model, model.language as any);
        if (errors.length) {
          await Swal.fire({
            title: 'Validation Errors',
            html: `<strong>${model.language}:</strong><ul>${errors.map(e=>`<li>${e}</li>`).join('')}</ul>`,
            icon: 'error'
          });
          return;
        }

        await firstValueFrom(
          this.blogService.updateBlog$(
            this.editingBlogId!,
            model,
            this.imageFile ?? undefined,
            this.videoFile ?? undefined
          )
        );

        await Swal.fire({
          title: status === 'PUBLISHED' ? 'Updated & Published!' : 'Updated as Draft!',
          text: `Blog ${status === 'PUBLISHED' ? 'published' : 'saved as draft'} successfully.`,
          icon: 'success'
        });
        this.blogService.getAllBlogs();
        return;
      }

      // CREATE flow
      const candidates: Array<{ blog: BlogRequest; lang: Lang }> = [];
      if (this.enabledLanguages.has('EN')) candidates.push({ blog: this.blogEN, lang: 'EN' });
      if (this.enabledLanguages.has('AR')) candidates.push({ blog: this.blogAR, lang: 'AR' });
      if (this.enabledLanguages.has('FR')) candidates.push({ blog: this.blogFR, lang: 'FR' });

      // ✅ filter out empty candidates to avoid “empty draft”
      const nonEmpty = candidates.filter(({ blog }) => this.hasMeaningfulContent(blog));

      if (nonEmpty.length === 0) {
        await Swal.fire({ title: 'Nothing to submit', text: 'Please fill at least a title or content.', icon: 'info' });
        return;
      }

      const errorMessages: string[] = [];
      for (const { blog, lang } of nonEmpty) {
        blog.blogStatus = status;                        // ensure status is set
        const errors = validateBlog(blog, lang);
        if (errors.length) {
          errorMessages.push(`<strong>${lang}:</strong><ul>${errors.map(e=>`<li>${e}</li>`).join('')}</ul>`);
        }
      }

      if (!this.imageFile) {
        errorMessages.push(`<strong>Media:</strong><ul><li>Featured image is required.</li></ul>`);
      }

      if (errorMessages.length) {
        await Swal.fire({ title: 'Validation Errors', html: errorMessages.join('<hr/>'), icon: 'error' });
        return;
      }

      const blogIds: string[] = [];
      // sequential or parallel is fine; keeping sequential for clearer logs
      for (const { blog } of nonEmpty) {
        const created = await firstValueFrom(
          this.blogService.createBlog(blog, this.imageFile ?? undefined, this.videoFile ?? undefined)
        );
        blogIds.push(created.blogId);
      }

      if (blogIds.length > 0) {
        await firstValueFrom(this.blogService.linkBlogContainer(blogIds));
        await Swal.fire({
          title: status === 'PUBLISHED' ? 'Published!' : 'Saved as Draft!',
          text: `Blogs ${status === 'PUBLISHED' ? 'published' : 'saved as draft'} successfully.`,
          icon: 'success'
        });
        this.blogService.getAllBlogs();
        this.router.navigate(['/blogs']);
      }
    } catch (err) {
      await Swal.fire({ title: 'Error', text: 'Failed to submit blog(s). Please try again.', icon: 'error' });
    } finally {
      this.isSubmitting = false;  // ✅ release guard
    }
  }

  submitDraft()     { return this.submit('DRAFT'); }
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
