import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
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
  showModal = false;

  countries: string[] = ['Egyptian', 'Saudi', 'Emirati', 'Kuwaiti', 'Jordanian', 'Other'];
  industries: string[] = ['IT', 'Finance', 'Education', 'Healthcare', 'Engineering', 'Other'];

  // store files outside the control-bound DOM elements
  files: { cv: File | null; photo: File | null; projects: File | null } = {
    cv: null,
    photo: null,
    projects: null,
  };

  // optional: for clearing inputs after submit
  @ViewChild('cvInput') cvInput!: ElementRef<HTMLInputElement>;
  @ViewChild('photoInput') photoInput!: ElementRef<HTMLInputElement>;
  @ViewChild('projectsInput') projectsInput!: ElementRef<HTMLInputElement>;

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

      // use Angular's email validator
      email: ['', [Validators.required, Validators.email]],

      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{8,15}$/)]],
      company: [''],
      currentJob: ['', Validators.required],
      nationality: ['', Validators.required],
      gender: [''],
      otherIndustries: [''],
      industry: ['', Validators.required],
      whatsapp: ['', [Validators.required, Validators.pattern(/^\+?[0-9]{8,15}$/)]],
      residence: [''],

      // logic-only controls for files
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

      // label says optional -> make it optional
      expectedSalary: ['', [Validators.min(0), Validators.pattern(/^\d+$/)]],
    });
  }

  onFileChange(event: Event, controlName: 'cv' | 'photo' | 'projects'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0] ? input.files[0] : null;

    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowed: Record<string, string[]> = {
      cv: [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ],
      photo: ['image/jpeg', 'image/png'],
      projects: ['application/pdf', 'application/zip']
    };

    const ctrl = this.form.get(controlName);
    ctrl?.setErrors(null); // clear previous custom errors

    if (!file) {
      this.files[controlName] = null;
      if (controlName === 'cv') ctrl?.setErrors({ required: true });
      ctrl?.markAsTouched();
      return;
    }

    if (allowed[controlName] && !allowed[controlName].includes(file.type)) {
      this.files[controlName] = null;
      ctrl?.setErrors({ invalidType: true });
      ctrl?.markAsTouched();
      return;
    }

    if (file.size > maxSize) {
      this.files[controlName] = null;
      ctrl?.setErrors({ fileTooLarge: true });
      ctrl?.markAsTouched();
      return;
    }

    // ✅ store file in component state (NOT into the input’s DOM value)
    this.files[controlName] = file;

    // ✅ mark control satisfied (boolean is enough for required)
    ctrl?.setValue(true);
    ctrl?.markAsDirty();
    ctrl?.updateValueAndValidity();
  }

  private logInvalidControls(): void {
    const controls = this.form.controls;
    const invalid: string[] = [];
    Object.keys(controls).forEach(k => {
      const c = controls[k];
      if (c.invalid) {
        invalid.push(`${k} -> ${JSON.stringify(c.errors)}`);
        c.markAsTouched();
      }
    });
    if (invalid.length) console.warn('INVALID CONTROLS:', invalid);
  }

  onSubmit(): void {
    console.log('onSubmit() called. form.valid =', this.form.valid);

    if (this.form.invalid) {
      this.logInvalidControls();
      return;
    }

    const { cv, photo, projects } = this.files;
    console.log('Files about to send:', { cv, photo, projects });

    this.applicationService.createApplication({
      formValue: this.form.value,
      cv,
      photo,
      projects
    }).subscribe({
      next: (res) => {
        console.log('Application submitted successfully', res);
        this.showModal = true;

        // optional: clear inputs & form
        // this.form.reset();
        // this.resetFileInputs();
      },
      error: (err) => {
        console.error('Error submitting application', err);
      }
    });
  }

  private resetFileInputs() {
    if (this.cvInput) this.cvInput.nativeElement.value = '';
    if (this.photoInput) this.photoInput.nativeElement.value = '';
    if (this.projectsInput) this.projectsInput.nativeElement.value = '';
    this.files = { cv: null, photo: null, projects: null };
    this.form.patchValue({ cv: null, photo: null, projects: null });
  }

  closeModal(): void {
    this.showModal = false;
  }

  goHome(): void {
    this.router.navigate([`/${this.language}/home`]);
  }
}
