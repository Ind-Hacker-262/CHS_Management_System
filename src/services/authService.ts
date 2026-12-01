import type { User, UserCreateInput, AuthResponse } from '../types/auth';
import { supabase } from '../lib/supabase';

/**
 * AUTHENTICATION & USER MANAGEMENT SERVICE
 * 
 * Features:
 * - Master Admin Account: Darshan262 / 9663520153@Dk
 * - No dummy accounts
 * - Dynamic User Creation with standard or custom roles
 * - Module assignment per user
 * - Anti-brute force rate limiting
 * - Persistent storage in localStorage
 */

interface StoredAccount {
  user: User;
  passwordHash: string; // Plaintext or encoded for client mock
}

const STORAGE_KEY_TOKEN = 'chs_auth_token';
const STORAGE_KEY_CURRENT_USER = 'chs_auth_user';
const STORAGE_KEY_USERS_DB = 'chs_users_db';
const STORAGE_KEY_LOCKOUT = 'chs_auth_lockout_until';
const STORAGE_KEY_FAILS = 'chs_auth_failed_attempts';

const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

// Master Admin Seed
const MASTER_ADMIN: StoredAccount = {
  user: {
    id: 'usr_admin_master',
    username: 'Darshan262',
    name: 'Darshan',
    email: 'darshan@chs-itsolutions.com',
    role: 'SUPER_ADMIN',
    isCustomRole: false,
    organization: 'CHS IT Solutions',
    department: 'Executive Management',
    assignedModules: ['dashboard', 'quotations', 'delivery', 'projects', 'inventory', 'users'],
    createdAt: '2026-11-10T22:50:00.000Z',
  },
  passwordHash: '9663520153@Dk',
};

// Initialize DB in localStorage
function initializeUsersDB(): StoredAccount[] {
  const existing = localStorage.getItem(STORAGE_KEY_USERS_DB);
  if (!existing) {
    const initial: StoredAccount[] = [MASTER_ADMIN];
    localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(existing) as StoredAccount[];
    // Ensure master admin is present and has correct credentials
    const adminIndex = parsed.findIndex(
      (a) => a.user.username.toLowerCase() === MASTER_ADMIN.user.username.toLowerCase()
    );
    if (adminIndex === -1) {
      parsed.unshift(MASTER_ADMIN);
      localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(parsed));
    } else {
      // Update admin credentials in case of updates
      parsed[adminIndex].passwordHash = MASTER_ADMIN.passwordHash;
      parsed[adminIndex].user.assignedModules = MASTER_ADMIN.user.assignedModules;
      parsed[adminIndex].user.role = MASTER_ADMIN.user.role;
      localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    const reset: StoredAccount[] = [MASTER_ADMIN];
    localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(reset));
    return reset;
  }
}

