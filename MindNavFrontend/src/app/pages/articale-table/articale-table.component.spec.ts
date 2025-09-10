import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArticaleTableComponent } from './articale-table.component';

describe('ArticaleTableComponent', () => {
  let component: ArticaleTableComponent;
  let fixture: ComponentFixture<ArticaleTableComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ArticaleTableComponent]
    });
    fixture = TestBed.createComponent(ArticaleTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
