import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskInputTable } from './task-input-table';

describe('TaskInputTable', () => {
  let component: TaskInputTable;
  let fixture: ComponentFixture<TaskInputTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskInputTable]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TaskInputTable);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
