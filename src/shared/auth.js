/**
 * Auth configuration for fixed credentials and role-based access.
 * Manager-employee mapping for shift visibility.
 */

const STORAGE_KEY = 'shift_user';

/** Fixed credentials: username -> { id, role, managedEmployeeIds } */
/** Manager1: 2 employees. Manager2: 3 employees. */
export const CREDENTIALS = {
  manager1: { password: '123', id: 'manager1', role: 'manager', managedEmployeeIds: ['employee1', 'employee2'] },
  manager2: { password: '123', id: 'manager2', role: 'manager', managedEmployeeIds: ['employee3', 'employee4', 'employee5'] },
  employee1: { password: '123', id: 'employee1', role: 'employee', managedEmployeeIds: [] },
  employee2: { password: '123', id: 'employee2', role: 'employee', managedEmployeeIds: [] },
  employee3: { password: '123', id: 'employee3', role: 'employee', managedEmployeeIds: [] },
  employee4: { password: '123', id: 'employee4', role: 'employee', managedEmployeeIds: [] },
  employee5: { password: '123', id: 'employee5', role: 'employee', managedEmployeeIds: [] },
};

export function login(username, password) {
  const normalized = (username || '').trim().toLowerCase();
  const cred = CREDENTIALS[normalized];
  if (!cred || cred.password !== password) return null;
  const user = { id: cred.id, role: cred.role, managedEmployeeIds: cred.managedEmployeeIds || [] };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    return user;
  } catch {
    return user;
  }
}

export function logout() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return !!getStoredUser();
}
