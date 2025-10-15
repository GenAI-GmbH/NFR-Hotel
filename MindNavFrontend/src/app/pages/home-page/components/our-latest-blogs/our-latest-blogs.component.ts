import { Component, Input } from '@angular/core';
import { BlogStatus } from 'src/app/enum/blog-enum/blog';
import { Blog } from 'src/app/interface/blog-interface/blog';
import { BlogService } from 'src/app/shared/services/blog-service/blog.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-our-latest-blogs',
  templateUrl: './our-latest-blogs.component.html',
  styleUrls: ['./our-latest-blogs.component.css']
})
export class OurLatestBlogsComponent {
  @Input() data!: any;
  @Input() fileName!: string;
  @Input() language!: string;
  @Input() status: BlogStatus = BlogStatus.PUBLISHED;

  blogs: Blog[] = [];
  loading = false;
  error: string | null = null;
  visibleCount = 3;
  expanded = false;

  seeMoreThreshold = 3;

  constructor(private blogService: BlogService) {}
  





  ngOnInit(): void {
    console.log(this.data);
    this.fetchBlogs();
  }

  private fetchBlogs(): void {
    this.loading = true;
    this.error = null;
    this.blogService.getBlogsByStatus(this.status, this.language).subscribe({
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

  extractTitle(title: string, part: number): string {
    const words = title.split(' ');
    if (part === 1) {
      return words.slice(0, words.length / 2).join(' ');
    } else if (part === 2) {
      return words.slice(words.length / 2).join(' ');
    }
    return title;
  }

  // ✅ دالة جديدة عشان زرار See All
  getSeeAllUrl(): string {
    if (this.data && this.data.ctaLink) {
      return `/${this.language}${this.data.ctaLink}`;
    }
    return '/';
  }

  getSeeAllText(): string {
    return this.data?.ctaText || 'See all';
  }

  getImgUrl(blog: Blog): string {
    const src = blog?.imageUrl || '';
    if (!src) return '';

    // Already absolute? leave it.
    if (/^https?:\/\//i.test(src)) return src;

    // Back-end probably returns a path like "/uploads/xyz.jpg" or "uploads/xyz.jpg"
    const apiRoot = environment.baseURL; // -> http://localhost:5010
    const normalized = src.startsWith('/') ? src.substring(1) : src;
    return `${apiRoot}/${normalized}`;
  }



  toggleMore(): void {
    this.expanded = !this.expanded;
    this.visibleCount = this.expanded ? this.blogs.length : this.seeMoreThreshold;
  }

  trackById = (_: number, b: Blog) => b.blogId;


}
