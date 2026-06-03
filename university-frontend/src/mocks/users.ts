import type { User } from '../types';

export type MockUser = User & {
  password: string;
};

export const mockUsers: MockUser[] = [
  {
    id: 'user-001',
    username: 'amache',
    password: '123456',
    fullName: 'Ana Mache',
    email: 'amache@universidad.edu',
    role: 'academic_head',
    token: 'mock-token-amache',
  },
  {
    id: 'user-002',
    username: 'nicho',
    password: '123456',
    fullName: 'Nicolás Chocano',
    email: 'nicho@universidad.edu',
    role: 'academic_head',
    token: 'mock-token-nicho',
  },
];
