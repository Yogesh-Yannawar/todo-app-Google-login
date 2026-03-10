# TaskFlow — Firebase Todo App (Angular 17)

A beautiful, production-ready Todo List app built with Angular 17 Standalone Components, Firebase Authentication, and Firebase Realtime Database.

![TaskFlow Screenshot](https://via.placeholder.com/800x450/6366f1/ffffff?text=TaskFlow+App)

---

## ✨ Features

- 🔐 **Firebase Authentication** — Email/Password + Google Sign-In
- 📝 **Full Task CRUD** — Add, Edit, Toggle, Delete tasks
- 🏷️ **Priority Levels** — Low, Medium, High with visual badges
- 📅 **Due Dates** — With overdue detection
- 🔍 **Filter Tasks** — All / Active / Completed
- 💾 **State Management** — BehaviorSubject-based reactive state
- 🔥 **Firebase REST API** — Direct HTTP calls to Realtime Database
- 📱 **Responsive Design** — Works on mobile, tablet, desktop
- 🎨 **Stunning Dark UI** — Glassmorphism + gradient effects

---

## 🚀 Quick Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing)
3. Enable **Authentication** → Sign-in Methods:
   - Email/Password ✅
   - Google (optional) ✅
4. Create a **Realtime Database** (Start in test mode)
5. Get your Firebase config from Project Settings → General → Your Apps

### 3. Update Environment Files

Edit `src/environments/environment.ts` and `environment.prod.ts`:

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "YOUR_ACTUAL_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project-default-rtdb.firebaseio.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef"
  }
};
```

### 4. Firebase Realtime Database Rules

In Firebase Console → Realtime Database → Rules:

```json
{
  "rules": {
    "tasks": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    }
  }
}
```

### 5. Run the App

```bash
npm start
# or
ng serve
```

Open [http://localhost:4200](http://localhost:4200)

---

## 📦 Build for Production

```bash
npm run build:prod
```

Output is in `dist/firebase-todo-app/`

---

## 🏗️ Project Architecture

```
src/
├── app/
│   ├── auth/
│   │   ├── login/          # Login component
│   │   └── register/       # Register component
│   ├── tasks/
│   │   ├── task-list/      # Main task list view
│   │   ├── task-item/      # Individual task card
│   │   └── task-form/      # Add/Edit form
│   ├── services/
│   │   ├── auth.service.ts # Firebase Auth + state
│   │   └── task.service.ts # Firebase DB REST API + state
│   ├── models/
│   │   ├── task.model.ts   # Task interface
│   │   └── user.model.ts   # User interface
│   ├── guards/
│   │   └── auth.guard.ts   # Route protection
│   ├── app.routes.ts       # Lazy-loaded routes
│   └── app.config.ts       # App providers
├── environments/
│   ├── environment.ts      # Dev config
│   └── environment.prod.ts # Prod config
└── styles.scss             # Global styles
```

## 🧠 State Management

State is managed via **RxJS BehaviorSubject** in services:

- `AuthService` tracks `AuthState` (user, loading, error)
- `TaskService` tracks `TaskState` (tasks, loading, error, filter)
- All components subscribe reactively via `async` pipe

## 🔌 Firebase Integration

Tasks are stored per-user in the Realtime Database:
```
tasks/
  {userId}/
    {taskId}: { title, description, priority, completed, dueDate, ... }
```

REST API calls use `HttpClient` with Firebase ID tokens for auth.

---

## 📱 APK Build (For Mobile)

To build an APK, wrap this Angular app with **Capacitor**:

```bash
npm install @capacitor/core @capacitor/android
npx cap init
npm run build:prod
npx cap add android
npx cap copy android
npx cap open android
# Then build APK in Android Studio
```

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Angular | 17 | Frontend Framework |
| TypeScript | 5.2 | Language |
| Firebase Auth | 10.x | Authentication |
| Firebase RTDB | 10.x | Database |
| RxJS | 7.8 | Reactive State |
| SCSS | - | Styling |

---

## 📄 License

MIT License — Built for a hiring assignment.
