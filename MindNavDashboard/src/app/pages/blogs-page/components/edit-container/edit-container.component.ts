// pages/blogs/edit-container/edit-container.component.ts
import { Component, EventEmitter, Input, OnInit, Output, signal, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, forkJoin, of, switchMap } from 'rxjs';
import { BlogService } from '../../../../shared/services/blog/blog.service';
import { BlogContainer } from '../../../../models/blogContainer';
import { QuillModule } from 'ngx-quill';
import { environment } from 'src/environments/environment';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

type Lang = 'EN' | 'AR' | 'FR';
type BlogStatus = 'PUBLISHED' | 'DRAFT';

type BlogFormModel = {
  blogId?: string;          // filled if translation exists
  title: string;
  description?: string;
  htmlContent: string;
  category: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
};

@Component({
  standalone: true,
  selector: 'app-edit-container',
  imports: [CommonModule, FormsModule, QuillModule],
  templateUrl: './edit-container.component.html', // reuse the HTML you already pasted
  styleUrl: './edit-container.component.css'
})
export class EditContainerComponent implements OnInit {

  // UI state shared with your template
  activeLanguage: Lang = 'EN';
  enabledLanguages = new Set<Lang>();
  // previews + selected files (shared media)
  imagePreview: string | null = null;
  videoPreview: string | null = null;
  imageFile: File | null = null;
  videoFile: File | null = null;

  @Input() containerId!: string;         // 👈 new
  @Output() saved = new EventEmitter<void>();   // 👈 notify parent after save


  // per-language models used by [(ngModel)] in your template
  blogEN: BlogFormModel = { title: '', htmlContent: '', category: '' };
  blogAR: BlogFormModel = { title: '', htmlContent: '', category: '' };
  blogFR: BlogFormModel = { title: '', htmlContent: '', category: '' };

