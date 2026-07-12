import { ROLE_PERMISSIONS } from '../constants/permissions.js';

/**
 * Check if a user has a specific permission
 */
export const hasPermission = (user, permission) => {
  if (!user || !user.role) return false;
  const rolePerms = ROLE_PERMISSIONS[user.role] || [];
  return rolePerms.includes(permission);
};

/**
 * Check if a user has ANY of the given permissions
 */
export const hasAnyPermission = (user, permissions) => {
  return permissions.some(p => hasPermission(user, p));
};

/**
 * Check if a user has ALL of the given permissions
 */
export const hasAllPermissions = (user, permissions) => {
  return permissions.every(p => hasPermission(user, p));
};

/**
 * Filter menu items based on user permissions
 */
export const filterMenuByPermission = (menuItems, user) => {
  return menuItems.filter(item => {
    if (!item.permission) return true;
    return hasPermission(user, item.permission);
  });
};
