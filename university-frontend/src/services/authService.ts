import { mockUsers } from '../mocks/users';
import type { AuthResponse, LoginCredentials, User } from '../types';

const stripPassword = (user: (typeof mockUsers)[number]): User => {
  const { password: _password, ...safeUser } = user;
  return safeUser;
};

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const user = mockUsers.find(
      (item) =>
        item.username === credentials.username &&
        item.password === credentials.password
    );

    if (!user) {
      return Promise.reject(new Error('Usuario o contraseña inválidos.'));
    }

    const safeUser = stripPassword(user);

    return Promise.resolve({
      user: safeUser,
      token: safeUser.token ?? `mock-token-${safeUser.id}`,
    });
  },

  async logout(): Promise<void> {
    return Promise.resolve();
  },
};
