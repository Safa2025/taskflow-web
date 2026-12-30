# TaskFlow Web

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Deploy](https://github.com/Safa2025/taskflow-web/actions/workflows/deploy.yml/badge.svg)

A Kanban-style task dashboard built with **Angular**. It is the front end of [TaskFlow API](https://github.com/Safa2025/taskflow-api), a Spring Boot REST API.

**Live demo:** https://safa2025.github.io/taskflow-web/

## Features
- Kanban board (To do / In progress / Done) with priorities and due dates
- Create, edit, move and delete tasks
- Reactive forms with validation
- Live search and status filter
- Statistics cards and completion progress bar
- Modern Angular: standalone components, signals, new control flow (`@if`, `@for`), zoneless change detection
- Automatic **demo mode**: if the API is not reachable, data is stored in the browser (localStorage)
- Responsive design
- Automatic deployment to GitHub Pages with GitHub Actions

## Getting started
```powershell
npm install
npm start          # http://localhost:4200
```
To use the real backend, start [TaskFlow API](https://github.com/Safa2025/taskflow-api) on port 8080. The URL can be changed in `src/app/environment.ts`.

## Project structure
```
src/app/
  app.component.*   UI: stats, form, Kanban board
  task.service.ts   HTTP client + demo-mode fallback
  task.model.ts     Typed models
```

## Author
**Safa Jelassi** - [GitHub](https://github.com/Safa2025)
