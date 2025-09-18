import { Component, HostListener, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-our-client',
  templateUrl: './our-client.component.html',
  styleUrls: ['./our-client.component.css'],
})
export class OurClientComponent implements OnInit {
  @Input() data!: any;
  @Input() fileName!: string;
  @Input() language!: string;

  groupedServices: any[] = [];
  autoplayMs = 0;

  ngOnInit(): void {
    this.updateGroupedServices();
  }

  private groupArray<T>(arr: T[], chunkSize: number): T[][] {
    const out: T[][] = [];
    for (let i = 0; i < arr.length; i += chunkSize) out.push(arr.slice(i, i + chunkSize));
    return out;
  }

  updateGroupedServices() {
    const list = this.data?.details?.services ?? this.data?.services ?? [];
    const w = window.innerWidth;

    // Bigger logos → fewer per slide
    // desktop ≥1200: 5, laptop/tablet: 4/3, small: 2
    let chunk = 7;
    if (w < 1200 && w >= 992) chunk = 4;
    else if (w < 992 && w >= 640) chunk = 3;
    else if (w < 640) chunk = 2;

    this.groupedServices = this.groupArray(list, chunk);

    // Auto-play only if more than one slide
    this.autoplayMs = this.groupedServices.length > 1 ? 3500 : 0;
  }

  openLink(link: string) {
    if (link) window.open(link, '_blank');
  }

  @HostListener('window:resize')
  onResize() {
    this.updateGroupedServices();
  }
}
