export type StandardRole = 'SUPER_ADMIN' | 'DIRECTOR' | 'OPERATIONS_MANAGER' | 'TECHNICAL_LEAD' | 'SALES_EXECUTIVE';

export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string; // Standard or custom role name
  isCustomRole?: boolean;
  organization: string;
  department: string;
  assignedModules: string[]; // e.g. ['dashboard', 'quotations', 'projects', 'inventory', 'users']
  createdAt: string;
}

export interface UserCreateInput {
  username: string;
  name: string;
  email: string;
  password: string;
  role: string;
  isCustomRole?: boolean;
  department: string;
  assignedModules: string[];
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ModuleDefinition {
  id: string;
  label: string;
  description: string;
}

export const SYSTEM_MODULES: ModuleDefinition[] = [
  { id: 'dashboard', label: 'Operations Dashboard', description: 'Real-time IT business metrics and activity log' },
  { id: 'quotations', label: 'Quotation Generator', description: 'Commercial client estimates, CCTV & IT tenders' },
  { id: 'delivery', label: 'Delivery Verification', description: 'Box dispatch QR tracking, stock packing & tech delivery confirmation' },
  { id: 'projects', label: 'IT Projects & CCTV', description: 'On-site deployments and infrastructure maintenance' },
  { id: 'inventory', label: 'Hardware & Pricing', description: 'Product database, unit costs, and stock catalog' },
  { id: 'users', label: 'Staff & Role Management', description: 'Create internal users, assign roles and module permissions' },
];
