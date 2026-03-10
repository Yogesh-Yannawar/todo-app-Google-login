import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, from, throwError, of } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { Auth } from '@angular/fire/auth';
import { Task, TaskState } from '../models/task.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http = inject(HttpClient);
  private auth = inject(Auth);

  private dbUrl = environment.firebase.databaseURL;

  private taskStateSubject = new BehaviorSubject<TaskState>({
    tasks: [],
    loading: false,
    error: null,
    filter: 'all'
  });

  taskState$ = this.taskStateSubject.asObservable();
  tasks$ = this.taskState$.pipe(map(s => s.tasks));
  filteredTasks$ = this.taskState$.pipe(
    map(state => {
      switch (state.filter) {
        case 'active': return state.tasks.filter(t => !t.completed);
        case 'completed': return state.tasks.filter(t => t.completed);
        default: return state.tasks;
      }
    })
  );

  private async getAuthToken(): Promise<string> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Not authenticated');
    return user.getIdToken();
  }

  private getUserId(): string {
    const user = this.auth.currentUser;
    if (!user) throw new Error('Not authenticated');
    return user.uid;
  }

  private getTasksUrl(userId: string, token: string): string {
    return `${this.dbUrl}/tasks/${userId}.json?auth=${token}`;
  }

  private getTaskUrl(userId: string, taskId: string, token: string): string {
    return `${this.dbUrl}/tasks/${userId}/${taskId}.json?auth=${token}`;
  }

  loadTasks(): Observable<Task[]> {
    this.setLoading(true);
    return from(this.getAuthToken()).pipe(
      switchMap(token => {
        const userId = this.getUserId();
        return this.http.get<{ [key: string]: Task } | null>(
          this.getTasksUrl(userId, token)
        );
      }),
      map(data => {
        // null means empty database - perfectly normal for new users
        if (!data) return [];
        return Object.entries(data).map(([id, task]) => ({ ...task, id }));
      }),
      tap(tasks => {
        this.taskStateSubject.next({
          ...this.taskStateSubject.value,
          tasks: tasks.sort((a, b) => b.createdAt - a.createdAt),
          loading: false,
          error: null
        });
      }),
      catchError(err => {
        // 404 from Firebase just means no data exists yet - treat as empty
        if (err.status === 404) {
          this.taskStateSubject.next({
            ...this.taskStateSubject.value,
            tasks: [],
            loading: false,
            error: null
          });
          return of([]);
        }
        this.setError(err.message);
        return throwError(() => err);
      })
    );
  }

  addTask(taskData: Partial<Task>): Observable<Task> {
    const userId = this.getUserId();
    const newTask: Task = {
      title: taskData.title || '',
      description: taskData.description || '',
      completed: false,
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      userId
    };

    return from(this.getAuthToken()).pipe(
      switchMap(token =>
        this.http.post<{ name: string }>(this.getTasksUrl(userId, token), newTask)
      ),
      map(res => ({ ...newTask, id: res.name })),
      tap(task => {
        const currentTasks = this.taskStateSubject.value.tasks;
        this.taskStateSubject.next({
          ...this.taskStateSubject.value,
          tasks: [task, ...currentTasks]
        });
      }),
      catchError(err => {
        this.setError(err.message);
        return throwError(() => err);
      })
    );
  }

  updateTask(taskId: string, updates: Partial<Task>): Observable<Task> {
    const userId = this.getUserId();
    const updatedData = { ...updates, updatedAt: Date.now() };

    return from(this.getAuthToken()).pipe(
      switchMap(token =>
        this.http.patch<Task>(this.getTaskUrl(userId, taskId, token), updatedData)
      ),
      tap(() => {
        const tasks = this.taskStateSubject.value.tasks.map(t =>
          t.id === taskId ? { ...t, ...updatedData } : t
        );
        this.taskStateSubject.next({ ...this.taskStateSubject.value, tasks });
      }),
      map(res => res),
      catchError(err => {
        this.setError(err.message);
        return throwError(() => err);
      })
    );
  }

  toggleTask(task: Task): Observable<Task> {
    return this.updateTask(task.id!, { completed: !task.completed });
  }

  deleteTask(taskId: string): Observable<void> {
    const userId = this.getUserId();

    return from(this.getAuthToken()).pipe(
      switchMap(token =>
        this.http.delete<void>(this.getTaskUrl(userId, taskId, token))
      ),
      tap(() => {
        const tasks = this.taskStateSubject.value.tasks.filter(t => t.id !== taskId);
        this.taskStateSubject.next({ ...this.taskStateSubject.value, tasks });
      }),
      catchError(err => {
        this.setError(err.message);
        return throwError(() => err);
      })
    );
  }

  setFilter(filter: 'all' | 'active' | 'completed'): void {
    this.taskStateSubject.next({ ...this.taskStateSubject.value, filter });
  }

  clearTasks(): void {
    this.taskStateSubject.next({ tasks: [], loading: false, error: null, filter: 'all' });
  }

  private setLoading(loading: boolean): void {
    this.taskStateSubject.next({ ...this.taskStateSubject.value, loading });
  }

  private setError(error: string): void {
    this.taskStateSubject.next({ ...this.taskStateSubject.value, loading: false, error });
  }
}
