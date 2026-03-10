import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { Task } from '../../models/task.model';
import { User } from '../../models/user.model';
import { TaskItemComponent } from '../task-item/task-item.component';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, TaskItemComponent, TaskFormComponent],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit, OnDestroy {
  taskService = inject(TaskService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  taskState$ = this.taskService.taskState$;
  filteredTasks$ = this.taskService.filteredTasks$;
  currentUser: User | null = null;
  allTasks: Task[] = [];

  showAddForm = false;
  editingTask: Task | null = null;
  showUserMenu = false;

  ngOnInit(): void {
    this.authService.currentUser$.pipe(takeUntil(this.destroy$)).subscribe(user => {
      this.currentUser = user;
    });
    this.taskService.tasks$.pipe(takeUntil(this.destroy$)).subscribe(tasks => {
      this.allTasks = tasks;
    });
    this.taskService.loadTasks().subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onAddTask(taskData: Partial<Task>): void {
    this.taskService.addTask(taskData).subscribe(() => {
      this.showAddForm = false;
    });
  }

  onEditTask(task: Task): void {
    this.editingTask = task;
    this.showAddForm = false;
  }

  onUpdateTask(taskData: Partial<Task>): void {
    if (this.editingTask?.id) {
      this.taskService.updateTask(this.editingTask.id, taskData).subscribe(() => {
        this.editingTask = null;
      });
    }
  }

  onToggleTask(task: Task): void {
    this.taskService.toggleTask(task).subscribe();
  }

  onDeleteTask(taskId: string): void {
    this.taskService.deleteTask(taskId).subscribe();
  }

  setFilter(filter: 'all' | 'active' | 'completed'): void {
    this.taskService.setFilter(filter);
  }

  cancelEdit(): void {
    this.editingTask = null;
    this.showAddForm = false;
  }

  onSignOut(): void {
    this.taskService.clearTasks();
    this.authService.signOut().subscribe(() => {
      this.router.navigate(['/auth/login']);
    });
  }

  get userInitial(): string {
    return this.currentUser?.displayName?.charAt(0).toUpperCase() ||
      this.currentUser?.email?.charAt(0).toUpperCase() || 'U';
  }

  get firstName(): string {
    return this.currentUser?.displayName?.split(' ')[0] || 'there';
  }

  get activeTasks(): number {
    return this.allTasks.filter(t => !t.completed).length;
  }

  get completedTasks(): number {
    return this.allTasks.filter(t => t.completed).length;
  }

  trackById(_: number, task: Task): string {
    return task.id || '';
  }
}
