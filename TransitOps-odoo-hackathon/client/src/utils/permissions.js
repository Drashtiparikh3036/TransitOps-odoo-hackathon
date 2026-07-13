export function hasPermission(user, permission) {
  if (!permission) return true;
  if (!user) return false;

  const roles = user.roles || (user.role ? [user.role] : []);
  if (roles.includes('super_admin') || roles.includes('admin')) {
    return true;
  }

  const permissions = user.permissions || [];
  return permissions.includes(permission);
}

export function hasAnyPermission(user, permissionsList) {
  if (!permissionsList || permissionsList.length === 0) return true;
  if (!user) return false;

  const roles = user.roles || (user.role ? [user.role] : []);
  if (roles.includes('super_admin') || roles.includes('admin')) {
    return true;
  }

  return permissionsList.some(p => hasPermission(user, p));
}

export function hasAllPermissions(user, permissionsList) {
  if (!permissionsList || permissionsList.length === 0) return true;
  if (!user) return false;

  const roles = user.roles || (user.role ? [user.role] : []);
  if (roles.includes('super_admin') || roles.includes('admin')) {
    return true;
  }

  return permissionsList.every(p => hasPermission(user, p));
}

export function filterMenuByPermission(menuItems, user) {
  if (!menuItems) return [];
  
  return menuItems
    .filter(item => {
      // Check if user has permission for the top-level menu item
      if (item.permission && !hasPermission(user, item.permission)) {
        return false;
      }
      return true;
    })
    .map(item => {
      // Recursively filter children
      if (item.children && item.children.length > 0) {
        const filteredChildren = item.children.filter(child => {
          if (child.permission && !hasPermission(user, child.permission)) {
            return false;
          }
          return true;
        });
        
        return {
          ...item,
          children: filteredChildren
        };
      }
      return item;
    })
    // Hide parent items that have children in configuration, but all children were filtered out
    .filter(item => {
      if (item.children && item.children.length === 0 && MENU_ITEMS_WITH_CHILDREN.includes(item.id)) {
        return false;
      }
      return true;
    });
}

// Track which items had children originally to avoid hiding items that never had children
const MENU_ITEMS_WITH_CHILDREN = ['vehicles', 'drivers', 'trips', 'fuel', 'expenses', 'maintenance', 'settings-group'];
