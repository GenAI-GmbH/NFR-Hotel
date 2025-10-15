import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { JobApplication } from '../../models/job-application';


import { Enroller } from '../../models/enroller.model';
import { EnrollerService } from '../../services/job-application.service';

@Component({
  selector: 'app-applications-table',
  templateUrl: './applications-table.component.html',
  styleUrls: ['./applications-table.component.css']
})
export class ApplicationsTableComponent {
  @Input() applications: Enroller[] = [];
  @Input() searchText = '';
  @Output() actionClick = new EventEmitter<Enroller>();

  constructor(private enrollerService: EnrollerService) {}

  headers = [
    { key: 'fullName', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'phoneNumber', label: 'Phone' },
    { key: 'currentJobTitle', label: 'Current Job Title' },
    { key: 'yearsOfExperience', label: 'Years of Experience' },
    { key: 'nationality', label: 'Nationality' },
    { key: 'submissionCode', label: 'Submission Code' },
    { key: 'actions', label: 'Action' },
  ];

  trackByHeader = (_: number, h: { key: string }) => h.key;
  trackByApplication = (_: number, a: Enroller) => a.id;

  onActionClick(id: number): void {
    this.enrollerService.markReviewed(id).subscribe({
      next: (updated) => this.actionClick.emit(updated),
      error: (err) => console.error('Failed to mark reviewed', err),
    });
  }
}
