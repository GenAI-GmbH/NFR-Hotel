// blog-list.component.ts
import { Component, computed, inject, Signal, signal, WritableSignal, OnInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SortByPipe } from '../../../../shared/pipes/sort-by.pipe';
import { SearchPipe } from '../../../../shared/pipes/search.pipe';
import { BlogDeleteModalComponent } from '../blog-delete-modal/blog-delete-modal.component';
import { BlogService } from '../../../../shared/services/blog/blog.service';
import { Blog } from '../../../../models/blog';
import { Router } from '@angular/router';

type Lang = 'EN' | 'AR' | 'FR';
type RowStatus = 'PUBLISHED' | 'DRAFT' | 'MIXED';

type CombinedRow = {
  containerId: string | null;
  ids: Partial<Record<Lang, string>>;
  titles: Partial<Record<Lang, string>>;
  category: string | null;
  createdAt: Date | null;
  updatedDate: Date | null;
  blogStatus: RowStatus;
  searchKey: string;
};

@Component({
  selector: 'app-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.css'],
  standalone: true,
  imports: [SortByPipe, DatePipe, SearchPipe, CommonModule, FormsModule, BlogDeleteModalComponent]
})
export class BlogListComponent implements OnInit {
  private readonly _BlogsService = inject(BlogService);
  @ViewChild('deleteModal') deleteModal!: BlogDeleteModalComponent;
  @Output() edit = new EventEmitter<Blog>();
  @Output() editContainer = new EventEmitter<string>();


  // ⚠️ SWITCH to containers as the single source of truth
  private readonly containers = this._BlogsService.containers;

  // UI state
  searchText   = signal('');
  sortField    = signal<'title' | 'createdAt'>('createdAt');
  sortOrder    = signal<'asc' | 'desc'>('desc');

  // now we delete by container
  containerIdToDelete = signal<string | null>(null);

  statusFilter = signal<'ALL' | 'PUBLISHED' | 'DRAFT' | 'MIXED'>('ALL');

  private readonly LANGS: Lang[] = ['EN', 'AR', 'FR'];

  /** Build rows directly from containers + their translations */
  readonly combinedRows = computed<CombinedRow[]>(() => {
    const list = this.containers() ?? [];
    const rows: CombinedRow[] = [];

    for (const c of list as any[]) {
      const containerId = c.blogContainerId ?? c.containerId ?? null;
      const translations = (c.blogTranslations ?? []) as any[];

      // Map translations by language
      const byLang = new Map<Lang, any>();
      for (const t of translations) {
        const lang = (t.language || '').toUpperCase() as Lang;
        if (this.LANGS.includes(lang)) byLang.set(lang, t);
      }

      const titles: Partial<Record<Lang, string>> = {};
      const ids: Partial<Record<Lang, string>> = {};
      this.LANGS.forEach(l => {
        const t = byLang.get(l);
        titles[l] = (t?.title?.trim()?.length ? t.title : '---') as string;
        if (t?.blogId) ids[l] = t.blogId as string;
      });

      // prefer EN category, else AR, else FR, else null
      const category =
        byLang.get('EN')?.category ??
        byLang.get('AR')?.category ??
        byLang.get('FR')?.category ??
        null;

      // created = earliest; updated = latest across translations
      const createdCandidates = translations
        .map(t => t.createdAt ?? null)
        .filter(Boolean) as Date[];
      const updatedCandidates = translations
        .map(t => t.updatedDate ?? null)
        .filter(Boolean) as Date[];

      const createdAt =
        createdCandidates.length
          ? new Date(Math.min(...createdCandidates.map(d => d.getTime())))
          : null;

      const updatedDate =
        updatedCandidates.length
          ? new Date(Math.max(...updatedCandidates.map(d => d.getTime())))
          : null;

      // status aggregation
      const statuses = new Set<RowStatus>(
        translations
          .map(t => t.blogStatus)
          .filter(Boolean)
      );
      let blogStatus: RowStatus = 'DRAFT';
      if (statuses.size === 0) blogStatus = 'DRAFT';
      else if (statuses.size === 1) blogStatus = [...statuses][0] as RowStatus;
      else blogStatus = 'MIXED';

      const searchKey = this.LANGS.map(l => titles[l] ?? '').join(' ').trim();

      rows.push({
        containerId,
        ids,
        titles,
        category,
        createdAt,
        updatedDate,
        blogStatus,
        searchKey
      });
    }

    return rows;
  });

  /** Apply status filter at row level */
  readonly filteredRows = computed(() => {
    const wanted = this.statusFilter();
    if (wanted === 'ALL') return this.combinedRows();
    return this.combinedRows().filter(row =>
      wanted === 'MIXED' ? row.blogStatus === 'MIXED' : row.blogStatus === wanted
    );
  });

  constructor(private router: Router) {}

  ngOnInit(): void {
    // NEW: load containers
    this._BlogsService.getAllBlogContainers();
  }

  // ----- Actions -----
  openDeleteContainerModal(row: CombinedRow): void {
    if (!row.containerId) return;
    this.containerIdToDelete.set(row.containerId);
    this.deleteModal.toggleModal();
  }

  deleteContainer(): void {
    const id = this.containerIdToDelete();
    if (id) this._BlogsService.deleteBlogContainer(id);
  }

  editLang(lang: Lang, row: CombinedRow): void {
    const id = row.ids[lang];
    if (!id) return;
    this.router.navigate(['/blogs/edit', id]); // existing single-language editor
  }

  onSortChange(value: string) {
    if (value === 'nameAsc')       { this.sortField.set('title');     this.sortOrder.set('asc'); }
    else if (value === 'nameDesc') { this.sortField.set('title');     this.sortOrder.set('desc'); }
    else if (value === 'dateAsc')  { this.sortField.set('createdAt'); this.sortOrder.set('asc'); }
    else if (value === 'dateDesc') { this.sortField.set('createdAt'); this.sortOrder.set('desc'); }
  }

  onStatusChange(ev: Event) {
    const value = (ev.target as HTMLSelectElement)?.value as 'ALL'|'PUBLISHED'|'DRAFT'|'MIXED';
    this.statusFilter.set(value ?? 'ALL');
  }

  // helpers for template
  sortFieldValue() { return this.sortField(); }
  sortOrderValue() { return this.sortOrder(); }
  searchTextValue() { return this.searchText(); }

  emitEditContainer(row: CombinedRow): void {
    if (!row.containerId) return;
    this.editContainer.emit(row.containerId);
  }


}
