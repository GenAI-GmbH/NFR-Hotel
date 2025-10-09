import { Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { Carousel } from 'primeng/carousel'; // make sure primeng exports this in your version

@Component({
  selector: 'app-our-client',
  templateUrl: './our-client.component.html',
  styleUrls: ['./our-client.component.css'],
})
export class OurClientComponent implements OnInit {
  @Input() data!: any;
  @Input() fileName!: string;
  @Input() language!: string;

  logoList: Array<{ image: string; name?: string; link?: string }> = [];

  // 👇 loop buffer
  loopLogos: Array<{ image: string; name?: string; link?: string }> = [];
  baseLen = 0;

  // control current "page" (first visible item index when numScroll=1)
  page = 0;

  autoplayMs = 3000;

  // show many, move one
  numVisible = 7;
  responsiveOptions = [
    { breakpoint: '1400px', numVisible: 7, numScroll: 1 },
    { breakpoint: '1200px', numVisible: 6, numScroll: 1 },
    { breakpoint: '992px',  numVisible: 5, numScroll: 1 },
    { breakpoint: '640px',  numVisible: 4, numScroll: 1 },
    { breakpoint: '480px',  numVisible: 3, numScroll: 1 },
  ];

  @ViewChild('carousel') carousel?: Carousel;

  ngOnInit(): void {
    this.logoList = this.data?.details?.services ?? this.data?.services ?? [];
    this.baseLen = this.logoList.length;

    // build seamless loop
    if (this.baseLen > 0) {
      this.loopLogos = [...this.logoList, ...this.logoList, ...this.logoList];
      // start in the middle copy
      this.page = this.baseLen;
    } else {
      this.loopLogos = [];
      this.page = 0;
    }
    this.updateAutoplay();
  }

  @HostListener('window:resize')
  onResize() {
    this.updateAutoplay();
  }

  @HostListener('window:keydown', ['$event'])
  onKeydown(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') {
      (document.querySelector('.bs-control.prev') as HTMLButtonElement)?.click();
    } else if (e.key === 'ArrowRight') {
      (document.querySelector('.bs-control.next') as HTMLButtonElement)?.click();
    }
  }

  private updateAutoplay() {
    this.autoplayMs = (this.baseLen > 1) ? 3000 : 0;
  }


  pauseAutoplay() { this.autoplayMs = 0; }
  resumeAutoplay() { this.updateAutoplay(); }

  openLink(link?: string) {
    if (link) window.open(link, '_blank');
  }

  onPageChange(newPage: number) {
    this.page = newPage;

  if (this.baseLen === 0) return;

  const leftBound  = this.baseLen * 0.5;
  const rightBound = this.baseLen * 2.5;

  if (this.page < leftBound) {
    this.page += this.baseLen;   // jump forward by one block
    if (this.page >= this.numVisible){
      this.page = 0;
    }
  } else if (this.page > rightBound) {
    this.page -= this.baseLen;   // jump backward by one block
    if (this.page >= this.numVisible){
      this.page = 0;
    }
  }
}



}
