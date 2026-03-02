/**
 * Current user context. Loaded from localStorage after login.
 * Manager: sees own shifts + managed employees' shifts.
 * Employee: sees only own shifts.
 */
import { getStoredUser } from './auth';

export function getCurrentUser() {
  const user = getStoredUser();
  if (user) return user;
  return null;
}
