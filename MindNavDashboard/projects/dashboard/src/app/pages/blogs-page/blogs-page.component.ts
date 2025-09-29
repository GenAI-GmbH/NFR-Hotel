import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { BlogListComponent } from "./components/blog-list/blog-list.component";
import { BlogFormComponent } from "./components/blog-form/blog-form.component";
import { HttpClientModule } from '@angular/common/http';
import { CreateBlogComponent } from './components/create-blog/create-blog.component';
import { BlogService } from '../../shared/services/blog/blog.service';

@Component({
  selector: 'app-blogs-page',
  imports: [BlogListComponent, CreateBlogComponent,HttpClientModule],
  templateUrl: './blogs-page.component.html',
  styleUrl: './blogs-page.component.css'
})
export class BlogsPageComponent {
  _BlogsService = inject(BlogService)
  @ViewChild(BlogFormComponent) blogForm!: BlogFormComponent;
  @ViewChild('createHost', { read: ElementRef }) createHost!: ElementRef<HTMLElement>;
  @ViewChild('createCmp') createCmp!: CreateBlogComponent;

  // scrollToForm() {
  //   // Reset the form
  //   this.blogForm.clearEdit();

  //   // Scroll to the form element
  //   const formEl = document.querySelector('app-create-blog');
  //   if (formEl) {
  //     formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  //   }
  // }

  scrollToForm() {
    // reset then scroll
    this.createCmp?.resetForm();
    this.createHost?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

}
