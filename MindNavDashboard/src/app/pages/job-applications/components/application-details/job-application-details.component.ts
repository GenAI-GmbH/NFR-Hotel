import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Enroller } from '../../models/enroller.model';
import { EnrollerService } from '../../services/job-application.service';
import { environment } from 'src/environments/environment';
// ✅ make sure this path matches your file name:

@Component({
  selector: 'app-application-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './job-application-details.component.html',
  styleUrl: './job-application-details.component.css'
})
export class JobApplicationDetailsComponent implements OnInit, OnDestroy {
  private readonly _ActivatedRoute = inject(ActivatedRoute);
  private readonly _Router = inject(Router);
  private readonly _EnrollerService = inject(EnrollerService);
  private readonly _Sanitizer = inject(DomSanitizer);

  application: Enroller | null = null;

  // safe embed URLs for previews
  safeCvUrl?: SafeResourceUrl;
  safeProjectsUrl?: SafeResourceUrl;

  ngOnInit(): void {
    const nav = this._Router.getCurrentNavigation();
    const passed = nav?.extras?.state?.['enroller'] as Enroller | undefined;

    if (passed) {
      this.setApplication(passed);
    } else {
      const id = this._ActivatedRoute.snapshot.paramMap.get('id');
      if (id) {
        this._EnrollerService.getOne(+id).subscribe(enroller => {
          this.setApplication(enroller);
        });
      }
    }
  }

  private buildFullUrl(path?: string | null): string | undefined {
    if (!path) return undefined;
    // if backend already returns absolute URL, keep it
    if (/^https?:\/\//i.test(path)) return path;

    const base = environment.apiUrl?.replace(/\/+$/, '') || '';
    const p = String(path).replace(/^\/+/, '');
    return `${base}/${p}`;
  }




  private setApplication(enroller: Enroller) {
    // overwrite with full URLs for files/images
    const cvUrl       = this.buildFullUrl(enroller.cvUrl);
    const projectsUrl = this.buildFullUrl(enroller.projectsUrl);
    const photoUrl    = this.buildFullUrl(enroller.photoUrl);

    this.application = { ...enroller, cvUrl, projectsUrl, photoUrl };

    // then build safe embed URLs from the final absolute URLs
    this.safeCvUrl       = this.toSafeUrl(cvUrl);
    this.safeProjectsUrl = this.toSafeUrl(projectsUrl);
  }

  private toSafeUrl(url?: string | null): SafeResourceUrl | undefined {
    if (!url) return undefined;
    return this._Sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  isPdf(url?: string | null): boolean {
    return !!url && /\.pdf($|\?)/i.test(url);
  }

  isImage(url?: string | null): boolean {
    return !!url && /\.(png|jpe?g|gif|webp|bmp|svg)($|\?)/i.test(url);
  }

  ngOnDestroy(): void {
    this.application = null;
  }
}
