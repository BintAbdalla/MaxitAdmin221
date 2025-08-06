import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnnullationComponent } from './annullation.component';

describe('AnnullationComponent', () => {
  let component: AnnullationComponent;
  let fixture: ComponentFixture<AnnullationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnnullationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnnullationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
