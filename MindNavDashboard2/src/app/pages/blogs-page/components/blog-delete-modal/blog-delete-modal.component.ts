import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-blog-delete-modal',
  templateUrl: './blog-delete-modal.component.html',
  styleUrls: ['./blog-delete-modal.component.css']
})
export class BlogDeleteModalComponent {
  isOpen = false;
  @Output() confirm = new EventEmitter<void>();

  toggleModal(): void {
    this.isOpen = !this.isOpen;
  }

  onConfirm(): void {
    this.confirm.emit();
    this.toggleModal();
  }
}
