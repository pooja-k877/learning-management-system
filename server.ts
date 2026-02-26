import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("lms.db");

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL DEFAULT 'password123',
    role TEXT CHECK(role IN ('admin', 'instructor', 'student', 'content_creator')) NOT NULL
  );
`);

// Migration: Add password column if it doesn't exist
try {
  db.prepare("SELECT password FROM users LIMIT 1").get();
} catch (e) {
  db.exec("ALTER TABLE users ADD COLUMN password TEXT NOT NULL DEFAULT 'password123'");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    instructor_id INTEGER,
    status TEXT DEFAULT 'draft',
    FOREIGN KEY(instructor_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    course_id INTEGER,
    progress INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    title TEXT NOT NULL,
    description TEXT,
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    title TEXT NOT NULL,
    content TEXT,
    order_index INTEGER,
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assignment_id INTEGER,
    student_id INTEGER,
    content TEXT,
    grade TEXT,
    FOREIGN KEY(assignment_id) REFERENCES assignments(id),
    FOREIGN KEY(student_id) REFERENCES users(id)
  );

  INSERT OR IGNORE INTO settings (key, value) VALUES ('platform_name', 'EduFlow LMS');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('allow_registration', 'true');
`);

// Seed initial users if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const insertUser = db.prepare("INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)");
  insertUser.run("Admin User", "admin@eduflow.com", "admin", "password123");
  insertUser.run("Instructor Jane", "jane@eduflow.com", "instructor", "password123");
  insertUser.run("Student Sam", "sam@eduflow.com", "student", "password123");
  insertUser.run("Creator Chris", "chris@eduflow.com", "content_creator", "password123");

  const insertCourse = db.prepare("INSERT INTO courses (title, description, instructor_id, status) VALUES (?, ?, ?, ?)");
  insertCourse.run("Advanced React Patterns", "Master advanced React concepts like composition, render props, and custom hooks.", 2, "published");
  insertCourse.run("Full-Stack Development with Node.js", "Learn how to build scalable backend services using Express and SQLite.", 2, "published");
  insertCourse.run("UI/UX Design Fundamentals", "A comprehensive guide to designing beautiful and functional user interfaces.", 4, "draft");

  const insertAssignment = db.prepare("INSERT INTO assignments (course_id, title, description) VALUES (?, ?, ?)");
  insertAssignment.run(1, "React Hooks Exercise", "Implement a custom hook that manages a complex state object.");
  insertAssignment.run(1, "Component Composition", "Refactor a large component into smaller, reusable pieces.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ? AND password = ?").get(email, password);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT * FROM users").all();
    res.json(users);
  });

  app.post("/api/users", (req, res) => {
    const { name, email, role, password } = req.body;
    try {
      const result = db.prepare("INSERT INTO users (name, email, role, password) VALUES (?, ?, ?, ?)")
        .run(name, email, role, password || 'password123');
      res.json({ id: result.lastInsertRowid });
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.delete("/api/users/:id", (req, res) => {
    db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/courses", (req, res) => {
    const courses = db.prepare(`
      SELECT courses.*, users.name as instructor_name 
      FROM courses 
      LEFT JOIN users ON courses.instructor_id = users.id
    `).all();
    res.json(courses);
  });

  app.post("/api/courses", (req, res) => {
    const { title, description, instructor_id, status } = req.body;
    const result = db.prepare("INSERT INTO courses (title, description, instructor_id, status) VALUES (?, ?, ?, ?)")
      .run(title, description, instructor_id, status || 'draft');
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/courses/:id", (req, res) => {
    const course = db.prepare("SELECT * FROM courses WHERE id = ?").get(req.params.id);
    const assignments = db.prepare("SELECT * FROM assignments WHERE course_id = ?").all(req.params.id);
    const lessons = db.prepare("SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index").all(req.params.id);
    res.json({ ...course, assignments, lessons });
  });

  app.post("/api/lessons", (req, res) => {
    const { course_id, title, content, order_index } = req.body;
    const result = db.prepare("INSERT INTO lessons (course_id, title, content, order_index) VALUES (?, ?, ?, ?)")
      .run(course_id, title, content, order_index);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/assignments/:id/submissions", (req, res) => {
    const submissions = db.prepare(`
      SELECT submissions.*, users.name as student_name 
      FROM submissions 
      JOIN users ON submissions.student_id = users.id 
      WHERE assignment_id = ?
    `).all(req.params.id);
    res.json(submissions);
  });

  app.post("/api/submissions", (req, res) => {
    const { assignment_id, student_id, content } = req.body;
    const result = db.prepare("INSERT INTO submissions (assignment_id, student_id, content) VALUES (?, ?, ?)")
      .run(assignment_id, student_id, content);
    res.json({ id: result.lastInsertRowid });
  });

  app.post("/api/grade", (req, res) => {
    const { submission_id, grade } = req.body;
    db.prepare("UPDATE submissions SET grade = ? WHERE id = ?").run(grade, submission_id);
    res.json({ success: true });
  });

  app.get("/api/settings", (req, res) => {
    const settings = db.prepare("SELECT * FROM settings").all();
    const settingsObj = settings.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
    res.json(settingsObj);
  });

  app.post("/api/settings", (req, res) => {
    const { platform_name, allow_registration } = req.body;
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run('platform_name', platform_name);
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run('allow_registration', allow_registration);
    res.json({ success: true });
  });

  app.post("/api/enroll", (req, res) => {
    const { user_id, course_id } = req.body;
    // Check if already enrolled
    const existing = db.prepare("SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?").get(user_id, course_id);
    if (existing) return res.status(400).json({ error: "Already enrolled" });
    
    const result = db.prepare("INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)")
      .run(user_id, course_id);
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/student/:id/enrollments", (req, res) => {
    const enrollments = db.prepare(`
      SELECT enrollments.*, courses.title, courses.description 
      FROM enrollments 
      JOIN courses ON enrollments.course_id = courses.id 
      WHERE enrollments.user_id = ?
    `).all(req.params.id);
    res.json(enrollments);
  });

  app.post("/api/assignments", (req, res) => {
    const { course_id, title, description } = req.body;
    const result = db.prepare("INSERT INTO assignments (course_id, title, description) VALUES (?, ?, ?)")
      .run(course_id, title, description);
    res.json({ id: result.lastInsertRowid });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