  // internal
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private blogService: BlogService,
    private sanitizer: DomSanitizer,
  ) {}


  ngOnInit() {
    // If used via router, pick from route; otherwise the @Input is already set
    this.containerId ||= this.route.snapshot.paramMap.get('id')!;
    if (this.containerId) this.loadContainer();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['containerId']?.currentValue &&
        changes['containerId'].currentValue !== changes['containerId'].previousValue) {
      this.loadContainer();
    }
  }



  // ------- load & map -------
  private loadContainer(): void {
    console.log('[EditContainer] loadContainer', this.containerId); // TEMP debug
    this.isLoading = true;
    this.blogService.getAllBlogContainers$() // ensure cache is fresh OR call getBlogContainerById$
      .pipe(
        switchMap((containers) => {
          const found = containers.find(c => (c as any).blogContainerId === this.containerId);
          if (found) return of(found);
          return this.blogService.getBlogContainerById$(this.containerId);
        }),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (container) => this.mapContainerToForm(container),
        error: (err) => console.error('Failed to load container', err)
      });
  }

  private pickMediaUrl(list: any[], key: 'imageUrl' | 'videoUrl'): string | null {
    const found = list.find(t => !!t?.[key]);
    return found?.[key] ?? null;
  }


  private mapContainerToForm(container: BlogContainer): void {
    const translations = (container as any).blogTranslations ?? [];
    const get = (lang: Lang) => translations.find((t: any) => (t.language || '').toUpperCase() === lang);

    const tEN = get('EN');
    const tAR = get('AR');
    const tFR = get('FR');

    if (tEN) this.enabledLanguages.add('EN');
    if (tAR) this.enabledLanguages.add('AR');
    if (tFR) this.enabledLanguages.add('FR');
    if (this.enabledLanguages.size === 0) this.enabledLanguages.add('EN');

    if (tEN) this.blogEN = this.mapTToModel(tEN);
    if (tAR) this.blogAR = this.mapTToModel(tAR);
    if (tFR) this.blogFR = this.mapTToModel(tFR);

    this.activeLanguage = (this.enabledLanguages.has('EN') ? 'EN'
                        : this.enabledLanguages.has('AR') ? 'AR' : 'FR');

    // 👇 set shared media previews from any translation that has them
    this.imagePreview = this.pickMediaUrl(translations, 'imageUrl');
    this.videoPreview = this.pickMediaUrl(translations, 'videoUrl');
  }

  private mapTToModel(t: any): BlogFormModel {
    return {
      blogId: t.blogId,
      title: t.title ?? '',
      description: t.description ?? '',
      htmlContent: t.htmlContent ?? '',
      category: t.category ?? '',
      metaTitle: t.meta?.title ?? t.metaTitle ?? '',
      metaDescription: t.meta?.description ?? t.metaDescription ?? '',
      metaKeywords: t.meta?.keywords ?? t.metaKeywords ?? '',
    };
  }

  // ------- language controls used by your buttons -------
  isLanguageEnabled(lang: Lang) { return this.enabledLanguages.has(lang); }
  addLanguage(lang: Lang) { this.enabledLanguages.add(lang); this.activeLanguage = lang; }
  canRemoveLanguage(lang: Lang) {
    // prevent removing if it's the only one left
    return this.enabledLanguages.size > 1;
  }
  removeLanguage(lang: Lang) {
    if (!this.canRemoveLanguage(lang)) return;
    this.enabledLanguages.delete(lang);
    if (this.activeLanguage === lang) {
      this.activeLanguage = this.enabledLanguages.has('EN') ? 'EN'
        : this.enabledLanguages.has('AR') ? 'AR' : 'FR';
    }
  }
  setActiveLanguage(lang: Lang) { if (this.enabledLanguages.has(lang)) this.activeLanguage = lang; }

  // ------- media -------
  onFileSelected(evt: Event, kind: 'image'|'video') {
    const input = evt.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      if (kind === 'image') { this.imageFile = file; this.imagePreview = reader.result as string; }
      else { this.videoFile = file; this.videoPreview = reader.result as string; }
    };
    reader.readAsDataURL(file);
  }

  // ------- submit helpers -------
  private getModel(lang: Lang): BlogFormModel {
    return lang === 'EN' ? this.blogEN : lang === 'AR' ? this.blogAR : this.blogFR;
  }

  private toRequest(lang: Lang, status: BlogStatus) {
    const m = this.getModel(lang);
    return this.blogService.buildBlogRequest({
      language: lang,
      title: m.title,
      description: m.description ?? '',
      htmlContent: m.htmlContent,
      category: m.category,
      metaTitle: m.metaTitle,
      metaDescription: m.metaDescription,
      metaKeywords: m.metaKeywords,
      blogStatus: status,
      blogContainerId: this.containerId, // IMPORTANT for new translations
    });
  }

  // send media once (first op) so we don’t duplicate uploads
  private getMediaForFirstOp(opIndex: number) {
    return opIndex === 0 ? { image: this.imageFile ?? undefined, video: this.videoFile ?? undefined } : {};
  }

  submitDraft()     { this.upsertAll('DRAFT'); }
  submitPublished() { this.upsertAll('PUBLISHED'); }

  // Core upsert: update existing translations; create missing ones with containerId
  private upsertAll(status: BlogStatus) {
    const langs: Lang[] = Array.from(this.enabledLanguages);
    const ops = langs.map((lang, idx) => {
      const model = this.getModel(lang);
      const req = this.toRequest(lang, status);
      const media = this.getMediaForFirstOp(idx);
      return model.blogId
        ? this.blogService.updateBlog$(model.blogId, req, media['image'] as any, media['video'] as any)
        : this.blogService.createBlog(req,       media['image'] as any, media['video'] as any);
    });

    this.isLoading = true;
    forkJoin(ops)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          this.blogService.getAllBlogContainers(); // refresh signal cache
          this.saved.emit();                       // 👈 let parent decide what to show next
          // remove: this.router.navigate(['/blogs']); // ❌ no route jump in inline mode
        },
        error: (err) => console.error('Failed to save container translations', err),
      });
  }

  get imageSrc(): string | null {
    if (!this.imagePreview) return null;
    // If already absolute (blob:, http:, https:), return as-is
    if (/^(blob:|https?:)/i.test(this.imagePreview)) return this.imagePreview;
    // Otherwise, prefix your API base
    console.log(this.imagePreview);
    return `${environment.apiUrl}/${this.imagePreview}`; // e.g. http://localhost:5010/...
  }


    get videoSrc(): SafeResourceUrl | null {
    if (!this.videoPreview) return null;
    const raw = /^(blob:|https?:)/i.test(this.videoPreview)
      ? this.videoPreview
      : `${environment.apiUrl}/${this.videoPreview}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(raw);
  }

  // optional
  resetForm() {
    this.enabledLanguages = new Set<Lang>(['EN']);
    this.activeLanguage = 'EN';
    this.blogEN = { title: '', htmlContent: '', category: '' };
    this.blogAR = { title: '', htmlContent: '', category: '' };
    this.blogFR = { title: '', htmlContent: '', category: '' };
    this.imageFile = this.videoFile = null;
    this.imagePreview = this.videoPreview = null;
  }
}