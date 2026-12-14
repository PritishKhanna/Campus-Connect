# Campus Connect — Student Opportunity Portal

## 1. Project Overview

Campus Connect is a student opportunity portal developed as a Front End Engineering-II and DBMS project.

The platform provides a common place for students to explore internships, jobs, competitions, hackathons, mentorship opportunities and mock tests.

It includes a React frontend, an Express.js backend and a MySQL database.

## 2. Main Features

### Student Features
- Student registration and login.
- Account type selection.
- Browse different opportunities.
- Search and filter opportunities.
- View opportunity details.
- Submit applications.
- View application-related information.

### Business and Organiser Features
- Business contact section.
- Opportunity-related backend routes.
- Application management functionality.

### Other Features
- Responsive user interface.
- Form validation.
- Contact form with browser-side message storage.
- Separate frontend and backend structure.

## 3. Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Development Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Database Connectivity | mysql2 |
| API Communication | REST API |
| Version Control | Git and GitHub |

## 4. Project Structure

```text
Campus-Connect-React/
│
├── campus_connect_backend/
│   ├── middleware/
│   ├── routes/
│   │   ├── applications.js
│   │   ├── auth.js
│   │   └── drives.js
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── public/
├── src/
│   ├── assets/
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 5. How to Run the Project

### Prerequisites
- Node.js and npm
- MySQL Server
- MySQL Workbench (recommended)
- Visual Studio Code

### Step 1: Start the MySQL Database

Start your MySQL server and make sure the project database and required tables have been created.

### Step 2: Configure the Backend

Open the `campus_connect_backend` folder in the terminal.

Install dependencies:

```bash
npm install
```

Create a `.env` file inside `campus_connect_backend`:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=campus_connect_final_db
```

Replace the database password with your own MySQL password.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

Check the database connection:

`http://localhost:5000/api/health`

### Step 3: Start the React Frontend

Open another terminal in the main project folder.

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## 6. Database

The project uses MySQL to store and manage application-related data.

The backend connects to MySQL through the `mysql2` package. Database operations are handled through backend routes.

## 7. API Routes

| Route | Purpose |
|---|---|
| `/api/health` | Check API and database connectivity |
| `/api/auth` | Authentication operations |
| `/api/drives` | Opportunity-related operations |
| `/api/applications` | Application-related operations |

## 8. Academic Purpose

This project demonstrates concepts from:

- Front End Engineering: React, components, state, forms, validation, CSS and API communication.
- DBMS: MySQL, database connectivity, relational data management and SQL operations.
- Backend Development: Node.js, Express.js and REST API structure.

## 9. Project Note

Campus Connect is an academic student project. Opportunity listings and company references may be demonstration content and should not be treated as verified live vacancies or official company partnerships.

The `.env` file containing local database credentials is intentionally excluded from GitHub.

## 10. Repository

GitHub: https://github.com/PritishKhanna/Campus-Connect

Branch: `react-version`
