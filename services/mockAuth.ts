
import { User } from '../types';
import { getUsers, saveUser, getUserByEmail, checkPassword, updateUserPassword } from './storage';

export const mockLogin = async (email: string, password: string): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = getUserByEmail(email);
      if (user) {
        if (checkPassword(email, password)) {
            resolve(user);
        } else {
            reject(new Error("Invalid password"));
        }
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
      
      // Save user profile
      saveUser(newUser);
      // Save user password
      updateUserPassword(email, password);
      
      resolve(newUser);
    }, 800);
  });
};

export const mockLogout = async (): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), 500);
  });
};
