import {
  Building2,
  ChevronDown,
  FileText,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Stethoscope,
  BedDouble,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '../Logo';

interface NavItem {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  expandable?: boolean;
}

/** Static navigation, as allowed by the assignment. Only Dashboard is implemented. */
const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, active: true },
  { label: 'Patient management', icon: Users, expandable: true },
  { label: 'OPD management', icon: Stethoscope, expandable: true },
  { label: 'IPD management', icon: BedDouble, expandable: true },
  { label: 'Hospital operations', icon: Building2, expandable: true },
  { label: 'Administration', icon: ShieldCheck, expandable: true },
  { label: 'Invoices', icon: FileText },
  { label: 'Settings', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-line/60 bg-surface lg:block">
      <div className="sticky top-0 flex h-screen flex-col px-4 py-5">
        <Logo />
        <p className="mt-8 mb-2 px-3 text-[10px] font-semibold tracking-widest text-muted uppercase">
          Menu
        </p>
        <nav aria-label="Main">
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ label, icon: Icon, active, expandable }) => (
              <li key={label}>
                <a
                  href={active ? '/dashboard' : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] whitespace-nowrap ${
                    active
                      ? 'bg-navy font-semibold text-white'
                      : 'cursor-default text-muted'
                  }`}
                >
                  <Icon className="size-4 shrink-0" aria-hidden />
                  <span className="flex-1">{label}</span>
                  {expandable && <ChevronDown className="size-4" aria-hidden />}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
