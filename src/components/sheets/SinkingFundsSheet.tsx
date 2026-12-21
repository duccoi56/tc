import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { calculateSinkingFundMonthly } from '../../lib/finance';
import { formatVND, formatVNDNumber, parseVNDInput } from '../../lib/format';
import type { ScienceId, SinkingFund } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';
import { ScienceBadge } from '../ui/ScienceBadge';

interface SinkingFundsSheetProps {
  open: boolean;
  onClose: () => void;
  sinkingFunds: SinkingFund[];
  now: Date;
  onAddFund: (input: Omit<SinkingFund, 'id'>) => void;
  onContribute: (id: string, amount: number, logAsSavings: boolean) => void;
  onDeleteFund: (id: string) => void;
  onOpenScience: (id: ScienceId) => void;
}

function SinkingFundsInner({
  sinkingFunds,
  now,
  onAddFund,
  onContribute,
  onDeleteFund,
  onOpenScience,
}: Omit<SinkingFundsSheetProps, 'open' | 'onClose'>) {
  const defaultTarget = useMemo(() => {
    const d = new Date(now.getFullYear(), now.getMonth() + 6, 1);
    return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
  }, [now]);

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState(0);
  const [targetDate, setTargetDate] = useState(defaultTarget);
  const [contributingId, setContributingId] = useState<string | null>(null);
  const [contribAmount, setContribAmount] = useState(0);
  const [logAsSavings, setLogAsSavings] = useState(true);

  const enriched = useMemo(
    () =>
      sinkingFunds.map((f) => ({
        fund: f,
        metrics: calculateSinkingFundMonthly(f, now),
      })),
    [sinkingFunds, now]
  );

  const totalMonthly = enriched.reduce((sum, item) => sum + item.metrics.monthlyNeeded, 0);

  const handleAdd = () => {
    if (!name.trim() || targetAmount <= 0 || !targetDate) return;
    onAddFund({
      name: name.trim(),
      targetAmount,
      savedAmount: 0,
      targetDate,
    });
    setName('');
    setTargetAmount(0);
    setShowAdd(false);
  };

  return (
    <div className="space-y-4 pb-2">
      <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F6F6F4] p-3.5">
        <div>
          <p className="text-[11.5px] font-medium text-[#646970]">Tổng nên trích mỗi tháng</p>
          <p className="tabular-nums mt-0.5 whitespace-nowrap text-[22px] font-semibold text-[#111315]">
            {formatVND(totalMonthly)}
          </p>
        </div>
        <ScienceBadge scienceId="mental_accounting" onSelect={onOpenScience} compact />
      </div>

      <div className="space-y-2.5">
        {enriched.map(({ fund, metrics }) => {
          const isContributing = contributingId === fund.id;
          return (
            <section
              key={fund.id}
              className="rounded-[14px] border border-[rgba(17,19,21,0.08)] bg-white p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-[14.5px] font-semibold text-[#111315]">{fund.name}</h3>
                  {fund.note && <p className="text-[11.5px] text-[#646970]">{fund.note}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteFund(fund.id)}
                  aria-label={`Xoá ${fund.name}`}
                  className="ios-press -mr-2 -mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#8A9099] hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>

              <div className="mt-2.5 h-[6px] w-full overflow-hidden rounded-full bg-[#ECECE8]">
                <div
                  className="h-full rounded-full bg-[#0F766E] transition-[width] duration-200"
                  style={{ width: `${metrics.progressPct}%` }}
                />
              </div>

              <div className="mt-2 flex items-baseline justify-between gap-2 text-[12px] tabular-nums">
                <span className="text-[#646970]">
                  <strong className="text-[#111315]">{formatVND(fund.savedAmount)}</strong> /{' '}
                  {formatVND(fund.targetAmount)}
                </span>
                <span className="font-medium text-[#0F766E]">
                  {metrics.remaining === 0
                    ? 'Đã đủ mục tiêu'
                    : `${formatVND(metrics.monthlyNeeded)}/th (${metrics.monthsLeft} th)`}
                </span>
              </div>

              {metrics.remaining > 0 && (
                <div className="mt-2.5">
                  {isContributing ? (
                    <div className="space-y-2 rounded-[10px] bg-[#F6F6F4] p-2.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={contribAmount > 0 ? formatVNDNumber(contribAmount) : ''}
                          onChange={(e) => setContribAmount(parseVNDInput(e.target.value))}
                          placeholder={formatVNDNumber(metrics.monthlyNeeded)}
                          className="tabular-nums h-10 flex-1 rounded-[9px] border border-[rgba(17,19,21,0.12)] bg-white px-3 text-[14px] font-semibold text-[#111315] focus:border-[#0F766E] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onContribute(
                              fund.id,
                              contribAmount > 0 ? contribAmount : metrics.monthlyNeeded,
                              logAsSavings
                            );
                            setContributingId(null);
                            setContribAmount(0);
                          }}
                          className="ios-press h-10 rounded-[9px] bg-[#0F766E] px-3.5 text-[13px] font-medium text-white"
                        >
                          Lưu
                        </button>
                      </div>
                      <label className="flex items-center justify-between text-[12px] text-[#646970]">
                        <span>Ghi đồng thời vào giao dịch Tích luỹ</span>
                        <input
                          type="checkbox"
                          checked={logAsSavings}
                          onChange={(e) => setLogAsSavings(e.target.checked)}
                          className="h-4 w-4 accent-[#0F766E]"
                        />
                      </label>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setContributingId(fund.id);
                        setContribAmount(metrics.monthlyNeeded);
                      }}
                      className="ios-press h-9 w-full rounded-[9px] border border-[rgba(17,19,21,0.1)] bg-[#F6F6F4] text-[12.5px] font-medium text-[#111315]"
                    >
                      + Góp tháng này ({formatVND(metrics.monthlyNeeded)})
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {showAdd ? (
        <div className="space-y-2.5 rounded-[14px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] p-3.5">
          <input
            type="text"
            placeholder="Tên quỹ (VD: Du lịch gia đình, Đóng bảo hiểm...)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 w-full rounded-[10px] border border-[rgba(17,19,21,0.12)] bg-white px-3 text-[13.5px] text-[#111315] focus:border-[#0F766E] focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              inputMode="numeric"
              placeholder="Mục tiêu (₫)"
              value={targetAmount > 0 ? formatVNDNumber(targetAmount) : ''}
              onChange={(e) => setTargetAmount(parseVNDInput(e.target.value))}
              className="tabular-nums h-10 w-full rounded-[10px] border border-[rgba(17,19,21,0.12)] bg-white px-3 text-[13.5px] text-[#111315] focus:border-[#0F766E] focus:outline-none"
            />
            <input
              type="month"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="tabular-nums h-10 w-full rounded-[10px] border border-[rgba(17,19,21,0.12)] bg-white px-2.5 text-[13px] text-[#111315] focus:border-[#0F766E] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="ios-press h-10 rounded-[10px] border border-[rgba(17,19,21,0.12)] bg-white text-[13px] font-medium text-[#646970]"
            >
              Huỷ
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="ios-press h-10 rounded-[10px] bg-[#111315] text-[13px] font-medium text-white"
            >
              Tạo quỹ
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="ios-press flex h-11 w-full items-center justify-center gap-1.5 rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-white text-[13.5px] font-medium text-[#111315]"
        >
          <Plus className="h-4 w-4" strokeWidth={1.7} />
          Thêm quỹ chi tiêu không đều
        </button>
      )}
    </div>
  );
}

export function SinkingFundsSheet(props: SinkingFundsSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Quỹ chi tiêu không đều"
      subtitle="Chuẩn bị trước cho các khoản lớn định kỳ"
    >
      {props.open && <SinkingFundsInner {...props} />}
    </BottomSheet>
  );
}
