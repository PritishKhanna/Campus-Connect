CAMPUS CONNECT BACKEND - SETUP

1. Copy the contents of this backend folder into your project's backend folder.
2. In the backend terminal, run: npm install
3. Copy .env.example to a new file named .env.
4. Edit .env and enter your own MySQL password in DB_PASSWORD.
   Do not share the .env file or commit it to GitHub.
5. Confirm MySQL Server is running and the database campus_connect_final_db exists.
6. Start the API with: npm run dev
7. Open http://localhost:5000/api/health
   Expected response: {"ok":true,"message":"Campus Connect API and MySQL are connected."}

API ROUTES
GET  /api/health
POST /api/auth/register       JSON: { "full_name", "email", "password", "role" }
POST /api/auth/login          JSON: { "email", "password" }
GET  /api/drives              Optional query: ?search=java&type=Internship
GET  /api/drives/:id
POST /api/applications        Requires Bearer token; JSON: { "drive_id", "resume_id", "cover_letter" }
GET  /api/applications/mine   Requires Bearer token

IMPORTANT DATABASE NOTES
- This backend uses the existing campus_connect_final_db schema.
- Registration creates a users row. The schema requires additional student/company
  profile fields, so completing a profile is a separate next step.
- Applying requires an existing students profile row for the logged-in user.
- Opportunity listing returns only placement_drives with drive_status='Open'.
- The provided CSV describes columns and indexes, but not the complete foreign-key
  definitions. This code uses the relationships visible in your schema and screenshots.
- This is a starter integration. Do not deploy publicly until secrets, authorization,
  profile completion, upload validation, and admin approval workflows are completed.
