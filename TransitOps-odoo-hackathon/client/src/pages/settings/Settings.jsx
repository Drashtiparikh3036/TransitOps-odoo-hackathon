import { useState, useEffect, useCallback, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Settings as SettingsIcon, Users, Building, Shield, Bell, Palette, ShieldAlert, Trash2, Edit, Save } from 'lucide-react';
import { userApi } from '../../api/user.api.js';
import { usePermission } from '../../hooks/usePermission.js';
import { useNotification } from '../../hooks/useNotification.js';
import { PERMISSIONS } from '../../constants/permissions.js';
import { ThemeContext } from '../../context/ThemeContext.jsx';

import Button from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import Table from '../../components/common/Table.jsx';
import Select from '../../components/common/Select.jsx';
import Input from '../../components/common/Input.jsx';
import Checkbox from '../../components/common/Checkbox.jsx';
import PageLoader from '../../components/common/PageLoader.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';

const ROLES_LIST = [
  { value: '1', label: 'Administrator' },
  { value: '2', label: 'Manager' },
  { value: '3', label: 'Dispatcher / Operator' },
];

const ROLE_PERMISSIONS_MATRIX = [
  { role: 'Administrator', desc: 'Full root access to all modules and configurations.', perms: ['All Perms (Vehicle.*, Driver.*, Trip.*, Fuel.*, Expense.*, Maintenance.*, User.*, Role.*)'] },
  { role: 'Manager', desc: 'Fleet operations management and financial expense approvals.', perms: ['Vehicle.Read', 'Vehicle.Update', 'Driver.Read', 'Driver.Update', 'Trip.Read', 'Trip.Update', 'Trip.Complete', 'Fuel.Read', 'Expense.Read', 'Expense.Approve', 'Expense.Reject', 'Maintenance.Read', 'Maintenance.Update'] },
  { role: 'Dispatcher / Operator', desc: 'Day-to-day transit dispatcher allocating trips.', perms: ['Vehicle.Read', 'Driver.Read', 'Trip.Read', 'Trip.Dispatch', 'Fuel.Read', 'Fuel.Create', 'Expense.Read', 'Expense.Create', 'Maintenance.Read', 'Maintenance.Create'] },
];

