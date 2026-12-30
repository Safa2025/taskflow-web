import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, tap, timeout } from 'rxjs';
import { environment } from './environment';
import { Task, TaskInput } from './task.model';

const STORAGE_KEY = 'taskflow-demo-tasks';

/**
 * Talks to the Spring Boot API. When the API is not reachable (for example on
 * the GitHub Pages demo), it falls back to a local demo mode using localStorage.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  readonly demoMode = signal(false);

  list(): Observable<Task[]> {
    return this.http.get<{ content: Task[] }>(`${environment.apiUrl}?size=100`).pipe(
      timeout(3000),
      map(r => r.content),
      tap(() => this.demoMode.set(false)),
      catchError(() => { this.demoMode.set(true); return of(this.load()); })
    );
  }

  create(input: TaskInput): Observable<Task> {
    if (this.demoMode()) {
      const tasks = this.load();
      const task: Task = { ...input, id: Date.now(), createdAt: new Date().toISOString() };
      this.save([task, ...tasks]);
      return of(task);
    }
    return this.http.post<Task>(environment.apiUrl, input);
  }

  update(id: number, input: TaskInput): Observable<Task> {
    if (this.demoMode()) {
      const tasks = this.load().map(t => t.id === id ? { ...t, ...input } : t);
      this.save(tasks);
      return of(tasks.find(t => t.id === id)!);
    }
    return this.http.put<Task>(`${environment.apiUrl}/${id}`, input);
  }

  delete(id: number): Observable<unknown> {
    if (this.demoMode()) { this.save(this.load().filter(t => t.id !== id)); return of(null); }
    return this.http.delete(`${environment.apiUrl}/${id}`);
  }

  private load(): Task[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    const seed: Task[] = [
      { id: 1, title: 'Design REST endpoints', description: 'CRUD, pagination and search', status: 'DONE', priority: 'HIGH', dueDate: '2026-12-20' },
      { id: 2, title: 'Set up CI pipeline', description: 'Build, test and JaCoCo coverage on GitHub Actions', status: 'IN_PROGRESS', priority: 'HIGH', dueDate: '2027-01-05' },
      { id: 3, title: 'Containerize the API', description: 'Multi-stage Dockerfile and Docker Compose with MySQL', status: 'IN_PROGRESS', priority: 'MEDIUM', dueDate: '2027-01-10' },
      { id: 4, title: 'Write user documentation', description: null, status: 'TODO', priority: 'LOW', dueDate: '2027-01-20' }
    ];
    this.save(seed);
    return seed;
  }

  private save(tasks: Task[]) { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
}
