import { Component, input, output, SimpleChanges } from '@angular/core';
import { JobApplication } from '../../models/job-application';
import { SearchPipe } from '../../../../shared/pipes/search.pipe';
import { RouterLink } from "../../../../../../../../node_modules/@angular/router/router_module.d-Bx9ArA6K";
import { Enroller } from '../../models/enroller.model';
import { EnrollerService } from '../../services/job-application.service';

@Component({
  selector: 'app-applications-table',
  imports: [SearchPipe],
  templateUrl: './applications-table.component.html',
  styleUrl: './applications-table.component.css'
})
export class ApplicationsTableComponent {
  applications = input<Enroller[]>([]);
  searchText = input<string>('');
  // actionClick = output<string>();
  actionClick = output<Enroller>();   // ✅ emit the updated enroller

  constructor(private enrollerService: EnrollerService) {}


  headers = [
    { key: 'fullName', label: 'Full Name' },
    { key: 'email', label: 'Email' },
    { key: 'phoneNumber', label: 'Phone' },       // <-- updated
    { key: 'currentJobTitle', label: 'Current Job Title' },
    { key: 'yearsOfExperience', label: 'Years of Experience' },
    { key: 'nationality', label: 'Nationality' },
    { key: 'submissionCode', label: 'Submission Code' },
    { key: 'actions', label: 'Action' }
  ]


  onActionClick(id: number): void {
    this.enrollerService.markReviewed(id).subscribe({
      next: (updated) => {
        this.actionClick.emit(updated);   // ✅ send updated enroller
      },
      error: (err) => {
        console.error('Failed to mark reviewed', err);
      }
    });
  }
}
