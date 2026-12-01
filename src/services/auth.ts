import {
  type CurrentUser,
  loginUser as loginUserApi,
  registerUser as registerUserApi,
} from './api';

export type UserRole = 'user' | 'admin';

const CURRENT_USER_KEY = 'currentUser';

export function getCurrentUser(): CurrentUser | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.id && parsed.email && (parsed.role === 'user' || parsed.role === 'admin')) {
      return parsed as CurrentUser;
    }
    return null;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: CurrentUser) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  // Kompatibilitas untuk komponen UI yang masih membaca key individual
  localStorage.setItem('user_name', user.name);
  localStorage.setItem('user_email', user.email);
  localStorage.setItem('user_role', user.role);
  localStorage.setItem('digital_balance_logged_in', 'true');
}

export async function registerUser(name: string, email: string, password: string): Promise<CurrentUser> {
  const res = await registerUserApi(name.trim(), email.trim().toLowerCase(), password);
  const userData = res.user || res.data;
  if (userData && userData.id) {
    const currentUser: CurrentUser = {
      id: userData.id,
      name: userData.name || name.trim(),
      email: userData.email || email.trim().toLowerCase(),
      role: userData.role || 'user',
    };
    setCurrentUser(currentUser);
    return currentUser;
  }
  return await login(email, password, 'user');
}

export async function login(email: string, password: string, role: UserRole): Promise<CurrentUser> {
  const res = await loginUserApi(email.trim().toLowerCase(), password, role);
  const userData = res.user || res.data;
  if (!userData || !userData.id) {
    throw new Error(res.message || 'Data pengguna tidak ditemukan dari server.');
  }
  const currentUser: CurrentUser = {
    id: userData.id,
    name: userData.name || (role === 'admin' ? 'Administrator' : email.split('@')[0] || 'User'),
    email: userData.email || email.trim().toLowerCase(),
    role: userData.role || role,
  };
  setCurrentUser(currentUser);
  return currentUser;
}

export function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
  ['user_name', 'user_email', 'user_role', 'digital_balance_logged_in'].forEach((key) =>
    localStorage.removeItem(key)
  );
}

export function getCurrentRole(): UserRole | null {
  const user = getCurrentUser();
  if (user) return user.role;
  if (localStorage.getItem('digital_balance_logged_in') !== 'true') return null;
  const role = localStorage.getItem('user_role');
  return role === 'admin' || role === 'user' ? role : null;
}
