import { Component, Input, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-base-table',
  imports: [],
  templateUrl: './base-table.html',
  styleUrl: './base-table.scss',
  encapsulation: ViewEncapsulation.None
})
export class BaseTable {
  /**
   * Titre affiché au-dessus du tableau (optionnel).
   * Si non fourni, le composant parent gère son propre header.
   */
  @Input() title?: string;
 
  /**
   * Sous-titre / description courte (optionnel).
   */
  @Input() subtitle?: string;
 
  /**
   * Label du badge (ex: "Composant 1", "Résultats").
   */
  @Input() badge?: string;
}
