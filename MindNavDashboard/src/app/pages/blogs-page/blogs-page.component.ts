import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { BlogListComponent } from "./components/blog-list/blog-list.component";
import { CreateBlogComponent } from './components/create-blog/create-blog.component';
import { EditContainerComponent } from './components/edit-container/edit-container.component'; // 👈 add
import { BlogService } from '../../shared/services/blog/blog.service';
import { Blog } from '../../models/blog';
import { CommonModule } from '@angular/common';

type Mode = 'create' | 'editSingle' | 'editContainer';

@Component({
  selector: 'app-blogs-page',
  imports: [BlogListComponent, CreateBlogComponent, EditContainerComponent, HttpClientModule, CommonModule],
  templateUrl: './blogs-page.component.html',
  styleUrls: ['./blogs-page.component.css']
})
export class BlogsPageComponent {
  private _BlogsService = inject(BlogService);

  @ViewChild('createHost', { read: ElementRef }) createHost!: ElementRef<HTMLElement>;
  @ViewChild('createCmp') createCmp!: CreateBlogComponent;
  @ViewChild('editContainerCmp') editContainerCmp!: EditContainerComponent;

  mode: Mode = 'create';
  editingContainerId: string | null = null;

  // came from (edit) — single-blog edit
  onEdit(blog: Blog) {
    this.mode = 'editSingle';
    this.createCmp?.startEdit(blog);
    this.scrollToAnchor();
  }

  // came from (editContainer) — multi-lang edit
  onEditContainer(containerId: string) {
    console.log('[BlogsPage] onEditContainer', containerId); // TEMP debug
    this.mode = 'editContainer';
    this.editingContainerId = containerId;
    this.scrollToAnchor();
  }

  onEditContainerSaved() {
    // after saving container, go back to list/create (or keep edit, your choice)
    this.switchToCreate();
  }

  switchToCreate() {
    this.mode = 'create';
    this.editingContainerId = null;
    this.createCmp?.resetForm();
    this.scrollToAnchor();
  }



  scrollToForm() { this.switchToCreate(); }  // reuses your button

  private scrollToAnchor() {
    setTimeout(() => {
      this.createHost?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}
