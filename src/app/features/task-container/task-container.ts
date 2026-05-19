import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskInputTable } from '../task-input-table/task-input-table';
import { TabResults } from '../tab-results/tab-results';
import { GanttDiagram } from '../gantt-diagram/gantt-diagram';
import { Task, TaskResult } from '../../shared/models/task-model';
import { CriticalPathService } from '../../shared/services/critical-path.service';

@Component({
  selector: 'app-task-container',
  imports: [CommonModule, TaskInputTable, TabResults, GanttDiagram],
  templateUrl: './task-container.html',
  styleUrl: './task-container.scss',
})
export class TaskContainer {
  readonly validatedTasks = signal<TaskResult[]>([]);
  readonly isValidated = signal(false);

  constructor(private criticalPathService: CriticalPathService) {}

  onTasksValidated(tasks: Task[]): void {
    try {
      const results = this.criticalPathService.calculateCriticalPath(tasks);
      this.validatedTasks.set(results);
      this.isValidated.set(true);
    } catch (error) {
      console.error('Erreur lors du calcul du chemin critique:', error);
      alert(`Erreur: ${(error as Error).message}`);
    }
  }

  onEditAgain(): void {
    this.isValidated.set(false);
    this.validatedTasks.set([]);
  }
}
