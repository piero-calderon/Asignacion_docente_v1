export type UserRole = 'academic_head' | 'admin' | 'teacher';

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  /** Token simulado — se reemplazará por JWT real. */
  token?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
