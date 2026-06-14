import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  MessageSquare,
  CheckSquare,
  Star,
  BarChart3,
  Target,
} from 'lucide-react';
import { cn } from '@/utils';

const navItems = [
  { path: '/', label: '仪表盘', icon: LayoutDashboard, key: 'dashboard' },
  { path: '/jobs', label: '职位管理', icon: Briefcase, key: 'jobs' },
  { path: '/resumes', label: '简历管理', icon: FileText, key: 'resumes' },
  { path: '/interviews', label: '面试复盘', icon: MessageSquare, key: 'interviews' },
  { path: '/tasks', label: '任务中心', icon: CheckSquare, key: 'tasks' },
  { path: '/favorites', label: '职位收藏', icon: Star, key: 'favorites' },
  { path: '/reports', label: '数据报告', icon: BarChart3, key: 'reports' },
];

interface SidebarProps {
  collapsed?: boolean;
}

export function Sidebar({ collapsed = false }: SidebarProps) {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        'h-screen bg-white border-r border-gray-200 flex flex-col transition-all duration-300',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className={cn(
        'flex items-center h-16 px-6 border-b border-gray-100',
        collapsed && 'justify-center px-0'
      )}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-lg font-bold text-gray-900">求职管家</h1>
              <p className="text-xs text-gray-500">Job Tracker</p>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                collapsed && 'justify-center px-0'
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn('w-5 h-5 flex-shrink-0', active && 'text-primary-600')} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className={cn(
        'p-4 border-t border-gray-100',
        collapsed && 'p-3'
      )}>
        {!collapsed ? (
          <div className="bg-gradient-to-br from-primary-50 to-info-50 rounded-xl p-4">
            <p className="text-sm font-medium text-primary-800 mb-1">求职小贴士</p>
            <p className="text-xs text-primary-600">
              每天投递3-5份简历，坚持一个月定会有收获！
            </p>
          </div>
        ) : (
          <div className="w-10 h-10 mx-auto bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-bold text-sm">求</span>
          </div>
        )}
      </div>
    </aside>
  );
}
