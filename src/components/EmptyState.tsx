import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';

interface Props {
  icon?: LucideIcon;
  title: string;
  message?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon = Inbox, title, message, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-navy-50 text-navy-200 flex items-center justify-center">
          <Icon size={32} />
        </div>
        <span className="absolute inset-0 rounded-2xl ring-4 ring-navy-50/50 animate-ping" />
      </div>
      <h3 className="text-lg font-bold text-navy-500 mt-5">{title}</h3>
      {message && <p className="text-sm text-navy-200 mt-1 max-w-sm leading-relaxed">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
