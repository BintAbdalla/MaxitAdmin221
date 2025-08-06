import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-icon-wrapper',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ng-container *ngIf="icon">
      <ng-container *ngComponentOutlet="icon"></ng-container>
    </ng-container>
  `,
})
export class IconWrapperComponent {
  @Input() icon: any; // Assurez-vous que c'est bien un type de composant
}
