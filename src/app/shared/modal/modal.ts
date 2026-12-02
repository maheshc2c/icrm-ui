import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.html',
  styleUrl: './modal.css'
})
export class ModalComponent {
  @Input() show = false;
  @Input() title = '';
  @Input() subtitle = '';
  @Input() icon = 'fa-regular fa-address-card';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Output() closeDialog = new EventEmitter<void>();

  close() {
    this.closeDialog.emit();
  }
}
