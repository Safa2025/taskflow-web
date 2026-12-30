import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { TaskService } from './task.service';
import { Task, TaskInput, TaskStats, TaskStatus } from './task.model';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private service = inject(TaskService);
  private fb = inject(FormBuilder);

  readonly demoMode = this.service.demoMode;
  readonly tasks = signal<Task[]>([]);
  readonly filter = signal<TaskStatus | 'ALL'>('ALL');
  readonly search = signal('');
  readonly editingId = signal<number | null>(null);
  readonly error = signal<string | null>(null);

  readonly columns: { status: TaskStatus; label: string }[] = [
    { status: 'TODO', label: 'To do' },
    { status: 'IN_PROGRESS', label: 'In progress' },
    { status: 'DONE', label: 'Done' }
  ];

  readonly visible = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.tasks().filter(t =>
      (this.filter() === 'ALL' || t.status === this.filter()) &&
      (!q || t.title.toLowerCase().includes(q)));
  });

  readonly stats = computed<TaskStats>(() => {
    const t = this.tasks();
    return {
      total: t.length,
      todo: t.filter(x => x.status === 'TODO').length,
      inProgress: t.filter(x => x.status === 'IN_PROGRESS').length,
      done: t.filter(x => x.status === 'DONE').length
    };
  });

  readonly progress = computed(() => this.stats().total ? Math.round(this.stats().done / this.stats().total * 100) : 0);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    description: [''],
    status: ['TODO' as TaskStatus],
    priority: ['MEDIUM' as Task['priority']],
    dueDate: ['']
  });

  constructor() { this.refresh(); }

  byStatus(status: TaskStatus) { return this.visible().filter(t => t.status === status); }

  refresh() { this.service.list().subscribe(t => this.tasks.set(t)); }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const input: TaskInput = { ...v, description: v.description || null, dueDate: v.dueDate || null };
    const id = this.editingId();
    const call = id ? this.service.update(id, input) : this.service.create(input);
    call.subscribe({
      next: () => { this.cancel(); this.refresh(); },
      error: () => this.error.set('Could not save the task. Please try again.')
    });
  }

  edit(task: Task) {
    this.editingId.set(task.id);
    this.form.setValue({
      title: task.title, description: task.description ?? '', status: task.status,
      priority: task.priority, dueDate: task.dueDate ?? ''
    });
  }

  move(task: Task, status: TaskStatus) {
    const { id, createdAt, ...rest } = task;
    this.service.update(id, { ...rest, status }).subscribe(() => this.refresh());
  }

  remove(task: Task) {
    if (confirm(`Delete "${task.title}"?`)) this.service.delete(task.id).subscribe(() => this.refresh());
  }

  cancel() {
    this.editingId.set(null);
    this.error.set(null);
    this.form.reset({ title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '' });
  }
}
