import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ApplicationsStatsComponent } from "./components/applications-stats/applications-stats.component";
import { ApplicationsFiltersComponent } from "./components/applications-filters/applications-filters.component";
import { ApplicationsTableComponent } from "./components/applications-table/applications-table.component";
import { FilterOptions } from './models/filter-options';
import { FormsModule } from '@angular/forms';
import { statKey } from './models/application-stat-key';
import { Router } from '@angular/router';
import { Enroller } from './models/enroller.model';
import { EnrollerService } from './services/job-application.service';

@Component({
  selector: 'app-job-applications-page',
  imports: [
    ApplicationsStatsComponent,
    ApplicationsFiltersComponent,
    ApplicationsTableComponent,
    FormsModule
  ],
  templateUrl: './job-applications-page.component.html',
  styleUrl: './job-applications-page.component.css'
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
      // stat filter (uses backend "reviewed" boolean)
      if (stat === 'reviewed' && !app.reviewed) return false;
      if (stat === 'unreviewed' && app.reviewed) return false;

      // industry filter
      if (filters.industry && (app.currentIndustry || '').toLowerCase() !== filters.industry.toLowerCase()) {
        return false;
      }

      // years of experience filter (FilterOptions is string like "3-5" or "10+")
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

      // english level filter (frontend may hold lowercase; backend enum is UPPERCASE)
      if (filters.englishLevel) {
        const el = (app.englishLevel || '').toString().toLowerCase();
        if (el !== filters.englishLevel.toLowerCase()) return false;
      }

      // simple search on fullName/email/phoneNumber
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
    this.loadApplications(); // default: all
  }

  private loadApplications() {
    const stat = this.currentStat();
    if (stat === 'reviewed') {
      this._EnrollerService.getReviewed().subscribe(list => this.applications.set(list));
    } else if (stat === 'unreviewed') {
      this._EnrollerService.getUnreviewed().subscribe(list => this.applications.set(list));
    } else {
      // "all" – if you have a pageable endpoint, use it; else combine both:
      // Option A: use pageable endpoint (uncomment if you implemented getPage)
      // this._EnrollerService.getPage({ page: 0, size: 50 }).subscribe(p => this.applications.set(p.content));

      // Option B: quick combo (two calls)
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
    this.loadApplications(); // reload from server based on stat
  }

  onActionClick(enroller: Enroller) {
    // navigate with router state
    this._Router.navigate(['applications', enroller.id], {
      state: { enroller }
    });
  }

}
