import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskResult } from '../../shared/models/task-model';

interface GanttDay {
  day: number;
}

interface GanttBar {
  taskId: string;
  isCritical: boolean;
  isOnCriticalPath: boolean;
  leftPct: number;
  widthPct: number;
  duration: number;
  hasFloat: boolean;
  floatLeftPct: number;
  floatWidthPct: number;
  gridLines: number[];
}

@Component({
  selector: 'app-gantt-diagram',
  imports: [CommonModule],
  templateUrl: './gantt-diagram.html',
  styleUrl: './gantt-diagram.scss',
})
export class GanttDiagram implements OnChanges {
  @Input() tasks: TaskResult[] = [];

  days: GanttDay[] = [];
  ganttBars: GanttBar[] = [];
  projectEnd = 0;
  criticalPath: string[] = [];

  ngOnChanges(): void {
    this.renderGantt();
  }

  private renderGantt(): void {
    if (this.tasks.length === 0) {
      this.days = [];
      this.ganttBars = [];
      this.criticalPath = [];
      return;
    }

    // Calcul de la date de fin du projet
    this.projectEnd = Math.max(...this.tasks.map(t => t.latestFinish));

    // Génération des jours (commençant à 0)
    this.days = Array.from({ length: this.projectEnd + 1 }, (_, i) => ({ day: i }));

    // Trouver le chemin critique en remontant depuis la fin
    this.criticalPath = this._findCriticalPath();

    // Génération des barres Gantt
    this.ganttBars = this.tasks.map((task) => {
      const leftPct = (task.earliestStart / this.projectEnd) * 100;
      const widthPct = (task.duration / this.projectEnd) * 100;
      const floatLeftPct = (task.earliestFinish / this.projectEnd) * 100;
      const floatWidthPct = (task.freeFloat / this.projectEnd) * 100;

      return {
        taskId: task.id,
        isCritical: task.isCritical,
        isOnCriticalPath: this.criticalPath.includes(task.id),
        leftPct,
        widthPct,
        duration: task.duration,
        hasFloat: task.freeFloat > 0,
        floatLeftPct,
        floatWidthPct,
        gridLines: Array.from({ length: this.projectEnd }, (_, i) => i),
      };
    });
  }

  /**
   * Reconstruit le chemin critique en remontant depuis la fin du projet
   * en trouvant les tâches avec marge = 0 connectées en chaîne
   */
  private _findCriticalPath(): string[] {
    const criticalTasks = this.tasks.filter(t => t.totalFloat === 0);
    if (criticalTasks.length === 0) return [];

    const path: string[] = [];
    
    // Commencer par la tâche finale (celle avec latestFinish = projectEnd)
    let currentTask = criticalTasks.find(t => t.latestFinish === this.projectEnd);
    
    while (currentTask) {
      path.unshift(currentTask.id);
      
      // Trouver la tâche prédécesseur qui est sur le chemin critique
      if (currentTask.predecessors.length === 0) {
        break;
      }
      
      currentTask = criticalTasks.find(
        pred => currentTask!.predecessors.includes(pred.id) && 
                pred.latestFinish === currentTask!.latestStart
      );
    }

    return path;
  }

  getPctWidth(value: number): number {
    return (value / this.projectEnd) * 100;
  }
}

