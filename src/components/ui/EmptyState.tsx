import { FileText, Briefcase, Search, Calendar } from 'lucide-react';
import { cn } from '@/utils';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: 'default' | 'file' | 'job' | 'search' | 'calendar';
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon = 'default',
  action,
  className,
}: EmptyStateProps) {
  const iconMap = {
    default: FileText,
    file: FileText,
    job: Briefcase,
    search: Search,
    calendar: Calendar,
  };

  const Icon = iconMap[icon];

  return (
    <div className={cn(
      'flex flex-col items-center justify-center py-16 text-center',
      className
    )}>
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-gray-500 max-w-sm mb-4">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
