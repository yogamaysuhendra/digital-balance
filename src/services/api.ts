export const API_BASE_URL = "http://localhost/digital-balance-api";

export interface CurrentUser {
  id: number | string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

async function request<T = any>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Respons server tidak valid (${response.status}).`);
  }

  if (!response.ok || (data && data.success === false)) {
    throw new Error(data?.message || data?.error || `Terjadi kesalahan pada server (${response.status}).`);
  }

  return data as T;
}

export async function loginUser(email: string, password: string, role: 'user' | 'admin') {
  return request<{
    success?: boolean;
    message?: string;
    user?: CurrentUser;
    data?: CurrentUser;
  }>('auth.php?action=login', {
    method: 'POST',
    body: JSON.stringify({ email, password, role }),
  });
}

export async function registerUser(name: string, email: string, password: string) {
  return request<{
    success?: boolean;
    message?: string;
    user?: CurrentUser;
    data?: CurrentUser;
  }>('auth.php?action=register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export async function getUserDashboard(userId: number | string) {
  return request<any>(`user_data.php?action=dashboard&user_id=${encodeURIComponent(String(userId))}`, {
    method: 'GET',
  });
}

export async function saveSasAssessment(
  userId: number | string,
  totalScore: number,
  category: string,
  answers: unknown
) {
  return request<any>('user_data.php?action=save_sas', {
    method: 'POST',
    body: JSON.stringify({
      user_id: userId,
      total_score: totalScore,
      category,
      answers,
    }),
  });
}

export async function saveScreenLog(
  userId: number | string,
  logDate: string,
  durationHours: number,
  weekKey?: string
) {
  return request<any>('user_data.php?action=save_log', {
    method: 'POST',
    body: JSON.stringify({
      user_id: userId,
      log_date: logDate,
      duration_hours: durationHours,
      ...(weekKey ? { week_key: weekKey } : {}),
    }),
  });
}

export async function getAdminOverview() {
  return request<any>('admin_data.php?action=overview', {
    method: 'GET',
  });
}

export async function createEducation(payload: Record<string, unknown>) {
  return request<any>('admin_data.php?action=create_education', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteEducation(id: number | string) {
  return request<any>('admin_data.php?action=delete_education', {
    method: 'POST',
    body: JSON.stringify({ id }),
  });
}

export async function completeChallenge(
  userId: number | string,
  challengeId: number | string,
  xpReward: number
) {
  return request<any>('user_data.php?action=complete_challenge', {
    method: 'POST',
    body: JSON.stringify({
      user_id: Number(userId),
      challenge_id: String(challengeId),
      xp_reward: Number(xpReward || 30),
    }),
  });
}

export async function getChallenges() {
  return request<any>('user_data.php?action=challenges', {
    method: 'GET',
  });
}

export async function createChallenge(payload: {
  title: string;
  description: string;
  xp_reward: number;
  target_days: number;
}) {
  return request<any>('admin_data.php?action=create_challenge', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function deleteChallenge(id: number | string) {
  return request<any>('admin_data.php?action=delete_challenge', {
    method: 'POST',
    body: JSON.stringify({ id }),
  });
}

export async function deleteStudent(userId: number | string) {
  return request<any>('admin_data.php?action=delete_student', {
    method: 'POST',
    body: JSON.stringify({ user_id: Number(userId) }),
  });
}
