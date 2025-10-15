import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FilterOptions } from './models/filter-options';
import { statKey } from './models/application-stat-key';
import { Enroller } from './models/enroller.model';
import { EnrollerService } from './services/job-application.service';

@Component({
  selector: 'app-job-applications-page',
  templateUrl: './job-applications-page.component.html',
  styleUrls: ['./job-applications-page.component.css']
})
export class JobApplicationsPageComponent implements OnInit {
  private readonly _Router = inject(Router);
  private readonly _EnrollerService = inject(EnrollerService);

  applications = signal<Enroller[]>([]);
  searchText = signal<string>('');

  currentFilters = signal<FilterOptions>({
    industry: '',
    yearsOfExperience: '',
    englishLevel: ''
  });

  currentStat = signal<statKey>('all'); // 'all' | 'reviewed' | 'unreviewed'

  filteredApplications = computed<Enroller[]>(() => {
    const apps = this.applications();
    const filters = this.currentFilters();
    const stat = this.currentStat();
    const search = this.searchText().trim().toLowerCase();

    return apps.filter(app => {
      // stat filter
      if (stat === 'reviewed' && !app.reviewed) return false;
      if (stat === 'unreviewed' && app.reviewed) return false;

      // industry filter
      if (filters.industry && (app.currentIndustry || '').toLowerCase() !== filters.industry.toLowerCase()) {
        return false;
      }

      // years of experience filter
      if (filters.yearsOfExperience) {
        const y = app.yearsOfExperience ?? 0;
        const v = filters.yearsOfExperience;
        if (v.includes('-')) {
          const [min, max] = v.split('-').map(n => parseInt(n, 10));
          if (isFinite(min) && isFinite(max)) {
            if (y < min || y > max) return false;
          }
        } else if (v.endsWith('+')) {
          const min = parseInt(v, 10);
          if (isFinite(min) && y < min) return false;
        }
      }

      // english level filter
      if (filters.englishLevel) {
        const el = (app.englishLevel || '').toString().toLowerCase();
        if (el !== filters.englishLevel.toLowerCase()) return false;
      }

      // search filter across a few fields
      if (search) {
        const hay = [
          app.fullName,
          app.email,
          app.phoneNumber,
          app.currentJobTitle
        ].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(search)) return false;
      }

      return true;
    });
  });

  ngOnInit() {
    this.loadApplications();
  }

  private loadApplications() {
    const stat = this.currentStat();
    if (stat === 'reviewed') {
      this._EnrollerService.getReviewed().subscribe(list => this.applications.set(list));
    } else if (stat === 'unreviewed') {
      this._EnrollerService.getUnreviewed().subscribe(list => this.applications.set(list));
    } else {
      // "all" — quick combo of both endpoints
      // If you have a pageable "all" endpoint, prefer that instead.
      Promise.all([
        this._EnrollerService.getReviewed().toPromise(),
        this._EnrollerService.getUnreviewed().toPromise()
      ]).then(([rev = [], unrev = []]) => this.applications.set([...(rev), ...(unrev)]));
    }
  }

  onFiltersChange(filters: FilterOptions) {
    this.currentFilters.set(filters);
  }

  onStatChange(stat: statKey): void {
    this.currentStat.set(stat);
    this.loadApplications();
  }

  onActionClick(enroller: Enroller) {
    this._Router.navigate(['applications', enroller.id], {
      state: { enroller }
    });
  }
}
