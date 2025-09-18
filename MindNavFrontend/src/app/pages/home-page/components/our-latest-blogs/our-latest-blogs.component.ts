import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-our-latest-blogs',
  templateUrl: './our-latest-blogs.component.html',
  styleUrls: ['./our-latest-blogs.component.css']
})
export class OurLatestBlogsComponent {
  @Input() data!: any;
  @Input() fileName!: string;
  @Input() language!: string;

  ngOnInit(): void {
    console.log(this.data);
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
}
