import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate, useParams } from 'react-router-dom';
import { 
  BookOpen, 
  Users, 
  Settings, 
  GraduationCap, 
  PlusCircle, 
  LayoutDashboard,
  LogOut,
  UserCircle,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { User, Course, Role } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const Sidebar = ({ user, onLogout }: { user: User; onLogout: () => void }) => {
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/', roles: ['admin', 'instructor', 'student', 'content_creator'] },
    { icon: BookOpen, label: 'Courses', path: '/courses', roles: ['admin', 'instructor', 'student', 'content_creator'] },
    { icon: Users, label: 'Users', path: '/users', roles: ['admin'] },
    { icon: Settings, label: 'Settings', path: '/settings', roles: ['admin'] },
  ];

  return (
    <div className="w-64 bg-zinc-900 text-zinc-100 h-screen flex flex-col border-r border-zinc-800">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
          <GraduationCap className="text-white" size={24} />
        </div>
        <span className="font-bold text-xl tracking-tight leading-tight">Learning Management System</span>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.filter(item => item.roles.includes(user.role)).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-zinc-800">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-8 h-8 bg-zinc-700 rounded-full flex items-center justify-center">
            <UserCircle size={20} className="text-zinc-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-zinc-500 capitalize">{user.role.replace('_', ' ')}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-900/20 text-red-400 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

const Dashboard = ({ user }: { user: User }) => {
  const [stats, setStats] = useState({ courses: 0, students: 0, enrollments: 0 });
  const [upcomingAssignments, setUpcomingAssignments] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/courses').then(res => res.json()).then(data => setStats(s => ({ ...s, courses: data.length })));
    
    if (user.role === 'student') {
      // Mocking upcoming assignments for student
      setUpcomingAssignments([
        { id: 1, title: 'React Hooks Exercise', dueDate: 'Tomorrow', course: 'Advanced React Patterns' },
        { id: 2, title: 'Component Composition', dueDate: 'In 3 days', course: 'Advanced React Patterns' },
      ]);
    }
  }, [user.role]);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900">Welcome back, {user.name}</h1>
        <p className="text-zinc-500 mt-1">
          {user.role === 'student' ? 'Track your progress and upcoming tasks.' : 
           user.role === 'instructor' ? 'Manage your courses and grade your students.' :
           user.role === 'admin' ? 'Configure platform settings and manage users.' :
           'Develop and update course materials.'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <BookOpen size={24} />
            </div>
          </div>
          <p className="text-zinc-500 text-sm font-medium">Total Courses</p>
          <p className="text-3xl font-bold text-zinc-900 mt-1">{stats.courses}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Users size={24} />
            </div>
          </div>
          <p className="text-zinc-500 text-sm font-medium">Active Students</p>
          <p className="text-3xl font-bold text-zinc-900 mt-1">1,284</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <ClipboardList size={24} />
            </div>
          </div>
          <p className="text-zinc-500 text-sm font-medium">Pending Tasks</p>
          <p className="text-3xl font-bold text-zinc-900 mt-1">12</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-zinc-900">Recent Activity</h2>
            <button className="text-sm font-medium text-emerald-600 hover:text-emerald-700">View all</button>
          </div>
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 p-4 border-b border-zinc-100 last:border-0 hover:bg-zinc-50 transition-colors cursor-pointer">
                <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-500">
                  <UserCircle size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-zinc-900">New update in "Advanced React Patterns"</p>
                  <p className="text-xs text-zinc-500">2 hours ago</p>
                </div>
                <ChevronRight size={16} className="text-zinc-400" />
              </div>
            ))}
          </div>
        </section>

        {user.role === 'student' && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-zinc-900">Upcoming Assignments</h2>
            </div>
            <div className="space-y-4">
              {upcomingAssignments.map(a => (
                <div key={a.id} className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-between">
                  <div>
                    <p className="font-bold text-zinc-900">{a.title}</p>
                    <p className="text-xs text-zinc-500">{a.course}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-lg">{a.dueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

const CourseList = ({ user }: { user: User }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [myEnrollments, setMyEnrollments] = useState<number[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/courses').then(res => res.json()).then(setCourses);
    if (user.role === 'student') {
      fetch(`/api/student/${user.id}/enrollments`)
        .then(res => res.json())
        .then(data => setMyEnrollments(data.map((e: any) => e.course_id)));
    }
  }, [user.id, user.role]);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Courses</h1>
          <p className="text-zinc-500 mt-1">Manage and explore all available learning materials.</p>
        </div>
        {(user.role === 'instructor' || user.role === 'admin' || user.role === 'content_creator') && (
          <button 
            onClick={() => navigate('/courses/new')}
            className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-emerald-700 transition-colors shadow-sm"
          >
            <PlusCircle size={20} />
            Create Course
          </button>
        )}
      </header>

      {user.role === 'student' && myEnrollments.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-zinc-900 mb-6">My Enrollments</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.filter(c => myEnrollments.includes(c.id)).map((course) => (
              <CourseCard key={course.id} course={course} user={user} isEnrolled={true} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xl font-bold text-zinc-900 mb-6">
          {user.role === 'student' ? 'Available Courses' : 'All Courses'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.filter(c => !myEnrollments.includes(c.id)).map((course) => (
            <CourseCard key={course.id} course={course} user={user} isEnrolled={false} />
          ))}
        </div>
      </section>
    </div>
  );
};

const CourseCard: React.FC<{ course: Course; user: User; isEnrolled: boolean }> = ({ course, user, isEnrolled }) => {
  const navigate = useNavigate();
  return (
    <motion.div
      layout
      className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="h-40 bg-zinc-100 relative">
        <img 
          src={`https://picsum.photos/seed/${course.id}/600/400`} 
          alt={course.title}
          className="w-full h-full object-cover opacity-80"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4">
          <span className={cn(
            "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
            course.status === 'published' ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-600"
          )}>
            {course.status}
          </span>
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-lg font-bold text-zinc-900 mb-2">{course.title}</h3>
        <p className="text-zinc-500 text-sm line-clamp-2 mb-4">{course.description}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-zinc-200 rounded-full" />
            <span className="text-xs text-zinc-600 font-medium">{course.instructor_name || 'Unknown Instructor'}</span>
          </div>
          <button 
            onClick={() => navigate(`/courses/${course.id}`)}
            className="text-sm font-bold text-emerald-600 hover:text-emerald-700"
          >
            {isEnrolled ? 'Continue Learning' : (user.role === 'student' ? 'View Course' : 'Edit Course')}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const CourseEditor = ({ user }: { user: User }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, instructor_id: user.id, status })
    });
    if (res.ok) navigate('/courses');
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900">Create New Course</h1>
        <p className="text-zinc-500 mt-1">Fill in the details to start building your curriculum.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm">
        <div>
          <label className="block text-sm font-bold text-zinc-700 mb-2">Course Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            placeholder="e.g. Introduction to Modern Web Development"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-zinc-700 mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all h-32"
            placeholder="What will students learn in this course?"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-zinc-700 mb-2">Publish Status</label>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setStatus('draft')}
              className={cn(
                "flex-1 py-2 rounded-xl border font-medium transition-all",
                status === 'draft' ? "bg-zinc-900 text-white border-zinc-900" : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
              )}
            >
              Draft
            </button>
            <button
              type="button"
              onClick={() => setStatus('published')}
              className={cn(
                "flex-1 py-2 rounded-xl border font-medium transition-all",
                status === 'published' ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
              )}
            >
              Published
            </button>
          </div>
        </div>
        <div className="pt-4 flex gap-4">
          <button
            type="button"
            onClick={() => navigate('/courses')}
            className="flex-1 py-2 rounded-xl border border-zinc-200 font-medium text-zinc-600 hover:bg-zinc-50 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-all shadow-sm"
          >
            Save Course
          </button>
        </div>
      </form>
    </div>
  );
};

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123');
  const [role, setRole] = useState<Role>('student');

  const fetchUsers = () => fetch('/api/users').then(res => res.json()).then(setUsers);
  useEffect(() => { fetchUsers(); }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    if (res.ok) {
      setName(''); setEmail(''); setPassword('password123'); setRole('student');
      fetchUsers();
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure?')) {
      await fetch(`/api/users/${id}`, { method: 'DELETE' });
      fetchUsers();
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900">User Management</h1>
        <p className="text-zinc-500 mt-1">Manage platform users and their roles.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleAddUser} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold mb-4">Add New User</h2>
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1">Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1">Password</label>
              <input type="text" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-bold text-zinc-700 mb-1">Role</label>
              <select value={role} onChange={e => setRole(e.target.value as Role)} className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white">
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
                <option value="content_creator">Content Creator</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button type="submit" className="w-full py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all">Add User</button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-zinc-900">{u.name}</p>
                      <p className="text-xs text-zinc-500">{u.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-100 text-zinc-600">
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleDelete(u.id)} className="text-red-500 hover:text-red-700 font-medium text-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const SettingsPage = () => {
  const [settings, setSettings] = useState({ platform_name: '', allow_registration: 'true' });

  useEffect(() => {
    fetch('/api/settings').then(res => res.json()).then(setSettings);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    if (res.ok) alert('Settings saved!');
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-900">Platform Settings</h1>
        <p className="text-zinc-500 mt-1">Configure global LMS parameters.</p>
      </header>

      <form onSubmit={handleSave} className="bg-white p-8 rounded-2xl border border-zinc-200 shadow-sm space-y-6">
        <div>
          <label className="block text-sm font-bold text-zinc-700 mb-2">Platform Name</label>
          <input
            type="text"
            value={settings.platform_name}
            onChange={e => setSettings({ ...settings, platform_name: e.target.value })}
            className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-zinc-700 mb-2">Allow Self-Registration</label>
          <select
            value={settings.allow_registration}
            onChange={e => setSettings({ ...settings, allow_registration: e.target.value })}
            className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white"
          >
            <option value="true">Enabled</option>
            <option value="false">Disabled</option>
          </select>
        </div>
        <button type="submit" className="w-full py-3 bg-zinc-900 text-white font-bold rounded-xl hover:bg-zinc-800 transition-all">
          Save Settings
        </button>
      </form>
    </div>
  );
};

const LessonManager = ({ courseId, onUpdate }: { courseId: number, onUpdate: () => void }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/lessons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ course_id: courseId, title, content, order_index: 0 })
    });
    if (res.ok) {
      setTitle(''); setContent('');
      onUpdate();
    }
  };

  return (
    <form onSubmit={handleAdd} className="bg-zinc-50 p-6 rounded-2xl border border-zinc-200 space-y-4">
      <h3 className="font-bold text-zinc-900">Add New Lesson</h3>
      <input
        type="text"
        placeholder="Lesson Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="w-full px-4 py-2 rounded-xl border border-zinc-200 bg-white outline-none"
        required
      />
      <textarea
        placeholder="Lesson Content (Markdown supported)"
        value={content}
        onChange={e => setContent(e.target.value)}
        className="w-full px-4 py-2 rounded-xl border border-zinc-200 bg-white outline-none h-24"
        required
      />
      <button type="submit" className="w-full py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all">
        Add Lesson
      </button>
    </form>
  );
};

