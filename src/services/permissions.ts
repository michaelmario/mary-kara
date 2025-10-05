import { UserRole } from '../stores/user';

// Define permission types
export const Permission = {
  CREATE_PLAYLIST: 'create_playlist',
  EDIT_PLAYLIST: 'edit_playlist',
  DELETE_PLAYLIST: 'delete_playlist',
  MANAGE_USERS: 'manage_users',
  MANAGE_ROLES: 'manage_roles',
  ACCESS_ADMIN: 'access_admin'
} as const;

// Role-based permission mapping
const rolePermissions = {
  [UserRole.STANDARD]: [],
  [UserRole.ADMIN]: [
    Permission.CREATE_PLAYLIST,
    Permission.EDIT_PLAYLIST,
    Permission.DELETE_PLAYLIST,
    Permission.ACCESS_ADMIN
  ],
  [UserRole.SUPER_ADMIN]: [
    Permission.CREATE_PLAYLIST,
    Permission.EDIT_PLAYLIST,
    Permission.DELETE_PLAYLIST,
    Permission.MANAGE_USERS,
    Permission.MANAGE_ROLES,
    Permission.ACCESS_ADMIN
  ]
};

/**
 * Check if a role has a specific permission
 * @param role User role
 * @param permission Permission to check
 * @returns Boolean indicating if the role has the permission
 */
export function hasPermission(role: string, permission: typeof Permission[keyof typeof Permission]): boolean {
  if (!role || !rolePermissions[role]) {
    return false;
  }
  
  return rolePermissions[role].includes(permission);
}

/**
 * Get all permissions for a role
 * @param role User role
 * @returns Array of permissions
 */
export function getPermissionsForRole(role: string): Array<typeof Permission[keyof typeof Permission]> {
  if (!role || !rolePermissions[role]) {
    return [];
  }
  
  return [...rolePermissions[role]];
}

/**
 * Check if a user can create playlists
 * @param role User role
 * @returns Boolean indicating if the user can create playlists
 */
export function canCreatePlaylists(role: string): boolean {
  return hasPermission(role, Permission.CREATE_PLAYLIST);
}

/**
 * Check if a user can access admin panel
 * @param role User role
 * @returns Boolean indicating if the user can access admin panel
 */
export function canAccessAdmin(role: string): boolean {
  return hasPermission(role, Permission.ACCESS_ADMIN);
}

/**
 * Check if a user can manage other users' roles
 * @param role User role
 * @returns Boolean indicating if the user can manage roles
 */
export function canManageRoles(role: string): boolean {
  return hasPermission(role, Permission.MANAGE_ROLES);
}