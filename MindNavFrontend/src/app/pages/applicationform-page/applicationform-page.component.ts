import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApplicationService } from '../../../../src/app/shared/services/application-form/application-form.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-applicationform-page',
  templateUrl: './applicationform-page.component.html',
  styleUrls: ['./applicationform-page.component.css']
})
export class ApplicationformPageComponent implements OnInit {
  data: any;
  language: string = 'en';
  form!: FormGroup;
  showModal: boolean = false; // ✅ modal visibility

  countries: string[] = [
    'Egyptian',
    'Saudi',
    'Emirati',
    'Kuwaiti',
    'Jordanian',
    'Other',
  ];

  industries: string[] = [
    'IT',
    'Finance',
    'Education',
    'Healthcare',
    'Engineering',
    'Other',
  ];

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private applicationService: ApplicationService,
    private translate: TranslateService,
    private router: Router
  ) {
    this.translate.addLangs(['en', 'ar']);
    this.translate.setDefaultLang('en');
  }

  ngOnInit(): void {
    this.language = this.route.snapshot.paramMap.get('lang') || 'en';
    this.data = this.route.snapshot.data['applicationData'];

    this.form = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      title: [''],
      email: ['', [
        Validators.required,
        Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/)
      ]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{8,15}$/)]],
      company: [''],
      currentJob: ['', Validators.required],
      nationality: ['', Validators.required],
      gender: [''],
      otherIndustries: [''],
      industry: ['', Validators.required],
      whatsapp: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{8,15}$/)]],
      residence: [''],
      photo: [null],
      cv: [null, Validators.required],
      projects: [null],
      dob: [''],
      degree: [''],
      englishLevel: ['', Validators.required],
      facultySpecialization: [''],
      linkedin: ['', Validators.pattern(/^https?:\/\/(www\.)?linkedin\.com\/.*$/)],
      portfolio: ['', Validators.pattern(/^https?:\/\/[^\s]+$/)],
      experience: [''],
      currentJobDetails: [''],
      availability: [''],
      noticePeriod: [''],
      currentSalary: ['', [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
      expectedSalary: ['', [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    });
  }

  onFileChange(event: any, controlName: string): void {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      const maxSize = 5 * 1024 * 1024; // 5MB

      const allowedTypes: any = {
        cv: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ],
        photo: ['image/jpeg', 'image/png'],
        projects: ['application/pdf', 'application/zip']
      };

      if (allowedTypes[controlName] && !allowedTypes[controlName].includes(file.type)) {
        this.form.get(controlName)?.setErrors({ invalidType: true });
        return;
      }

      if (file.size > maxSize) {
        this.form.get(controlName)?.setErrors({ fileTooLarge: true });
        return;
      }

      this.form.patchValue({ [controlName]: file });
    }
  }

  onSubmit(): void {
    if (this.form.valid) {
      const formData = new FormData();
      Object.keys(this.form.controls).forEach((key) => {
        formData.append(key, this.form.get(key)?.value);
      });

      this.applicationService.createApplication(formData).subscribe({
        next: (res) => {
          console.log('Application submitted successfully', res);
          this.showModal = true; // ✅ open modal
        },
        error: (err) => {
          console.error('Error submitting application', err);
        }
      });
    } else {
      this.form.markAllAsTouched();
    }
  }

  closeModal(): void {
    this.showModal = false;
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }
}
