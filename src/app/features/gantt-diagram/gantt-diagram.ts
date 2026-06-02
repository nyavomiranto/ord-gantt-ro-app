import { Component, Input, OnChanges, AfterViewChecked, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskResult } from '../../shared/models/task-model';

interface GanttDay { day: number; }

interface GanttBar {
  taskId: string;
  isOnCriticalPath: boolean;
  isCritical: boolean;
  // Date au plus tôt (barre du bas)
  earlyLeftPct: number;
  earlyWidthPct: number;
  // Date au plus tard (barre du haut)
  lateLeftPct: number;
  lateWidthPct: number;
  duration: number;
  gridLines: number[];
}

@Component({
  selector: 'app-gantt-diagram',
  imports: [CommonModule],
  templateUrl: './gantt-diagram.html',
  styleUrl: './gantt-diagram.scss',
})
export class GanttDiagram implements OnChanges, AfterViewChecked {
  @Input() tasks: TaskResult[] = [];
  @ViewChild('ganttWrap') ganttWrapRef!: ElementRef<HTMLDivElement>;

  days: GanttDay[] = [];
  ganttBars: GanttBar[] = [];
  projectEnd = 0;
  criticalPath: string[] = [];

  // SVG arrows
  arrowPaths: string[] = [];
  svgWidth = 0;
  svgHeight = 0;

  private _needsArrowCompute = false;
  private readonly LABEL_COL_WIDTH = 90;
  private readonly ROW_HEIGHT = 56;
  private readonly HEADER_HEIGHT = 36;

  ngOnChanges(): void {
    this.renderGantt();
    this._needsArrowCompute = true;
  }

  ngAfterViewChecked(): void {
    if (this._needsArrowCompute) {
      this._needsArrowCompute = false;
      setTimeout(() => this._computeArrows(), 0);
    }
  }

  private renderGantt(): void {
    if (this.tasks.length === 0) {
      this.days = [];
      this.ganttBars = [];
      this.criticalPath = [];
      this.arrowPaths = [];
      return;
    }

    this.projectEnd = Math.max(...this.tasks.map(t => t.latestFinish));
    this.days = Array.from({ length: this.projectEnd + 1 }, (_, i) => ({ day: i }));
    this.criticalPath = this._findCriticalPath();

    this.ganttBars = this.tasks.map(task => ({
      taskId: task.id,
      isCritical: task.isCritical,
      isOnCriticalPath: this.criticalPath.includes(task.id),
      earlyLeftPct:  (task.earliestStart / this.projectEnd) * 100,
      earlyWidthPct: (task.duration      / this.projectEnd) * 100,
      lateLeftPct:   (task.latestStart   / this.projectEnd) * 100,
      lateWidthPct:  (task.duration      / this.projectEnd) * 100,
      duration: task.duration,
      gridLines: Array.from({ length: this.projectEnd }, (_, i) => i),
    }));
  }

  private _findCriticalPath(): string[] {
    const criticalTasks = this.tasks.filter(t => t.totalFloat === 0);
    if (criticalTasks.length === 0) return [];

    const path: string[] = [];
    let currentTask = criticalTasks.find(t => t.latestFinish === this.projectEnd);

    while (currentTask) {
      path.unshift(currentTask.id);
      if (currentTask.predecessors.length === 0) break;
      currentTask = criticalTasks.find(
        pred => currentTask!.predecessors.includes(pred.id) &&
                pred.latestFinish === currentTask!.latestStart
      );
    }
    return path;
  }

  private _computeArrows(): void {
    if (!this.ganttWrapRef?.nativeElement || this.criticalPath.length < 2) {
      this.arrowPaths = [];
      return;
    }

    const container = this.ganttWrapRef.nativeElement;
    const timelineWidth = container.clientWidth - this.LABEL_COL_WIDTH;

    this.svgWidth  = container.clientWidth;
    this.svgHeight = this.HEADER_HEIGHT + this.ganttBars.length * this.ROW_HEIGHT;

    // Centre vertical de la barre "au plus tôt" (barre basse) :
    // bottom: 4px + height 18px → centre = ROW_HEIGHT - 4 - 9 = 43px depuis le haut de la track
    const earlyBarCenterY = this.ROW_HEIGHT - 4 - 9;

    const paths: string[] = [];
    for (let i = 0; i < this.criticalPath.length - 1; i++) {
      const fromId  = this.criticalPath[i];
      const toId    = this.criticalPath[i + 1];
      const fromIdx = this.ganttBars.findIndex(b => b.taskId === fromId);
      const toIdx   = this.ganttBars.findIndex(b => b.taskId === toId);
      if (fromIdx === -1 || toIdx === -1) continue;

      const from = this.ganttBars[fromIdx];
      const to   = this.ganttBars[toIdx];

      const fromX = this.LABEL_COL_WIDTH + (from.earlyLeftPct + from.earlyWidthPct) / 100 * timelineWidth;
      const toX   = this.LABEL_COL_WIDTH + to.earlyLeftPct / 100 * timelineWidth;
      const fromY = this.HEADER_HEIGHT + fromIdx * this.ROW_HEIGHT + earlyBarCenterY;
      const toY   = this.HEADER_HEIGHT + toIdx   * this.ROW_HEIGHT + earlyBarCenterY;

      // Flèche orthogonale en L :
      // 1) sortir à droite de la barre source
      // 2) descendre verticalement jusqu'à la rangée cible
      // 3) aller horizontalement vers le début de la barre cible
      const startX = fromX + 4;
      const endX   = toX   - 4;
      paths.push(
        `M ${startX} ${fromY}` +
        ` L ${startX} ${toY}` +
        ` L ${endX} ${toY}`
      );
    }
    this.arrowPaths = paths;
  }

  getPctWidth(value: number): number {
    return (value / this.projectEnd) * 100;
  }
}
