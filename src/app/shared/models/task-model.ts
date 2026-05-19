export interface Task {
  /** Identifiant unique de la tâche (ex: "A", "B", "T1") */
  id: string;
 
  /** Durée en jours */
  duration: number;
 
  /** Liste des identifiants des tâches antérieures */
  predecessors: string[];
}
 
/**
 * Représente une tâche enrichie après calcul du chemin critique.
 * Utilisée par le Composant 2 (tableau des résultats).
 */
export interface TaskResult extends Task {
  /** Date de début au plus tôt */
  earliestStart: number;
 
  /** Date de fin au plus tôt */
  earliestFinish: number;
 
  /** Date de début au plus tard */
  latestStart: number;
 
  /** Date de fin au plus tard */
  latestFinish: number;
 
  /** Marge totale = latestStart - earliestStart */
  totalFloat: number;
 
  /** Marge libre */
  freeFloat: number;
 
  /** Vrai si la tâche est sur le chemin critique */
  isCritical: boolean;
}