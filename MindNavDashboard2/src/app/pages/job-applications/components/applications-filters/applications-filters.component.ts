import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FilterOptions } from '../../models/filter-options';

@Component({
  selector: 'app-applications-filters',
  templateUrl: './applications-filters.component.html',
  styleUrls: ['./applications-filters.component.css']
})
export class ApplicationsFiltersComponent {
  @Input() currentFilters: FilterOptions = {
    industry: '',
    yearsOfExperience: '',
    englishLevel: ''
  };

  @Output() filtersChange = new EventEmitter<FilterOptions>();

  onFilterChange(): void {
    this.filtersChange.emit({ ...this.currentFilters });
  }

}
