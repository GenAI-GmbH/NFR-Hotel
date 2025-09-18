import { Component, computed, inject, Signal, signal, WritableSignal, OnInit, ViewChild } from '@angular/core';
import { Blog } from '../../models/blog';
import { BlogsService } from '../../services/blogs.service';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SortByPipe } from '../../../../shared/pipes/sort-by.pipe';
import { SearchPipe } from '../../../../shared/pipes/search.pipe';
import { BlogDeleteModalComponent } from "../blog-delete-modal/blog-delete-modal.component";
import { environment } from '../../../../envoirments';

@Component({
  selector: 'app-blog-list',
  templateUrl: './blog-list.component.html',
  styleUrl: './blog-list.component.css',
  standalone: true,
  imports: [SortByPipe, DatePipe, SearchPipe, CommonModule, FormsModule, BlogDeleteModalComponent]
})
export class BlogListComponent implements OnInit {
  private readonly _BlogsService = inject(BlogsService);

  // Signals
  blogs: Signal<Blog[]> = computed(() => this._BlogsService.blogs());
  searchText: WritableSignal<string> = signal('');
  sortField: WritableSignal<'title' | 'date'> = signal('date');
  sortOrder: WritableSignal<'asc' | 'desc'> = signal('asc');
  blogIdToDelete = signal<number | null>(null);

  @ViewChild('deleteModal') deleteModal!: BlogDeleteModalComponent;

  ngOnInit(): void {
    // Fetch blogs from backend
    this._BlogsService.fetchAllBlogs();
  }

  // Delete modal
  openDeleteModal(id: number): void {
    this.blogIdToDelete.set(id);
    this.deleteModal.toggleModal();
  }

  deleteBlog(): void {
    const id = this.blogIdToDelete();
    if (id !== null) {
      this._BlogsService.deleteBlog(id);
    }
  }

  // Edit blog
  editBlog(blog: Blog): void {
    this._BlogsService.blogToEdit.set(blog);
  }

  trackById(index: number, blog: Blog): number {
    return blog.id;
  }


  // Search & sort
  onSearchChange(value: string) { this.searchText.set(value); }
  onSortChange(value: string) {
    if (value === 'nameAsc') { this.sortField.set('title'); this.sortOrder.set('asc'); }
    else if (value === 'nameDesc') { this.sortField.set('title'); this.sortOrder.set('desc'); }
    else if (value === 'dateAsc') { this.sortField.set('date'); this.sortOrder.set('asc'); }
    else if (value === 'dateDesc') { this.sortField.set('date'); this.sortOrder.set('desc'); }
  }


  
  getImageUrl(path: string) {
    return environment.apiUrl + path;
  }
}
