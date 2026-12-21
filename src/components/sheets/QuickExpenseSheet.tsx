import { useState } from 'react';
import { AlertCircle, Clock } from 'lucide-react';
import { COOLING_OFF_THRESHOLD, calculateWorkHours } from '../../lib/finance';
import { formatVND, formatVNDNumber, formatWorkHours, parseVNDInput } from '../../lib/format';
import type { ExpenseCategory, ScienceId, UserProfile } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';

interface QuickExpenseSheetProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onAddTransaction: (amount: number, category: ExpenseCategory, note: string) => void;
  onSendToCoolingBox: (name: string, price: number, note?: string) => void;
  onOpenScience: (id: ScienceId) => void;
}

const QUICK_AMOUNTS = [
  { label: '35k', value: 35_000 },
  { label: '50k', value: 50_000 },
  { label: '100k', value: 100_000 },
  { label: '500k', value: 500_000 },
];

const QUICK_NOTES: Record<ExpenseCategory, string[]> = {
  needs: ['Ăn uống hằng ngày', 'Di chuyển / Xăng xe', 'Hoá đơn tiện ích'],
  wants: ['Cà phê & gặp gỡ', 'Mua sắm cá nhân', 'Giải trí'],
  savings: ['Góp quỹ khẩn cấp', 'Tích sản định kỳ'],
};

const CATEGORY_OPTIONS: Array<{ key: ExpenseCategory; label: string }> = [
  { key: 'needs', label: 'Thiết yếu' },
  { key: 'wants', label: 'Hưởng thụ' },
  { key: 'savings', label: 'Tích luỹ' },
];

