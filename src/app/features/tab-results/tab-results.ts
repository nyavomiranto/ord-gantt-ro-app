import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskResult } from '../../shared/models/task-model';
import { BaseTable } from '../../shared/ui/base-table/base-table';

@Component({
  selector: 'app-tab-results',
  imports: [CommonModule, BaseTable],
  templateUrl: './tab-results.html',
  styleUrl: './tab-results.scss',
})
export class TabResults {
  @Input() tasks: TaskResult[] = [];

  /**
   * Retourne le nombre de tâches critiques
   */
  get criticalCount(): number {
    return this.tasks.filter(t => t.isCritical).length;
  }

  /**
   * Retourne la durée totale du projet
   */
  get projectDuration(): number {
    if (this.tasks.length === 0) return 0;
    return Math.max(...this.tasks.map(t => t.earliestFinish));
  }
}
