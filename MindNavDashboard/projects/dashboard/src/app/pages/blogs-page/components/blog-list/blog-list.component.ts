import { Component, computed, inject, Signal, signal, WritableSignal, OnInit, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SortByPipe } from '../../../../shared/pipes/sort-by.pipe';
import { SearchPipe } from '../../../../shared/pipes/search.pipe';
import { BlogDeleteModalComponent } from '../blog-delete-modal/blog-delete-modal.component';
import { environment } from '../../../../envoirments';
import { BlogService } from '../../../../shared/services/blog/blog.service';
import { Blog } from '../../../../models/blog';

@Component({
  selector: 'app-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrls: ['./blog-list.component.css'], // <-- fix typo
  standalone: true,
  imports: [SortByPipe, DatePipe, SearchPipe, CommonModule, FormsModule, BlogDeleteModalComponent]
})
// blog-list.component.ts
// blog-list.component.ts
export class BlogListComponent implements OnInit {
  private readonly _BlogsService = inject(BlogService);

  // ⬇️ read directly from the service's signal
  readonly blogs = this._BlogsService.blogs;   // <-- no () here

  searchText = signal('');
  sortField = signal<'title' | 'createdAt'>('createdAt');
  sortOrder = signal<'asc' | 'desc'>('asc');
  blogIdToDelete = signal<string | null>(null);

  @ViewChild('deleteModal') deleteModal!: BlogDeleteModalComponent;

  ngOnInit(): void {
    this._BlogsService.getAllBlogs();
  }

  openDeleteModal(id: string): void {
    this.blogIdToDelete.set(id);
    this.deleteModal.toggleModal();
  }

  deleteBlog(): void {
    const id = this.blogIdToDelete();
    if (id) this._BlogsService.deleteBlog(id);
  }

  editBlog(blog: Blog): void {
    this._BlogsService.blogToEdit.set(blog);
  }

  // ✅ keep field usage consistent — use blogId everywhere
  trackById(_: number, blog: Blog): string {
    return blog.blogId;
  }

  onSearchChange(value: string) { this.searchText.set(value); }
  onSortChange(value: string) {
    if (value === 'nameAsc')       { this.sortField.set('title');     this.sortOrder.set('asc'); }
    else if (value === 'nameDesc') { this.sortField.set('title');     this.sortOrder.set('desc'); }
    else if (value === 'dateAsc')  { this.sortField.set('createdAt'); this.sortOrder.set('asc'); }
    else if (value === 'dateDesc') { this.sortField.set('createdAt'); this.sortOrder.set('desc'); }
  }
}