function QuickExpenseInner({
  profile,
  onAddTransaction,
  onSendToCoolingBox,
  onOpenScience,
  onClose,
}: Omit<QuickExpenseSheetProps, 'open'>) {
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState<ExpenseCategory>('needs');
  const [note, setNote] = useState('');
  const [showError, setShowError] = useState(false);

  const workHours = calculateWorkHours(amount, profile.monthlyIncome, profile.workHoursPerMonth);
  const needsCoolingPrompt = category === 'wants' && amount > COOLING_OFF_THRESHOLD;

  const handleSave = () => {
    if (amount <= 0) {
      setShowError(true);
      return;
    }
    onAddTransaction(amount, category, note);
    onClose();
  };

  const handleCoolingBox = () => {
    if (amount <= 0) {
      setShowError(true);
      return;
    }
    onSendToCoolingBox(note.trim() || 'Khoản mua hưởng thụ cần cân nhắc', amount);
    onClose();
  };

  return (
    <div className="space-y-4 pb-2">
      <div>
        <label htmlFor="quick-amount" className="block text-[12px] font-medium text-[#646970]">
          Số tiền (VNĐ)
        </label>
        <div className="mt-1.5 flex items-center rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white transition-colors">
          <input
            id="quick-amount"
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={amount > 0 ? formatVNDNumber(amount) : ''}
            onChange={(e) => {
              setAmount(parseVNDInput(e.target.value));
              setShowError(false);
            }}
            className="tabular-nums h-12 w-full bg-transparent text-[24px] font-semibold tracking-[-0.02em] text-[#111315] placeholder:text-[#A0A5AC] focus:outline-none"
          />
          <span className="ml-2 text-[18px] font-medium text-[#646970]">₫</span>
        </div>

        {showError && (
          <p className="mt-1.5 text-[12px] text-[#B91C1C]">
            Vui lòng nhập số tiền lớn hơn 0 ₫.
          </p>
        )}

        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {QUICK_AMOUNTS.map((chip) => {
            const active = amount === chip.value;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => {
                  setAmount(chip.value);
                  setShowError(false);
                }}
                className={`ios-press tabular-nums h-11 rounded-[10px] border text-[13px] font-medium ${
                  active
                    ? 'border-[#111315] bg-[#111315] text-white'
                    : 'border-[rgba(17,19,21,0.09)] bg-white text-[#111315] hover:bg-[#F6F6F4]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {amount > 0 && (
          <div className="mt-2.5 flex items-center justify-between text-[12px] text-[#646970]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#646970]" strokeWidth={1.5} />
              Tương đương{' '}
              <strong className="font-semibold text-[#111315] tabular-nums">
                {formatWorkHours(workHours)}
              </strong>{' '}
              làm việc
            </span>
            <button
              type="button"
              onClick={() => onOpenScience('pain_of_paying')}
              className="text-[11.5px] font-medium text-[#0F766E] underline underline-offset-2"
            >
              Prelec & Loewenstein, 1998
            </button>
          </div>
        )}
      </div>

      <div>
        <span className="block text-[12px] font-medium text-[#646970]">Nhóm dòng tiền</span>
        <div className="mt-1.5 grid grid-cols-3 rounded-[11px] bg-[#F0F0EC] p-1">
          {CATEGORY_OPTIONS.map((opt) => {
            const selected = category === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setCategory(opt.key)}
                className={`ios-press h-10 rounded-[8px] text-[13px] font-medium ${
                  selected
                    ? 'bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.08)]'
                    : 'text-[#646970] hover:text-[#111315]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="quick-note" className="block text-[12px] font-medium text-[#646970]">
          Ghi chú ngắn
        </label>
        <input
          id="quick-note"
          type="text"
          placeholder={
            category === 'wants'
              ? 'VD: Tai nghe, giày chạy bộ...'
              : category === 'savings'
                ? 'VD: Chuyển quỹ khẩn cấp'
                : 'VD: Bữa trưa văn phòng'
          }
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[14px] text-[#111315] placeholder:text-[#8A9099] focus:border-[#0F766E] focus:bg-white focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {QUICK_NOTES[category].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setNote(suggestion)}
              className="ios-press rounded-full border border-[rgba(17,19,21,0.08)] bg-white px-2.5 py-1.5 text-[11.5px] text-[#646970] hover:text-[#111315]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {needsCoolingPrompt ? (
        <div className="rounded-[14px] border border-[rgba(180,83,9,0.22)] bg-[rgba(180,83,9,0.06)] p-3.5">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" strokeWidth={1.6} />
            <div className="min-w-0 text-[13px] leading-[19px] text-[#111315]">
              <p className="font-semibold text-[#B45309]">Gợi ý tạm dừng 48 giờ</p>
              <p className="mt-1 text-[#646970]">
                Khoản hưởng thụ{' '}
                <span className="font-medium text-[#111315] tabular-nums">{formatVND(amount)}</span>{' '}
                vượt ngưỡng 500.000 ₫ (≈{' '}
                <span className="tabular-nums font-medium text-[#111315]">
                  {formatWorkHours(workHours)}
                </span>{' '}
                làm việc). Tạo ma sát ngắn giúp kiểm soát mua bốc đồng.
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleCoolingBox}
              className="ios-press h-11 w-full rounded-[11px] bg-[#B45309] text-[14px] font-medium text-white"
            >
              Đưa vào Hộp chờ 48 giờ
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="ios-press h-11 w-full rounded-[11px] border border-[rgba(17,19,21,0.12)] bg-white text-[13.5px] font-medium text-[#111315]"
            >
              Vẫn ghi chi ngay
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleSave}
          className="ios-press h-12 w-full rounded-[12px] bg-[#0F766E] text-[15px] font-medium text-white"
        >
          {category === 'savings' ? 'Ghi nhận tích luỹ' : 'Lưu khoản chi'}
        </button>
      )}
    </div>
  );
}

export function QuickExpenseSheet(props: QuickExpenseSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Ghi nhanh"
      subtitle="Hoàn tất trong dưới 5 giây"
    >
      {props.open && <QuickExpenseInner {...props} />}
    </BottomSheet>
  );
}
