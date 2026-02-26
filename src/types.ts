export type Role = 'admin' | 'instructor' | 'student' | 'content_creator';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  instructor_id: number;
  instructor_name?: string;
  status: 'draft' | 'published';
}

export interface Assignment {
  id: number;
  course_id: number;
  title: string;
  description: string;
}

export interface Enrollment {
  id: number;
  user_id: number;
  course_id: number;
  progress: number;
  title?: string;
  description?: string;
}
