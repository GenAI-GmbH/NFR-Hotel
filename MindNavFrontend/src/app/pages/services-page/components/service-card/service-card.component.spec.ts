import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SrviceCardComponent } from './service-card.component';

describe('SrviceCardComponent', () => {
  let component: SrviceCardComponent;
  let fixture: ComponentFixture<SrviceCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SrviceCardComponent]
    });
    fixture = TestBed.createComponent(SrviceCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
