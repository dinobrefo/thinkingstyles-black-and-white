import { User, Assessment, Reflection } from '../types';

const STORAGE_KEYS = {
  CURRENT_USER: 'ts_current_user',
  USERS: 'ts_users',
  ASSESSMENTS: 'ts_assessments',
  REFLECTIONS: 'ts_reflections',
};

// User management
export function saveCurrentUser(user: User | null) {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

export function getCurrentUser(): User | null {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
}

export function getAllUsers(): User[] {
  const data = localStorage.getItem(STORAGE_KEYS.USERS);
  return data ? JSON.parse(data) : [];
}

export function saveUser(user: User) {
  const users = getAllUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function findUserByEmail(email: string): User | undefined {
  const users = getAllUsers();
  return users.find(u => u.email === email);
}

// Assessment management
export function getAllAssessments(): Assessment[] {
  const data = localStorage.getItem(STORAGE_KEYS.ASSESSMENTS);
  return data ? JSON.parse(data) : [];
}

export function saveAssessment(assessment: Assessment) {
  const assessments = getAllAssessments();
  assessments.push(assessment);
  localStorage.setItem(STORAGE_KEYS.ASSESSMENTS, JSON.stringify(assessments));
}

export function getUserAssessments(userId: string): Assessment[] {
  const assessments = getAllAssessments();
  return assessments.filter(a => a.userId === userId);
}

export function getAssessmentById(id: string): Assessment | undefined {
  const assessments = getAllAssessments();
  return assessments.find(a => a.id === id);
}

// Reflection management
export function getAllReflections(): Reflection[] {
  const data = localStorage.getItem(STORAGE_KEYS.REFLECTIONS);
  return data ? JSON.parse(data) : [];
}

export function saveReflection(reflection: Reflection) {
  const reflections = getAllReflections();
  reflections.push(reflection);
  localStorage.setItem(STORAGE_KEYS.REFLECTIONS, JSON.stringify(reflections));
}

export function getUserReflections(userId: string): Reflection[] {
  const reflections = getAllReflections();
  return reflections.filter(r => r.userId === userId);
}

export function getReflectionsByAssessment(assessmentId: string): Reflection[] {
  const reflections = getAllReflections();
  return reflections.filter(r => r.assessmentId === assessmentId);
}

// Helper to generate unique IDs
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Initialize demo data
export function initializeDemoData() {
  const users = getAllUsers();
  if (users.length === 0) {
    // Create demo users
    const demoUsers: User[] = [
      {
        id: 'demo-student-1',
        email: 'student@demo.com',
        name: 'Kofi Mensah',
        phone: '+233 24 123 4567',
        school: 'Accra Academy',
        role: 'student',
        educationLevel: 'SHS',
        age: 16,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'demo-teacher-1',
        email: 'teacher@demo.com',
        name: 'Mrs. Ama Owusu',
        phone: '+233 20 987 6543',
        school: 'Accra Academy',
        role: 'teacher',
        students: ['demo-student-1'],
        createdAt: new Date().toISOString(),
      },
      {
        id: 'demo-parent-1',
        email: 'parent@demo.com',
        name: 'Mr. Kwame Mensah',
        phone: '+233 27 555 1234',
        school: 'Accra Academy',
        role: 'parent',
        students: ['demo-student-1'],
        createdAt: new Date().toISOString(),
      },
    ];
    
    demoUsers.forEach(saveUser);
  }
}
