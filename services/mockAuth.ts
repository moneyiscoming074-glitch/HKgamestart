
import { User } from '../types';

// Mock User Data
const MOCK_USER_DB: User = {
  id: 'user_12345',
  name: 'Jason Chan',
  email: 'jason@example.com',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jason',
  rating: 4.5,
  gamesPlayed: 8,
  gamesHosted: 1,
  isHostVerified: false
};

export const mockLogin = async (email: string, password: string): Promise<User> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(MOCK_USER_DB);
    }, 800); // Simulate network delay
  });
};

export const mockSignup = async (email: string, password: string, name: string): Promise<User> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ...MOCK_USER_DB,
        email,
        name,
        id: `user_${Math.random().toString(36).substr(2, 9)}`
      });
    }, 800);
  });
};

export const mockLogout = async (): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 500);
  });
};
