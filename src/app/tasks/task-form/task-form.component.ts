import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent implements OnInit {
  @Input() task: Task | null = null;
  @Input() isEditing = false;
  @Output() taskSubmit = new EventEmitter<Partial<Task>>();
  @Output() cancel = new EventEmitter<void>();

  private fb = inject(FormBuilder);

  taskForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(100)]],
    description: ['', Validators.maxLength(500)],
    priority: ['medium'],
    dueDate: ['']
  });

  ngOnInit(): void {
    if (this.task) {
      this.taskForm.patchValue({
        title: this.task.title,
        description: this.task.description || '',
        priority: this.task.priority,
        dueDate: this.task.dueDate || ''
      });
    }
  }

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }
    const { title, description, priority, dueDate } = this.taskForm.value;
    this.taskSubmit.emit({ title, description, priority, dueDate: dueDate || undefined });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  get titleControl() { return this.taskForm.get('title'); }
  get charCount(): number { return this.taskForm.get('title')?.value?.length || 0; }
}