export default function Settings() {
  const { can } = usePermission();
  const { notifySuccess, notifyError } = useNotification();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, setDark, setLight } = useContext(ThemeContext);

  // Active Tab determined by URL route
  const getActiveTabFromPath = () => {
    const path = location.pathname;
    if (path.includes('/company')) return 'company';
    if (path.includes('/roles')) return 'roles';
    if (path.includes('/notifications')) return 'notifications';
    if (path.includes('/theme')) return 'theme';
    return 'users'; // default
  };

  const activeTab = getActiveTabFromPath();
  const handleTabChange = (tabName) => {
    navigate(`/settings/${tabName}`);
  };

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Role Assignment Modals
  const [roleModal, setRoleModal] = useState({ isOpen: false, userId: null, currentRoleId: '' });
  const [deleteDialog, setDeleteDialog] = useState({ isOpen: false, id: null });
  const [actionLoading, setActionLoading] = useState(false);

  // Preferences form state
  const [companyName, setCompanyName] = useState('TransitOps Logistics');
  const [timezone, setTimezone] = useState('UTC');
  const [currency, setCurrency] = useState('USD');

  // Notifications toggles
  const [notifyTripDispatch, setNotifyTripDispatch] = useState(true);
  const [notifyMaintenanceOverdue, setNotifyMaintenanceOverdue] = useState(true);
  const [notifyExpenseLogged, setNotifyExpenseLogged] = useState(false);

  // Theme selection
  const [themeMode, setThemeMode] = useState(theme);

  useEffect(() => {
    setThemeMode(theme);
  }, [theme]);

  const fetchUsers = useCallback(async () => {
    if (!can(PERMISSIONS.USER_LIST)) return;
    try {
      setIsLoading(true);
      const res = await userApi.list({ limit: 100 });
      setUsers(res.data.data || []);
    } catch (err) {
      notifyError('Failed to fetch user accounts');
    } finally {
      setIsLoading(false);
    }
  }, [can, notifyError]);

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab, fetchUsers]);

  const handleRoleChangeSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await userApi.assignRole(roleModal.userId, Number(roleModal.currentRoleId));
      notifySuccess('User role reassigned successfully');
      setRoleModal({ isOpen: false, userId: null, currentRoleId: '' });
      fetchUsers();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to update user role');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    try {
      setActionLoading(true);
      await userApi.delete(deleteDialog.id);
      notifySuccess('User account removed');
      setDeleteDialog({ isOpen: false, id: null });
      fetchUsers();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to delete user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSavePreferences = (e) => {
    e.preventDefault();
    notifySuccess('Company preferences updated');
  };

  const handleSaveNotifications = (e) => {
    e.preventDefault();
    notifySuccess('Notification routing alerts saved');
  };

  const handleSaveTheme = (e) => {
    e.preventDefault();
    if (themeMode === 'dark') {
      setDark();
    } else {
      setLight();
    }
    notifySuccess('UI theme configuration loaded');
  };

  const userColumns = [
    { 
      key: 'name', 
      label: 'User Name',
      render: (_, row) => `${row.firstName || row.first_name || ''} ${row.lastName || row.last_name || ''}`
    },
    { key: 'email', label: 'Email' },
    { 
      key: 'role', 
      label: 'Assigned Role',
      render: (_, row) => {
        const role = row.roles?.[0]?.name || row.role || 'Operator';
        return <span className="capitalize font-semibold text-slate-700 dark:text-slate-200">{role}</span>;
      }
    },
    {
      key: 'actions',
      label: '',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-2">
          {can(PERMISSIONS.ROLE_ASSIGN) && (
            <Button 
              variant="outline" 
              size="sm" 
              leftIcon={<Edit size={14} />}
              onClick={() => setRoleModal({ isOpen: true, userId: row.id, currentRoleId: String(row.roles?.[0]?.id || '3') })}
            >
              Role
            </Button>
          )}
          {can(PERMISSIONS.USER_DELETE) && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-red-500 hover:bg-red-50"
              onClick={() => setDeleteDialog({ isOpen: true, id: row.id })}
            >
              <Trash2 size={16} />
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="text-blue-600 animate-spin-slow" />
          Settings Configuration Dashboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage system parameters, configure company brand details, and define accessibility controls
        </p>
      </div>

      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 overflow-x-auto pb-1">
        <button
          onClick={() => handleTabChange('users')}
          className={`pb-3 text-sm font-semibold border-b-2 px-1 transition-colors flex items-center gap-1.5 whitespace-nowrap
            ${activeTab === 'users' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}
          `}
        >
          <Users size={16} />
          User Accounts
        </button>
        <button
          onClick={() => handleTabChange('company')}
          className={`pb-3 text-sm font-semibold border-b-2 px-1 transition-colors flex items-center gap-1.5 whitespace-nowrap
            ${activeTab === 'company' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}
          `}
        >
          <Building size={16} />
          Company Info
        </button>
        <button
          onClick={() => handleTabChange('roles')}
          className={`pb-3 text-sm font-semibold border-b-2 px-1 transition-colors flex items-center gap-1.5 whitespace-nowrap
            ${activeTab === 'roles' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}
          `}
        >
          <Shield size={16} />
          Roles & RBAC
        </button>
        <button
          onClick={() => handleTabChange('notifications')}
          className={`pb-3 text-sm font-semibold border-b-2 px-1 transition-colors flex items-center gap-1.5 whitespace-nowrap
            ${activeTab === 'notifications' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}
          `}
        >
          <Bell size={16} />
          Notifications
        </button>
        <button
          onClick={() => handleTabChange('theme')}
          className={`pb-3 text-sm font-semibold border-b-2 px-1 transition-colors flex items-center gap-1.5 whitespace-nowrap
            ${activeTab === 'theme' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}
          `}
        >
          <Palette size={16} />
          Preferences
        </button>
      </div>

      <div className="space-y-6">
        {activeTab === 'users' && (
          can(PERMISSIONS.USER_LIST) ? (
            <Card noPadding>
              <CardHeader title="System User Management" subtitle="Configure accessibility access roles for logistics staff" />
              <Table 
                columns={userColumns}
                data={users}
                isLoading={isLoading}
              />
            </Card>
          ) : (
            <EmptyState 
              icon={ShieldAlert}
              title="Access Denied"
              description="You do not possess the required user roles to manage accounts."
            />
          )
        )}

        {activeTab === 'company' && (
          <form onSubmit={handleSavePreferences} className="max-w-xl">
            <Card>
              <CardHeader title="Logistics Branding Info" subtitle="Configure organization metadata settings" />
              <div className="space-y-4">
                <Input
                  label="Logistics Company Name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                />
                <Select
                  label="System Timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  options={[
                    { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
                    { value: 'EST', label: 'Eastern Standard Time (EST)' },
                    { value: 'IST', label: 'Indian Standard Time (IST)' },
                  ]}
                />
                <Input
                  label="Default Currency Code"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  required
                />
                <div className="flex justify-end pt-4">
                  <Button type="submit" variant="primary" leftIcon={<Save size={16} />}>
                    Save Branding Configurations
                  </Button>
                </div>
              </div>
            </Card>
          </form>
        )}

        {activeTab === 'roles' && (
          <Card>
            <CardHeader title="Roles & RBAC Access Matrix" subtitle="Audit capability permissions levels across predefined roles" />
            <div className="space-y-6">
              {ROLE_PERMISSIONS_MATRIX.map((item, idx) => (
                <div key={idx} className="border-b pb-4 last:border-b-0 last:pb-0">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">{item.role}</h4>
                  <p className="text-xs text-slate-500 mb-2">{item.desc}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.perms.map((p, pIdx) => (
                      <span key={pIdx} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 px-2 py-0.5 rounded font-mono">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeTab === 'notifications' && (
          <form onSubmit={handleSaveNotifications} className="max-w-xl">
            <Card>
              <CardHeader title="Alert Notification Settings" subtitle="Route logs notifications to driver emails" />
              <div className="space-y-4">
                <Checkbox
                  label="Notify Driver when dispatching a trip route"
                  checked={notifyTripDispatch}
                  onChange={(e) => setNotifyTripDispatch(e.target.checked)}
                />
                <Checkbox
                  label="Alert Operator when vehicle maintenance schedule is overdue"
                  checked={notifyMaintenanceOverdue}
                  onChange={(e) => setNotifyMaintenanceOverdue(e.target.checked)}
                />
                <Checkbox
                  label="Notify Admin on receipt of reimbursement claims"
                  checked={notifyExpenseLogged}
                  onChange={(e) => setNotifyExpenseLogged(e.target.checked)}
                />
                <div className="flex justify-end pt-4">
                  <Button type="submit" variant="primary" leftIcon={<Save size={16} />}>
                    Save Alert Rules
                  </Button>
                </div>
              </div>
            </Card>
          </form>
        )}

        {activeTab === 'theme' && (
          <form onSubmit={handleSaveTheme} className="max-w-xl">
            <Card>
              <CardHeader title="Interface Preferences" subtitle="Customize themes and layouts" />
              <div className="space-y-4">
                <Select
                  label="UI Theme Mode"
                  value={themeMode}
                  onChange={(e) => setThemeMode(e.target.value)}
                  options={[
                    { value: 'light', label: 'Light Mode / High Contrast' },
                    { value: 'dark', label: 'Dark Mode / Midnight Slate' },
                  ]}
                />
                <div className="flex justify-end pt-4">
                  <Button type="submit" variant="primary" leftIcon={<Palette size={16} />}>
                    Apply Preference
                  </Button>
                </div>
              </div>
            </Card>
          </form>
        )}
      </div>

      {/* Role Assignment Modal */}
      <Modal isOpen={roleModal.isOpen} onClose={() => setRoleModal({ isOpen: false, userId: null, currentRoleId: '' })} title="Reassign User Role">
        <form onSubmit={handleRoleChangeSubmit} className="space-y-4">
          <p className="text-sm text-slate-500">Allocate permissions levels by assigning database roles.</p>
          <Select
            label="Target Role"
            value={roleModal.currentRoleId}
            onChange={(e) => setRoleModal(prev => ({ ...prev, currentRoleId: e.target.value }))}
            options={ROLES_LIST}
            required
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setRoleModal({ isOpen: false, userId: null, currentRoleId: '' })}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={actionLoading}>Update Role</Button>
          </div>
        </form>
      </Modal>

      {/* Delete User Dialog */}
      <ConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={() => setDeleteDialog({ isOpen: false, id: null })}
        onConfirm={handleDeleteUser}
        title="Remove User Account"
        message="Are you sure you want to delete this user? All system logs linked to this user might lose reference."
        type="danger"
        isLoading={actionLoading}
      />
    </div>
  );
}
