
import { User } from '../types';
import { getUsers, saveUser, getUserByEmail } from './storage';

export const mockLogin = async (email: string, password: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = getUserByEmail(email);
      if (user) {
        // In a real app, we would check password hash here.
        // For this demo, we accept any password as long as the email exists.
        resolve(user);
      } else {
        reject(new Error("User not found or invalid credentials"));
      }
    }, 800);
  });
};

export const mockSignup = async (email: string, password: string, name: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const existing = getUserByEmail(email);
      if (existing) {
        reject(new Error("Email already in use. Please login."));
        return;
      }
      
      const newUser: User = {
        id: `u_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        name,
        email,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
        rating: 0,
        gamesPlayed: 0,
        gamesHosted: 0,
        isHostVerified: false,
        accountStatus: 'active',
        subscriptions: { hosts: [], districts: [] }
      };
      
      // Save directly to storage
      saveUser(newUser);
      
      resolve(newUser);
    }, 800);
  });
};

export const mockLogout = async (): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 500);
  });
};
