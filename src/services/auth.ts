export type UserRole = 'user' | 'admin';

export interface LocalAccount {
  name: string;
  email: string;
  passwordHash: string;
  role: 'user';
}

const ACCOUNTS_KEY = 'digital_balance_accounts';

// Akun admin demo untuk pengujian lokal. Ganti dengan autentikasi server/Supabase
// sebelum website dipublikasikan agar kredensial tidak berada di sisi browser.
export const DEMO_ADMIN = {
  email: 'admin@digitalbalance.id',
  password: 'Admin123!',
};

function getAccounts(): LocalAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function registerUser(name: string, email: string, password: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = getAccounts();
  if (normalizedEmail === DEMO_ADMIN.email || accounts.some((account) => account.email === normalizedEmail)) {
    throw new Error('Email sudah terdaftar. Silakan gunakan email lain atau masuk.');
  }
  accounts.push({ name: name.trim(), email: normalizedEmail, passwordHash: await hashPassword(password), role: 'user' });
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function login(email: string, password: string, role: UserRole): Promise<{name: string; email: string}> {
  const normalizedEmail = email.trim().toLowerCase();

  if (role === 'admin') {
    if (normalizedEmail !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) {
      throw new Error('Email atau password Admin tidak sesuai.');
    }
    const profile = { name: 'Administrator', email: DEMO_ADMIN.email };
    setSession(profile, 'admin');
    return profile;
  }

  const account = getAccounts().find((item) => item.email === normalizedEmail);
  if (!account || account.passwordHash !== await hashPassword(password)) {
    throw new Error('Email atau password User tidak sesuai. Jika belum memiliki akun, silakan daftar.');
  }
  const profile = { name: account.name, email: account.email };
  setSession(profile, 'user');
  return profile;
}

function setSession(profile: {name: string; email: string}, role: UserRole) {
  localStorage.setItem('user_name', profile.name);
  localStorage.setItem('user_email', profile.email);
  localStorage.setItem('user_role', role);
  localStorage.setItem('digital_balance_logged_in', 'true');
}

export function logout() {
  ['user_name', 'user_email', 'user_role', 'digital_balance_logged_in'].forEach((key) => localStorage.removeItem(key));
}

export function getCurrentRole(): UserRole | null {
  if (localStorage.getItem('digital_balance_logged_in') !== 'true') return null;
  const role = localStorage.getItem('user_role');
  return role === 'admin' || role === 'user' ? role : null;
}
