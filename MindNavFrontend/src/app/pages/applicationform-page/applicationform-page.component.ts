import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-applicationform-page',
  templateUrl: './applicationform-page.component.html',
  styleUrls: ['./applicationform-page.component.css']
})
export class ApplicationformPageComponent implements OnInit {
  data: any;
  language: string = 'en';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.language = this.route.snapshot.paramMap.get('lang') || 'en';
    this.data = this.route.snapshot.data['applicationData'];
  }
}
