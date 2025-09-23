import { Component, Input } from '@angular/core';
import { BlogStatus } from 'src/app/enum/blog-enum/blog';
import { Blog } from 'src/app/interface/blog-interface/blog';
import { BlogService } from 'src/app/shared/services/blog-service/blog.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-blogs',
  templateUrl: './blogs.component.html',
  styleUrls: ['./blogs.component.css']
})
export class BlogsComponent {
  @Input() data!: any;
  @Input() fileName!: string;
  @Input() language!: string;
  @Input() status: BlogStatus = BlogStatus.PUBLISHED;

  blogs: Blog[] = [];
  loading = false;
  error: string | null = null;
  expanded = false;

  constructor(private blogService: BlogService) {}
  


  ngOnInit(): void {
    console.log(this.data);
    this.fetchBlogs();
  }

  private fetchBlogs(): void {
    this.loading = true;
    this.error = null;
    this.blogService.getBlogsByStatus(this.status).subscribe({
      next: (res) => {
        this.blogs = res ?? [];
        this.loading = false;
        console.log(this.blogs);
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load blogs.';
        this.loading = false;
      }
    });
  }

  // Small helper: strip HTML & clamp length for preview
  excerpt(html: string, max = 140): string {
    const text = html?.replace(/<[^>]*>/g, '').trim() || '';
    return text.length > max ? text.slice(0, max - 1) + '…' : text;
  }


  getDetailsUrl(object: any): string {
    return `/${this.language}/details/${this.fileName}/${object.title
      .replaceAll(' ', '-')
      .toLowerCase()}`;
  }



  getImgUrl(blog: Blog): string {
    const src = blog?.coverImage || '';
    if (!src) return '';

    // Already absolute? leave it.
    if (/^https?:\/\//i.test(src)) return src;

    // Back-end probably returns a path like "/uploads/xyz.jpg" or "uploads/xyz.jpg"
    const apiRoot = environment.baseURL; // -> http://localhost:5010
    const normalized = src.startsWith('/') ? src.substring(1) : src;
    return `${apiRoot}/${normalized}`;
  }



}