export const authService = {
  getLockoutRemainingSeconds(): number {
    const lockoutUntil = localStorage.getItem(STORAGE_KEY_LOCKOUT);
    if (!lockoutUntil) return 0;
    const diff = Math.ceil((parseInt(lockoutUntil, 10) - Date.now()) / 1000);
    if (diff <= 0) {
      localStorage.removeItem(STORAGE_KEY_LOCKOUT);
      localStorage.removeItem(STORAGE_KEY_FAILS);
      return 0;
    }
    return diff;
  },

  async login(usernameOrEmail: string, password: string): Promise<AuthResponse> {
    const remainingSeconds = this.getLockoutRemainingSeconds();
    if (remainingSeconds > 0) {
      throw new Error(`Security Lockout Active: Too many failed attempts. Please wait ${remainingSeconds} seconds.`);
    }

    // Realistic verification delay
    await new Promise((resolve) => setTimeout(resolve, 550));

    const cleanInput = usernameOrEmail.trim().toLowerCase();
    const cleanPass = password.trim();

    if (supabase) {
      await this.fetchUsers();
    }

    const accounts = initializeUsersDB();
    const match = accounts.find(
      (acc) =>
        (acc.user.username.toLowerCase() === cleanInput ||
         acc.user.email.toLowerCase() === cleanInput) &&
        acc.passwordHash === cleanPass
    );

    if (!match) {
      const currentFails = parseInt(localStorage.getItem(STORAGE_KEY_FAILS) || '0', 10) + 1;
      localStorage.setItem(STORAGE_KEY_FAILS, currentFails.toString());

      if (currentFails >= MAX_ATTEMPTS) {
        const lockoutTime = Date.now() + LOCKOUT_SECONDS * 1000;
        localStorage.setItem(STORAGE_KEY_LOCKOUT, lockoutTime.toString());
        throw new Error(`Security Threshold Exceeded: Temporarily locked for ${LOCKOUT_SECONDS} seconds.`);
      }

      const remainingTries = MAX_ATTEMPTS - currentFails;
      throw new Error(`Invalid username or password. ${remainingTries} attempt${remainingTries === 1 ? '' : 's'} remaining.`);
    }

    localStorage.removeItem(STORAGE_KEY_FAILS);
    localStorage.removeItem(STORAGE_KEY_LOCKOUT);

    const sessionPayload = {
      sub: match.user.id,
      username: match.user.username,
      role: match.user.role,
      exp: Date.now() + 1000 * 60 * 60 * 12,
      iss: 'CHS-IT-Solutions-Auth-Engine',
    };
    const token = `chs_jwt_${btoa(JSON.stringify(sessionPayload))}`;

    localStorage.setItem(STORAGE_KEY_TOKEN, token);
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(match.user));

    return {
      user: match.user,
      token,
    };
  },

  getCurrentUser(): User | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
      const token = localStorage.getItem(STORAGE_KEY_TOKEN);
      if (!stored || !token) return null;
      return JSON.parse(stored) as User;
    } catch {
      return null;
    }
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
  },

  async fetchUsers(): Promise<User[]> {
    if (!supabase) return this.getUsers();
    const { data, error } = await supabase
      .from('app_users')
      .select('id, username, name, email, role, is_custom_role, organization, department, assigned_modules, password_hash, created_at')
      .order('created_at', { ascending: true });
    if (error || !data || data.length === 0) {
      return this.getUsers();
    }
    const accounts: StoredAccount[] = data.map((row) => ({
      user: {
        id: row.id,
        username: row.username,
        name: row.name,
        email: row.email,
        role: row.role,
        isCustomRole: Boolean(row.is_custom_role),
        organization: row.organization,
        department: row.department,
        assignedModules: Array.isArray(row.assigned_modules) ? row.assigned_modules : ['dashboard'],
        createdAt: row.created_at,
      },
      passwordHash: row.password_hash,
    }));
    localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(accounts));
    return accounts.map((a) => a.user);
  },

  /**
   * Retrieves all registered users (for Admin User Management)
   */
  getUsers(): User[] {
    const accounts = initializeUsersDB();
    return accounts.map((a) => a.user);
  },

  /**
   * Creates a new staff user with custom/standard role and assigned modules
   */
  async createUser(input: UserCreateInput): Promise<User> {
    const accounts = initializeUsersDB();
    const cleanUsername = input.username.trim();
    const cleanEmail = input.email.trim();

    if (!cleanUsername) throw new Error('Username is required.');
    if (!input.password || input.password.length < 6) throw new Error('Password must be at least 6 characters.');
    if (!input.role) throw new Error('Role is required.');

    // Check duplicate username or email
    const duplicate = accounts.find(
      (a) =>
        a.user.username.toLowerCase() === cleanUsername.toLowerCase() ||
        (cleanEmail && a.user.email.toLowerCase() === cleanEmail.toLowerCase())
    );

    if (duplicate) {
      throw new Error(`A user with username "${cleanUsername}" or email "${cleanEmail}" already exists.`);
    }

    const newUser: User = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      username: cleanUsername,
      name: input.name.trim() || cleanUsername,
      email: cleanEmail || `${cleanUsername.toLowerCase()}@chs-itsolutions.com`,
      role: input.role.trim(),
      isCustomRole: !!input.isCustomRole,
      organization: 'CHS IT Solutions',
      department: input.department.trim() || 'General Operations',
      assignedModules: input.assignedModules.length > 0 ? input.assignedModules : ['dashboard'],
      createdAt: new Date().toISOString(),
    };

    const newAccount: StoredAccount = {
      user: newUser,
      passwordHash: input.password.trim(),
    };

    if (supabase) {
      const { error } = await supabase.from('app_users').insert({
        id: newUser.id,
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        is_custom_role: newUser.isCustomRole,
        organization: newUser.organization,
        department: newUser.department,
        assigned_modules: newUser.assignedModules,
        password_hash: newAccount.passwordHash,
        created_at: newUser.createdAt,
      });
      if (error) throw new Error(`Failed to create user in database: ${error.message}`);
    }
    accounts.push(newAccount);
    localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(accounts));
    return newUser;
  },

  /**
   * Updates assigned modules for an existing user
   */
  async updateUserModules(userId: string, assignedModules: string[]): Promise<User> {
    const accounts = initializeUsersDB();
    const index = accounts.findIndex((a) => a.user.id === userId);
    if (index < 0) throw new Error('User not found.');

    const cleanModules = Array.from(new Set(['dashboard', ...assignedModules]));
    if (supabase) {
      const { error } = await supabase
        .from('app_users')
        .update({ assigned_modules: cleanModules })
        .eq('id', userId);
      if (error) throw new Error(`Failed to update user modules: ${error.message}`);
    }

    accounts[index].user = { ...accounts[index].user, assignedModules: cleanModules };
    localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(accounts));
    const current = this.getCurrentUser();
    if (current?.id === userId) {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(accounts[index].user));
    }
    return accounts[index].user;
  },

  /**
   * Deletes a user by ID (Master admin is protected)
   */
  async deleteUser(userId: string): Promise<void> {
    if (userId === MASTER_ADMIN.user.id) {
      throw new Error('The master administrator account (Darshan262) cannot be deleted.');
    }

    if (supabase) {
      const { error } = await supabase.from('app_users').delete().eq('id', userId);
      if (error) throw new Error(`Failed to delete user from database: ${error.message}`);
    }

    const accounts = initializeUsersDB();
    const filtered = accounts.filter((a) => a.user.id !== userId);
    localStorage.setItem(STORAGE_KEY_USERS_DB, JSON.stringify(filtered));

    // If the currently logged in user deleted their own account
    const current = this.getCurrentUser();
    if (current?.id === userId) {
      this.logout();
    }
  },
};
