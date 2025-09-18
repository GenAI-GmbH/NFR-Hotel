import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { BlogListComponent } from "./components/blog-list/blog-list.component";
import { BlogFormComponent } from "./components/blog-form/blog-form.component";
import { Blog } from './models/blog';
import { BlogsService } from './services/blogs.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-blogs-page',
  imports: [BlogListComponent, BlogFormComponent, HttpClientModule],
  templateUrl: './blogs-page.component.html',
  styleUrl: './blogs-page.component.css'
})
export class BlogsPageComponent {
  _BlogsService = inject(BlogsService)
  @ViewChild(BlogFormComponent) blogForm!: BlogFormComponent;

  scrollToForm() {
    // Reset the form
    this.blogForm.clearEdit();

    // Scroll to the form element
    const formEl = document.querySelector('app-blog-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

}
