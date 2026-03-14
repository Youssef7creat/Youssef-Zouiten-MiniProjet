# 🎓 GestAcadémique — Plateforme de Gestion Académique

Application web complète de gestion académique avec **Laravel 10 API** backend et **React + Tailwind CSS** frontend.

## 🏗️ Structure du projet

```
edu-management-platform/
├── backend/     ← Laravel API (port 8000)
└── frontend/    ← React + Vite (port 5173)
```

## ⚙️ Prérequis

| Outil | Version minimale |
|-------|-----------------|
| PHP | 8.1+ |
| Composer | 2.x |
| Node.js | 18+ |
| MySQL | 8.0+ |

---

## 🚀 Installation Backend (Laravel)

```bash
cd backend

# 1. Installer les dépendances PHP
composer install

# 2. Copier le fichier d'environnement
copy .env.example .env

# 3. Générer la clé d'application
php artisan key:generate

# 4. Créer la base de données MySQL
# (via phpMyAdmin ou MySQL Workbench : créer la DB "academic_management")

# 5. Configurer .env (DB_DATABASE, DB_USERNAME, DB_PASSWORD)

# 6. Exécuter les migrations
php artisan migrate

# 7. Seeder les données de test
php artisan db:seed

# 8. Créer le lien symbolique Storage
php artisan storage:link

# 9. Démarrer le serveur
php artisan serve
```

**API disponible sur** : `http://localhost:8000/api`

---

## 🎨 Installation Frontend (React)

```bash
cd frontend

# 1. Installer les dépendances Node
npm install

# 2. Démarrer le serveur de développement
npm run dev
```

**Application disponible sur** : `http://localhost:5173`

---

## 👤 Comptes de test (après seeding)

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| 🛡️ Admin | admin@school.com | password |
| 👨‍🏫 Enseignant | teacher@school.com | password |
| 🎓 Étudiant | student@school.com | password |

---

## 🔌 Endpoints API principaux

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/login` | Connexion |
| POST | `/api/logout` | Déconnexion |
| GET | `/api/dashboard` | Stats par rôle |
| GET/POST/PUT/DELETE | `/api/students` | Gestion étudiants |
| GET/POST/PUT/DELETE | `/api/teachers` | Gestion enseignants |
| GET/POST/PUT/DELETE | `/api/classes` | Gestion classes |
| GET/POST/PUT/DELETE | `/api/modules` | Gestion modules |
| GET/POST/PUT/DELETE | `/api/schedules` | Emplois du temps |
| GET/POST/PUT/DELETE | `/api/grades` | Notes |
| GET/POST/PUT/DELETE | `/api/documents` | Documents |
| GET | `/api/pdf/students/{id}/grades` | PDF relevé notes |
| GET | `/api/pdf/classes/{id}/schedule` | PDF emploi du temps |
| GET | `/api/pdf/students` | PDF liste étudiants |

---

## 📁 Architecture Backend

```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/API/
│   │   │   ├── AuthController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── StudentController.php
│   │   │   ├── TeacherController.php
│   │   │   ├── ClassController.php
│   │   │   ├── ModuleController.php
│   │   │   ├── ScheduleController.php
│   │   │   ├── GradeController.php
│   │   │   ├── DocumentController.php
│   │   │   └── PdfController.php
│   │   └── Middleware/
│   │       └── CheckRole.php
│   └── Models/
│       ├── User.php
│       ├── Student.php
│       ├── Teacher.php
│       ├── SchoolClass.php
│       ├── Module.php
│       ├── Schedule.php
│       ├── Grade.php
│       └── Document.php
├── database/
│   ├── migrations/     (9 migrations)
│   └── seeders/
│       └── DatabaseSeeder.php
├── resources/views/pdf/
│   ├── student-grades.blade.php
│   ├── class-schedule.blade.php
│   └── students-list.blade.php
└── routes/
    └── api.php
```

## 📁 Architecture Frontend

```
frontend/src/
├── contexts/
│   └── AuthContext.jsx
├── services/
│   └── api.js
├── layouts/
│   └── AdminLayout.jsx
├── components/
│   ├── StatCard.jsx
│   ├── Modal.jsx
│   └── Toast.jsx
└── pages/
    ├── LoginPage.jsx
    ├── DashboardPage.jsx
    ├── StudentsPage.jsx
    ├── TeachersPage.jsx
    ├── ClassesPage.jsx
    ├── ModulesPage.jsx
    ├── SchedulePage.jsx
    ├── GradesPage.jsx
    ├── DocumentsPage.jsx
    └── ProfilePage.jsx
```

---

## 🧩 Fonctionnalités par rôle

### 🛡️ Admin
- Dashboard global avec statistiques
- CRUD complet : étudiants, enseignants, classes, modules, emplois du temps, notes, documents
- Génération PDF : relevé de notes, emploi du temps, liste étudiants

### 👨‍🏫 Enseignant
- Dashboard avec ses modules et cours
- Consultation et saisie des notes
- Upload de documents pédagogiques
- Consultation emploi du temps

### 🎓 Étudiant
- Dashboard avec moyenne générale
- Consultation de ses notes
- Téléchargement de documents
- Consultation emploi du temps

---

## 🛠️ Technologies utilisées

- **Backend** : Laravel 10, Sanctum (auth), DomPDF (PDF), Storage (upload)
- **Frontend** : React 18, React Router 6, Axios, Tailwind CSS 3, Heroicons
- **Base de données** : MySQL 8
- **Build** : Vite 5

---

> Projet de fin de module — Gestion académique centralisée