const GradingModal = ({ assignmentId, onClose }: { assignmentId: number, onClose: () => void }) => {
  const [submissions, setSubmissions] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/assignments/${assignmentId}/submissions`).then(res => res.json()).then(setSubmissions);
  }, [assignmentId]);

  const handleGrade = async (id: number, grade: string) => {
    const res = await fetch('/api/grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submission_id: id, grade })
    });
    if (res.ok) {
      setSubmissions(submissions.map(s => s.id === id ? { ...s, grade } : s));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-50">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-8 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Submissions</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-900">Close</button>
        </div>
        <div className="space-y-4">
          {submissions.map(s => (
            <div key={s.id} className="p-4 border border-zinc-100 rounded-2xl bg-zinc-50">
              <div className="flex items-center justify-between mb-2">
                <p className="font-bold">{s.student_name}</p>
                <div className="flex gap-2">
                  {['A', 'B', 'C', 'D', 'F'].map(g => (
                    <button
                      key={g}
                      onClick={() => handleGrade(s.id, g)}
                      className={cn(
                        "w-8 h-8 rounded-lg text-xs font-bold transition-all",
                        s.grade === g ? "bg-emerald-600 text-white" : "bg-white text-zinc-400 border border-zinc-200 hover:border-emerald-500"
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-sm text-zinc-600 whitespace-pre-wrap">{s.content}</p>
            </div>
          ))}
          {submissions.length === 0 && <p className="text-center text-zinc-500 py-8">No submissions yet.</p>}
        </div>
      </div>
    </div>
  );
};

const SubmissionModal = ({ assignmentId, studentId, onClose }: { assignmentId: number, studentId: number, onClose: () => void }) => {
  const [content, setContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignment_id: assignmentId, student_id: studentId, content })
    });
    if (res.ok) onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-50">
      <div className="bg-white w-full max-w-lg rounded-3xl p-8">
        <h2 className="text-2xl font-bold mb-6">Submit Assignment</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none h-48"
            placeholder="Write your submission here..."
            required
          />
          <div className="flex gap-4">
            <button type="button" onClick={onClose} className="flex-1 py-2 border border-zinc-200 rounded-xl font-medium">Cancel</button>
            <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all">Submit</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CourseDetail = ({ user }: { user: User }) => {
  const { id } = useParams();
  const [course, setCourse] = useState<any>(null);
  const [enrolled, setEnrolled] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState<number | null>(null);
  const [gradingAssignment, setGradingAssignment] = useState<number | null>(null);
  const navigate = useNavigate();

  const fetchCourse = () => fetch(`/api/courses/${id}`).then(res => res.json()).then(setCourse);

  useEffect(() => {
    fetchCourse();
    if (user.role === 'student') {
      fetch(`/api/student/${user.id}/enrollments`)
        .then(res => res.json())
        .then(data => setEnrolled(data.some((e: any) => e.course_id === Number(id))));
    }
  }, [id, user.id]);

  const handleEnroll = async () => {
    const res = await fetch('/api/enroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, course_id: Number(id) })
    });
    if (res.ok) setEnrolled(true);
  };

  if (!course) return <div className="p-8">Loading...</div>;

  const canManage = user.role === 'instructor' || user.role === 'admin' || user.role === 'content_creator';

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <button onClick={() => navigate('/courses')} className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 mb-6 transition-colors">
        <ChevronRight className="rotate-180" size={20} />
        Back to Courses
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="aspect-video bg-zinc-100 rounded-3xl overflow-hidden mb-8 border border-zinc-200">
            <img src={`https://picsum.photos/seed/${course.id}/1200/800`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>
          <h1 className="text-4xl font-bold text-zinc-900 mb-4">{course.title}</h1>
          <p className="text-zinc-600 text-lg leading-relaxed mb-8">{course.description}</p>

          <section className="space-y-8 mb-12">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-zinc-900">Lessons</h2>
              {enrolled && (
                <div className="text-sm font-bold text-emerald-600">
                  Progress: {course.lessons?.length > 0 ? Math.round((1 / course.lessons.length) * 100) : 0}%
                </div>
              )}
            </div>
            <div className="space-y-4">
              {course.lessons?.map((l: any) => (
                <div key={l.id} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
                  <h3 className="font-bold text-zinc-900 mb-2">{l.title}</h3>
                  <p className="text-sm text-zinc-600">{l.content}</p>
                </div>
              ))}
              {canManage && <LessonManager courseId={Number(id)} onUpdate={fetchCourse} />}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-zinc-900">Assignments</h2>
            <div className="space-y-4">
              {course.assignments?.length > 0 ? course.assignments.map((a: any) => (
                <div key={a.id} className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center justify-between group hover:border-emerald-500 transition-all">
                  <div>
                    <h3 className="font-bold text-zinc-900">{a.title}</h3>
                    <p className="text-sm text-zinc-500">{a.description}</p>
                  </div>
                  <button 
                    onClick={() => user.role === 'student' ? setActiveAssignment(a.id) : setGradingAssignment(a.id)}
                    className="px-4 py-2 rounded-xl bg-zinc-50 text-zinc-600 font-bold group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-all"
                  >
                    {user.role === 'student' ? 'Submit' : 'Grade'}
                  </button>
                </div>
              )) : (
                <div className="text-center py-12 bg-zinc-50 rounded-2xl border border-dashed border-zinc-300">
                  <ClipboardList className="mx-auto text-zinc-300 mb-2" size={48} />
                  <p className="text-zinc-500">No assignments posted yet.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm sticky top-8">
            <div className="mb-6">
              <p className="text-zinc-500 text-sm font-medium mb-1">Instructor</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-zinc-100 rounded-full" />
                <p className="font-bold text-zinc-900">{course.instructor_name || 'Jane Doe'}</p>
              </div>
            </div>
            <div className="space-y-4">
              {user.role === 'student' ? (
                <button 
                  disabled={enrolled}
                  onClick={handleEnroll}
                  className={cn(
                    "w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-sm",
                    enrolled ? "bg-zinc-100 text-zinc-400 cursor-not-allowed" : "bg-emerald-600 text-white hover:bg-emerald-700"
                  )}
                >
                  {enrolled ? 'Already Enrolled' : 'Enroll in Course'}
                </button>
              ) : (
                <button className="w-full py-4 rounded-2xl bg-zinc-900 text-white font-bold text-lg hover:bg-zinc-800 transition-all shadow-sm">
                  Edit Course Content
                </button>
              )}
              <p className="text-center text-xs text-zinc-400">30-day money back guarantee • Lifetime access</p>
            </div>
          </div>
        </div>
      </div>

      {activeAssignment && (
        <SubmissionModal 
          assignmentId={activeAssignment} 
          studentId={user.id} 
          onClose={() => setActiveAssignment(null)} 
        />
      )}
      {gradingAssignment && (
        <GradingModal 
          assignmentId={gradingAssignment} 
          onClose={() => setGradingAssignment(null)} 
        />
      )}
    </div>
  );
};

const Login = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role | ''>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      setError('Please select your role');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.role !== role) {
          setError(`This account is not registered as a ${role.replace('_', ' ')}`);
          setLoading(false);
          return;
        }
        onLogin(data);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
            <GraduationCap className="text-white" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-zinc-900">Learning Management System</h1>
          <p className="text-zinc-500 mt-2">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-xl space-y-5">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 font-medium">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-bold text-zinc-700 mb-2">I am a...</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'student', label: 'Student' },
                { id: 'instructor', label: 'Instructor' },
                { id: 'admin', label: 'Admin' },
                { id: 'content_creator', label: 'Creator' }
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id as Role)}
                  className={cn(
                    "px-3 py-2 text-sm font-medium rounded-xl border transition-all",
                    role === r.id 
                      ? "bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm shadow-emerald-500/10" 
                      : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300"
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-zinc-700 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              placeholder="e.g. sam@eduflow.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-zinc-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              placeholder="••••••••"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-50 mt-2"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <div className="text-center pt-2">
            <p className="text-xs text-zinc-400">Default password: <span className="font-mono">password123</span></p>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-zinc-50 font-sans text-zinc-900">
        <Sidebar user={user} onLogout={() => setUser(null)} />
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Dashboard user={user} />} />
              <Route path="/courses" element={<CourseList user={user} />} />
              <Route path="/courses/:id" element={<CourseDetail user={user} />} />
              <Route path="/courses/new" element={
                (user.role === 'instructor' || user.role === 'admin' || user.role === 'content_creator') 
                  ? <CourseEditor user={user} /> 
                  : <Navigate to="/courses" />
              } />
              <Route path="/users" element={user.role === 'admin' ? <UserManagement /> : <Navigate to="/" />} />
              <Route path="/settings" element={user.role === 'admin' ? <SettingsPage /> : <Navigate to="/" />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
}
