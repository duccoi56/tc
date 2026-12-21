import { BookOpen, LayoutGrid, SlidersHorizontal, TrendingUp } from 'lucide-react';
import type { AppTab } from '../types/finance';

interface BottomTabBarProps {
  activeTab: AppTab;
  onSelect: (tab: AppTab) => void;
  waitingBadge?: number;
}

const TABS: Array<{ key: AppTab; label: string; Icon: typeof LayoutGrid }> = [
  { key: 'overview', label: 'Tổng quan', Icon: LayoutGrid },
  { key: 'allocation', label: 'Phân bổ', Icon: SlidersHorizontal },
  { key: 'growth', label: 'Tăng trưởng', Icon: TrendingUp },
  { key: 'playbook', label: 'Khoa học', Icon: BookOpen },
];

export function BottomTabBar({ activeTab, onSelect, waitingBadge = 0 }: BottomTabBarProps) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="tab-bar-glass safe-bottom-bar fixed bottom-0 left-1/2 z-30 w-full max-w-[440px] -translate-x-1/2"
    >
      <div className="grid grid-cols-4 px-2 pt-1.5">
        {TABS.map(({ key, label, Icon }) => {
          const active = activeTab === key;
          const showDot = key === 'growth' && waitingBadge > 0;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-current={active ? 'page' : undefined}
              className={`ios-press relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-[12px] ${
                active ? 'text-[#0F766E]' : 'text-[#646970] hover:text-[#111315]'
              }`}
            >
              <span className="relative">
                <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 1.85 : 1.5} />
                {showDot && (
                  <span
                    className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-[#B45309] ring-2 ring-[#F6F6F4]"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className={`text-[10.5px] leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
