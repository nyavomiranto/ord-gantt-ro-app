import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GanttDiagram } from './gantt-diagram';

describe('GanttDiagram', () => {
  let component: GanttDiagram;
  let fixture: ComponentFixture<GanttDiagram>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GanttDiagram]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GanttDiagram);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
