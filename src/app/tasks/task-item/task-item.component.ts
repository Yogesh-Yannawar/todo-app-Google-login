import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task-item.component.html',
  styleUrls: ['./task-item.component.scss']
})
export class TaskItemComponent {
  @Input() task!: Task;
  @Output() toggle = new EventEmitter<Task>();
  @Output() edit = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<string>();

  confirmDelete = false;

  onToggle(): void {
    this.toggle.emit(this.task);
  }

  onEdit(): void {
    this.edit.emit(this.task);
  }

  onDelete(): void {
    if (this.confirmDelete) {
      this.delete.emit(this.task.id);
    } else {
      this.confirmDelete = true;
      setTimeout(() => this.confirmDelete = false, 3000);
    }
  }

  get priorityClass(): string {
    return `priority-${this.task.priority}`;
  }

  get priorityLabel(): string {
    return this.task.priority.charAt(0).toUpperCase() + this.task.priority.slice(1);
  }

  get formattedDate(): string {
    if (!this.task.dueDate) return '';
    const date = new Date(this.task.dueDate);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  get isOverdue(): boolean {
    if (!this.task.dueDate || this.task.completed) return false;
    return new Date(this.task.dueDate) < new Date();
  }
}
