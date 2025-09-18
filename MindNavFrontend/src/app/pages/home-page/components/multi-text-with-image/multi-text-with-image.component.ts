import { Component, Input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-multi-text-with-image',
  templateUrl: './multi-text-with-image.component.html',
  styleUrls: ['./multi-text-with-image.component.css'],
})
export class MultiTextWithImageComponent {
  @Input() data!: any;
  @Input() fileName!: string;
  @Input() language!: string;

  expandedState: boolean[] = []; // false by default on mobile

  constructor(private sanitizer: DomSanitizer) {}

  getDetailsUrl(object: any): string {
    const title = (object?.title || object?.titleTr || '')
      .toString()
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase();
    return `/${this.language}/details/${this.fileName}/${title}`;
  }

  isExpanded(i: number): boolean {
    return !!this.expandedState[i];
  }
  toggle(i: number): void {
    this.expandedState[i] = !this.expandedState[i];
  }
}
