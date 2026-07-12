import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Menu, Truck, LayoutDashboard, Users, MapPin, Fuel, Receipt, Wrench, BarChart3, Settings, LogOut } from 'lucide-react';
import { MENU_ITEMS } from '../../constants/menu.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePermission } from '../../hooks/usePermission.js';
import { filterMenuByPermission } from '../../utils/permissions.js';

const iconMap = { LayoutDashboard, Truck, Users, MapPin, Fuel, Receipt, Wrench, BarChart3, Settings, List: Menu, Plus: Menu, UserPlus: Users, Navigation: MapPin, FileText: Receipt, CalendarPlus: Wrench, Building2: Settings, Shield: Settings, Bell: Settings, Palette: Settings };

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { can } = usePermission();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [openSubMenus, setOpenSubMenus] = useState({});

  const filteredMenu = filterMenuByPermission(MENU_ITEMS, user);

  const toggleSubMenu = (id) => {
    setOpenSubMenus(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const isActive = (path, exact = false) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <motion.aside 
      initial={false}
      animate={{ width: collapsed ? 80 : 260 }}
      className="hidden h-full flex-col bg-slate-900 text-slate-300 md:flex relative z-20 border-r border-slate-800"
    >
      <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-slate-800">
        <AnimatePresence>
          {!collapsed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3 overflow-hidden whitespace-nowrap"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white">
                <Truck size={18} />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">FleetOps</span>
            </motion.div>
          )}
        </AnimatePresence>
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors flex-shrink-0 mx-auto"
        >
          <Menu size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 scrollbar-thin scrollbar-thumb-slate-700 hover:scrollbar-thumb-slate-600">
        <nav className="space-y-1 px-3">
          {filteredMenu.map(item => {
            const Icon = iconMap[item.icon] || Menu;
            const hasChildren = item.children && item.children.length > 0;
            const active = isActive(item.path);
            const isOpen = openSubMenus[item.id] || active;

            if (hasChildren) {
              return (
                <div key={item.id} className="mb-1">
                  <button
                    onClick={() => toggleSubMenu(item.id)}
                    className={`sidebar-item w-full justify-between ${active ? 'active' : ''}`}
                    title={collapsed ? item.label : ''}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={20} className={active ? "text-blue-400" : "text-slate-400"} />
                      {!collapsed && <span className="font-medium">{item.label}</span>}
                    </div>
                    {!collapsed && (
                      <ChevronDown size={16} className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-400' : 'text-slate-500'}`} />
                    )}
                  </button>
                  
                  <AnimatePresence>
                    {!collapsed && isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-1 ml-9 flex flex-col gap-1 border-l border-slate-800 pl-3">
                          {item.children.map(child => {
                            const ChildIcon = iconMap[child.icon] || Menu;
                            return (
                              <NavLink
                                key={child.id}
                                to={child.path}
                                className={({ isActive: isChildActive }) => `
                                  flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors
                                  ${isChildActive ? 'bg-blue-500/10 text-blue-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}
                                `}
                              >
                                <ChildIcon size={14} />
                                {child.label}
                              </NavLink>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <NavLink
                key={item.id}
                to={item.path}
                className={({ isActive: isExactActive }) => `sidebar-item mb-1 ${isExactActive ? 'active' : ''}`}
                title={collapsed ? item.label : ''}
              >
                <Icon size={20} className={isActive(item.path) ? "text-blue-400" : "text-slate-400"} />
                {!collapsed && <span className="font-medium">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={logout}
          className="sidebar-item w-full text-slate-400 hover:bg-red-500/10 hover:text-red-400"
          title={collapsed ? 'Logout' : ''}
        >
          <LogOut size={20} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
}
