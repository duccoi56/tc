import { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import type { FinancialSnapshot } from '../../lib/finance';
import { formatDateShort, formatVND, getMonthKey } from '../../lib/format';
import type { ExpenseCategory, Transaction } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';

interface SafeToSpendDetailSheetProps {
  open: boolean;
  onClose: () => void;
  snapshot: FinancialSnapshot;
  allTransactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
}

const CATEGORY_META = {
  needs: { label: 'Thiết yếu', color: '#475569' },
  wants: { label: 'Hưởng thụ', color: '#B45309' },
  savings: { label: 'Tích luỹ', color: '#0F766E' },
};

const FILTER_OPTIONS: Array<{ key: 'all' | ExpenseCategory; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'needs', label: 'Thiết yếu' },
  { key: 'wants', label: 'Hưởng thụ' },
  { key: 'savings', label: 'Tích luỹ' },
];

function formatMonthPill(monthKey: string): string {
  const [y, m] = monthKey.split('-');
  return `T${Number.parseInt(m, 10)}/${y.slice(-2)}`;
}

function SafeToSpendDetailInner({
  snapshot,
  allTransactions,
  onDeleteTransaction,
}: Omit<SafeToSpendDetailSheetProps, 'open' | 'onClose'>) {
  const [selectedMonth, setSelectedMonth] = useState(snapshot.monthKey);
  const [catFilter, setCatFilter] = useState<'all' | ExpenseCategory>('all');
  const [query, setQuery] = useState('');

  const availableMonths = useMemo(() => {
    const set = new Set<string>([snapshot.monthKey]);
    for (const tx of allTransactions) {
      const d = new Date(tx.createdAt);
      if (!Number.isNaN(d.getTime())) set.add(getMonthKey(d));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [allTransactions, snapshot.monthKey]);

  const monthTransactions = useMemo(
    () =>
      allTransactions
        .filter((tx) => {
          const d = new Date(tx.createdAt);
          return !Number.isNaN(d.getTime()) && getMonthKey(d) === selectedMonth;
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [allTransactions, selectedMonth]
  );

  const monthTotals = useMemo(() => {
    let needs = 0;
    let wants = 0;
    let savings = 0;
    for (const tx of monthTransactions) {
      if (tx.category === 'needs') needs += tx.amount;
      else if (tx.category === 'wants') wants += tx.amount;
      else savings += tx.amount;
    }
    return { needs, wants, savings, totalSpent: needs + wants };
  }, [monthTransactions]);

  const filteredTx = useMemo(() => {
    const q = query.trim().toLowerCase();
    return monthTransactions.filter((tx) => {
      if (catFilter !== 'all' && tx.category !== catFilter) return false;
      if (q && !tx.note.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [monthTransactions, catFilter, query]);

  const isCurrentMonth = selectedMonth === snapshot.monthKey;

  return (
    <div className="space-y-4 pb-2">
      {/* Month selector */}
      {availableMonths.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {availableMonths.map((mk) => {
            const active = selectedMonth === mk;
            return (
              <button
                key={mk}
                type="button"
                onClick={() => setSelectedMonth(mk)}
                className={`ios-press tabular-nums h-9 shrink-0 rounded-full border px-3.5 text-[12.5px] font-medium ${
                  active
                    ? 'border-[#111315] bg-[#111315] text-white'
                    : 'border-[rgba(17,19,21,0.1)] bg-white text-[#646970]'
                }`}
              >
                {mk === snapshot.monthKey ? `Tháng này (${formatMonthPill(mk)})` : formatMonthPill(mk)}
              </button>
            );
          })}
        </div>
      )}

      {/* Breakdown card */}
      <div className="rounded-[12px] bg-[#F6F6F4] p-3.5 space-y-2 text-[13px]">
        {isCurrentMonth && (
          <div className="flex items-center justify-between">
            <span className="text-[#646970]">Ngân sách chi (Thiết yếu + Hưởng thụ)</span>
            <span className="font-semibold text-[#111315] tabular-nums">
              {formatVND(snapshot.monthlySpendable)}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-[#646970]">Đã chi Thiết yếu</span>
          <span className="font-medium text-[#111315] tabular-nums">
            -{formatVND(monthTotals.needs)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#646970]">Đã chi Hưởng thụ</span>
          <span className="font-medium text-[#111315] tabular-nums">
            -{formatVND(monthTotals.wants)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#646970]">Tích luỹ ghi nhận</span>
          <span className="font-medium text-[#0F766E] tabular-nums">
            +{formatVND(monthTotals.savings)}
          </span>
        </div>
        {isCurrentMonth && (
          <>
            <div className="flex items-center justify-between border-t border-[rgba(17,19,21,0.08)] pt-2">
              <span className="font-medium text-[#111315]">Còn lại chia đều</span>
              <span
                className={`font-semibold tabular-nums ${
                  snapshot.remainingMonthly < 0 ? 'text-[#B91C1C]' : 'text-[#0F766E]'
                }`}
              >
                {formatVND(snapshot.remainingMonthly)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[12px] text-[#646970]">
              <span>Hạn mức an toàn hôm nay</span>
              <span className="font-semibold text-[#111315] tabular-nums">
                {formatVND(snapshot.safeToday)}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Search & Category Filters */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 rounded-[11px] border border-[rgba(17,19,21,0.1)] bg-[#F6F6F4] px-3 focus-within:border-[#0F766E] focus-within:bg-white">
          <Search className="h-4 w-4 shrink-0 text-[#8A9099]" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Tìm theo ghi chú..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 w-full bg-transparent text-[13.5px] text-[#111315] placeholder:text-[#8A9099] focus:outline-none"
          />
        </div>

        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {FILTER_OPTIONS.map((opt) => {
            const active = catFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setCatFilter(opt.key)}
                className={`ios-press h-8 shrink-0 rounded-full border px-3 text-[12px] font-medium ${
                  active
                    ? 'border-[#111315] bg-[#111315] text-white'
                    : 'border-[rgba(17,19,21,0.09)] bg-white text-[#646970]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered list */}
      <div>
        <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#646970] mb-2">
          Giao dịch ({filteredTx.length})
        </h3>
        {filteredTx.length === 0 ? (
          <p className="rounded-[12px] border border-[rgba(17,19,21,0.08)] p-4 text-center text-[13px] text-[#646970]">
            Không có giao dịch nào phù hợp bộ lọc.
          </p>
        ) : (
          <div className="divide-y divide-[rgba(17,19,21,0.07)] rounded-[14px] border border-[rgba(17,19,21,0.08)] bg-white">
            {filteredTx.map((tx) => {
              const meta = CATEGORY_META[tx.category];
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-2 pl-3.5 pr-1 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium text-[#111315]">{tx.note}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#646970]">
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span>{meta.label}</span>
                      <span>·</span>
                      <span className="tabular-nums">{formatDateShort(tx.createdAt)}</span>
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[14px] font-semibold tabular-nums ${
                      tx.category === 'savings' ? 'text-[#0F766E]' : 'text-[#111315]'
                    }`}
                  >
                    {tx.category === 'savings' ? '+' : '-'}
                    {formatVND(tx.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTransaction(tx.id)}
                    aria-label={`Xoá ${tx.note}`}
                    className="ios-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#8A9099] hover:bg-[#F6F6F4] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function SafeToSpendDetailSheet(props: SafeToSpendDetailSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Chi tiết & Lịch sử giao dịch"
      subtitle={`Kỳ hiện tại còn ${props.snapshot.remainingDaysInMonth} ngày`}
    >
      {props.open && <SafeToSpendDetailInner {...props} />}
    </BottomSheet>
  );
}
