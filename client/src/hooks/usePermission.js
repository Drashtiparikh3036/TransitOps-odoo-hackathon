import { useCallback } from 'react';
import { useAuth } from './useAuth.js';
import { hasPermission, hasAnyPermission, hasAllPermissions } from '../utils/permissions.js';
export const usePermission = () => { const { user } = useAuth(); const can = useCallback((p) => hasPermission(user, p), [user]); const canAny = useCallback((ps) => hasAnyPermission(user, ps), [user]); const canAll = useCallback((ps) => hasAllPermissions(user, ps), [user]); return { can, canAny, canAll }; };
