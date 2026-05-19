import { Component, signal, computed, output, Input } from '@angular/core';
import { Task } from '../../shared/models/task-model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseTable } from "../../shared/ui/base-table/base-table";

interface TaskRow {
  _uid: number;  // identifiant interne de la ligne (non exposé)
  id: string;    // identifiant de la tâche (ex: "T1")
  duration: number | null;  // durée de la tâche en jours
  predecessors: string; // liste des id des tâches prédécesseurs  
  successors?: string; // liste des id des tâches successeurs (calculé à la validation)
  errors : {id?: true; duration?: true;} // champs d'erreur pour validation;
}

let _uid = 0;


@Component({
  selector: 'app-task-input-table',
  imports: [CommonModule, FormsModule, BaseTable],
  templateUrl: './task-input-table.html',
  styleUrl: './task-input-table.scss',
})

export class TaskInputTable {

  /** Affiche le composant en mode readonly (après validation) */
  @Input() isReadonly = false;

  /** Émet le tableau de tâches validé vers le composant parent */
  readonly validated = output<Task[]>();
 
  // ── État interne ────────────────────────────────────────────────────────────
  readonly rows = signal<TaskRow[]>([]);
 
  readonly rowCount = computed(() => this.rows().length);

  // ── Données de démo par défaut ──────────────────────────────────────────────
  constructor() {
    const defaults: Omit<TaskRow, '_uid' | 'errors'>[] = [
      { id: 'A', duration: 3, predecessors: '' },
      { id: 'B', duration: 5, predecessors: 'A' },
      { id: 'C', duration: 2, predecessors: 'A' },
      { id: 'D', duration: 4, predecessors: 'B,C' },
    ];
    this.rows.set(defaults.map(d => this._makeRow(d)));
  }

    // ── Actions ─────────────────────────────────────────────────────────────────
  addRow(): void {
    this.rows.update(rows => [
      ...rows,
      this._makeRow({ id: '', duration: null, predecessors: '' }),
    ]);
  }
 
  removeRow(uid: number): void {
    this.rows.update(rows => rows.filter(r => r._uid !== uid));
  }
 
  clearError(row: TaskRow, field: 'id' | 'duration'): void {
    delete row.errors[field];
    // Déclencher la détection de changement sur le signal
    this.rows.update(rows => [...rows]);
  }
 
  validate(): void {
    let hasError = false;
    const updated = this.rows().map(row => {
      const errors: TaskRow['errors'] = {};
      if (!row.id.trim())                              { errors.id = true;       hasError = true; }
      if (row.duration === null || row.duration < 0)   { errors.duration = true; hasError = true; }
      return { ...row, errors };
    });
 
    if (hasError) {
      this.rows.set(updated);
      return;
    }
 
    const tasks: Task[] = updated.map(row => ({
      id: row.id.trim(),
      duration: row.duration as number,
      predecessors: row.predecessors
        ? row.predecessors.split(',').map(p => p.trim()).filter(Boolean)
        : [],
    }));

    const successorMap = new Map<string, string[]>();
    tasks.forEach(t => {
      t.predecessors.forEach(p => {
        if (!successorMap.has(p)) {
          successorMap.set(p, []);
        }
        successorMap.get(p)!.push(t.id);
      });
    });

    const rowsWithSuccessors = updated.map(row => ({
      ...row,
      successors: successorMap.get(row.id.trim())?.join(', ') || ''
    }));

    this.rows.set(rowsWithSuccessors);
 
    this.validated.emit(tasks);
  }
 
  // ── Helpers privés ──────────────────────────────────────────────────────────
  private _makeRow(data: Omit<TaskRow, '_uid' | 'errors'>): TaskRow {
    return { ...data, _uid: ++_uid, errors: {} };
  }
 
  trackByUid(_: number, row: TaskRow): number {
    return row._uid;
  }

}
