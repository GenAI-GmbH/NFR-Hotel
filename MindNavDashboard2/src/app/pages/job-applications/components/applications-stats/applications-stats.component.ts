import { Component, computed, EventEmitter, Input, Output, signal } from '@angular/core';
import { Enroller } from '../../models/enroller.model';   // <-- replace JobApplication later
import { ApplicationStatOptions } from '../../models/application-stat-options';
import { statKey } from '../../models/application-stat-key';

@Component({
  selector: 'app-applications-stats',
  templateUrl: './applications-stats.component.html',
  styleUrls: ['./applications-stats.component.css']
})
export class ApplicationsStatsComponent {
  @Input({ required: true }) applications!: Enroller[];
  @Output() statChange = new EventEmitter<statKey>();
  private activeTab = signal<statKey>('all');

  onStatChange(): void {
    this.statChange.emit(this.activeTab());
  }

  stats = computed<ApplicationStatOptions[]>(() => {
    const activeTabValue = this.activeTab();
    return [
      {
        key: 'all',
        label: 'All Applications',
        active: activeTabValue === 'all'
      },
      {
        key: 'reviewed',
        label: 'Reviewed',
        active: activeTabValue === 'reviewed'
      },
      {
        key: 'unreviewed',
        label: 'Unreviewed',
        active: activeTabValue === 'unreviewed'
      }
    ];
  });

  getButtonClass(isActive: boolean): string {
    return `inline-flex items-center font-bold cursor-pointer border-b-2 border-transparent px-4 py-2 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? '!border-[#242424] text-[#242424]'
        : 'text-[#999999] hover:text-[#242424]'
    }`;
  }

  onStatClick(key: statKey): void {
    this.activeTab.set(key);
    this.onStatChange();
  }

  trackByKey(index: number, item: ApplicationStatOptions) {
    return item.key;
  }

}
