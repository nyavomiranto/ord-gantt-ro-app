import { Injectable } from '@angular/core';
import { Task, TaskResult } from '../models/task-model';

@Injectable({ providedIn: 'root' })
export class CriticalPathService {

  calculateCriticalPath(tasks: Task[]): TaskResult[] {
    if (tasks.length === 0) return [];

    const taskMap = new Map(tasks.map(t => [t.id, t]));
    this._validateNoCycles(tasks, taskMap);

    // Initialiser
    const results = new Map<string, TaskResult>();
    tasks.forEach(task => {
      results.set(task.id, {
        ...task,
        earliestStart:  0,
        earliestFinish: 0,
        latestStart:    Infinity,
        latestFinish:   Infinity,
        totalFloat:     0,
        freeFloat:      0,
        isCritical:     false,
      });
    });

    // ── Forward pass (ordre topologique) ──────────────────────────────────
    const topoOrder = this._topologicalSort(tasks, taskMap);

    for (const taskId of topoOrder) {
      const task = results.get(taskId)!;
      const maxPredFinish = task.predecessors.length === 0
        ? 0
        : Math.max(...task.predecessors.map(p => results.get(p)!.earliestFinish));
      task.earliestStart  = maxPredFinish;
      task.earliestFinish = task.earliestStart + task.duration;
    }

    const projectEnd = Math.max(...Array.from(results.values()).map(t => t.earliestFinish));

    // ── Backward pass (ordre topologique inverse) ──────────────────────────
    // Construire la liste des successeurs
    const successorMap = new Map<string, string[]>();
    tasks.forEach(t => successorMap.set(t.id, []));
    tasks.forEach(t => {
      t.predecessors.forEach(p => successorMap.get(p)!.push(t.id));
    });

    // Initialiser latestFinish : tâches sans successeurs = projectEnd
    for (const task of results.values()) {
      const succs = successorMap.get(task.id) ?? [];
      task.latestFinish = succs.length === 0 ? projectEnd : Infinity;
    }

    // Parcourir en ordre inverse
    for (const taskId of [...topoOrder].reverse()) {
      const task = results.get(taskId)!;
      const succs = successorMap.get(taskId) ?? [];
      if (succs.length > 0) {
        task.latestFinish = Math.min(...succs.map(s => results.get(s)!.latestStart));
      }
      task.latestStart = task.latestFinish - task.duration;
    }

    // ── Marges + critique ────────────────────────────────────────────────
    results.forEach(task => {
      task.totalFloat = task.latestStart - task.earliestStart;
      task.freeFloat  = this._calcFreeFloat(task, results, successorMap, projectEnd);
      task.isCritical = task.totalFloat === 0;
    });

    return Array.from(results.values());
  }

  // ── Tri topologique (Kahn) ────────────────────────────────────────────
  private _topologicalSort(tasks: Task[], taskMap: Map<string, Task>): string[] {
    const inDegree = new Map<string, number>();
    const successorMap = new Map<string, string[]>();
    tasks.forEach(t => { inDegree.set(t.id, 0); successorMap.set(t.id, []); });
    tasks.forEach(t => {
      t.predecessors.forEach(p => {
        inDegree.set(t.id, (inDegree.get(t.id) ?? 0) + 1);
        successorMap.get(p)!.push(t.id);
      });
    });

    const queue = tasks.filter(t => inDegree.get(t.id) === 0).map(t => t.id);
    const order: string[] = [];

    while (queue.length > 0) {
      const id = queue.shift()!;
      order.push(id);
      for (const s of successorMap.get(id) ?? []) {
        inDegree.set(s, inDegree.get(s)! - 1);
        if (inDegree.get(s) === 0) queue.push(s);
      }
    }
    return order;
  }

  private _calcFreeFloat(
    task: TaskResult,
    results: Map<string, TaskResult>,
    successorMap: Map<string, string[]>,
    projectEnd: number
  ): number {
    const succs = successorMap.get(task.id) ?? [];
    // Tâche terminale : ML = fin_projet − EF  (pas 0)
    if (succs.length === 0) return Math.max(0, projectEnd - task.earliestFinish);
    const minSuccStart = Math.min(...succs.map(s => results.get(s)!.earliestStart));
    return Math.max(0, minSuccStart - task.earliestFinish);
  }

  private _validateNoCycles(tasks: Task[], taskMap: Map<string, Task>): void {
    const visited = new Set<string>();
    const stack   = new Set<string>();

    const dfs = (id: string): boolean => {
      visited.add(id); stack.add(id);
      for (const p of taskMap.get(id)?.predecessors ?? []) {
        if (!visited.has(p)) { if (dfs(p)) return true; }
        else if (stack.has(p)) return true;
      }
      stack.delete(id);
      return false;
    };

    for (const t of tasks) {
      if (!visited.has(t.id) && dfs(t.id)) {
        throw new Error('Cycle détecté dans le graphe de dépendances');
      }
    }
  }
}
