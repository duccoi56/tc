import { useState } from 'react';
import {
  IMPULSE_TRIGGER_META,
  calculateFutureValue,
  calculateWorkHours,
} from '../../lib/finance';
import { formatVND, formatVNDNumber, formatWorkHours, parseVNDInput } from '../../lib/format';
import type { ImpulseTrigger, UserProfile } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';

interface AddCoolingItemSheetProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onAddItem: (
    name: string,
    price: number,
    note?: string,
    trigger?: ImpulseTrigger
  ) => void;
}

const TRIGGER_KEYS: ImpulseTrigger[] = [
  'discount_fomo',
  'peer_pressure',
  'fatigue_emotion',
  'genuine_upgrade',
];

function AddCoolingInner({
  profile,
  onAddItem,
  onClose,
}: Omit<AddCoolingItemSheetProps, 'open'>) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [note, setNote] = useState('');
  const [trigger, setTrigger] = useState<ImpulseTrigger>('discount_fomo');
  const [error, setError] = useState('');

  const workHours = calculateWorkHours(price, profile.monthlyIncome, profile.workHoursPerMonth);
  const future10y = calculateFutureValue(price, 0.08, 10);

  const handleSubmit = () => {
    if (!name.trim() || price <= 0) {
      setError('Vui lòng nhập tên món đồ và số tiền lớn hơn 0 ₫.');
      return;
    }
    onAddItem(name, price, note, trigger);
    onClose();
  };

  return (
    <div className="space-y-4 pb-2">
      <div>
        <label htmlFor="cool-name" className="block text-[12px] font-medium text-[#646970]">
          Món đồ đang muốn mua
        </label>
        <input
          id="cool-name"
          type="text"
          placeholder="VD: Giày chạy bộ, đồng hồ thông minh..."
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          className="mt-1.5 h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[14px] text-[#111315] placeholder:text-[#8A9099] focus:border-[#0F766E] focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="cool-price" className="block text-[12px] font-medium text-[#646970]">
          Giá dự kiến (VNĐ)
        </label>
        <div className="mt-1.5 flex items-center rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white">
          <input
            id="cool-price"
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={price > 0 ? formatVNDNumber(price) : ''}
            onChange={(e) => {
              setPrice(parseVNDInput(e.target.value));
              setError('');
            }}
            className="tabular-nums h-11 w-full bg-transparent text-[18px] font-semibold text-[#111315] placeholder:text-[#A0A5AC] focus:outline-none"
          />
          <span className="ml-2 text-[15px] text-[#646970]">₫</span>
        </div>
      </div>

      {price > 0 && (
        <div className="grid grid-cols-2 gap-2.5 rounded-[12px] bg-[#F6F6F4] p-3">
          <div>
            <p className="text-[11px] font-medium text-[#646970]">Thời gian làm việc</p>
            <p className="mt-0.5 text-[15px] font-semibold text-[#111315] tabular-nums">
              {formatWorkHours(workHours)}
            </p>
          </div>
          <div className="border-l border-[rgba(17,19,21,0.08)] pl-3">
            <p className="text-[11px] font-medium text-[#646970]">Nếu đầu tư 10 năm (8%)</p>
            <p className="mt-0.5 text-[15px] font-semibold text-[#0F766E] tabular-nums">
              {formatVND(future10y)}
            </p>
          </div>
        </div>
      )}

      {/* Impulse Trigger Selector */}
      <div>
        <span className="block text-[12px] font-medium text-[#646970]">
          Tác nhân khiến bạn muốn mua
        </span>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {TRIGGER_KEYS.map((key) => {
            const active = trigger === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTrigger(key)}
                className={`ios-press min-h-[42px] rounded-[10px] border px-2.5 text-center text-[12px] font-medium leading-tight ${
                  active
                    ? 'border-[#111315] bg-[#111315] text-white'
                    : 'border-[rgba(17,19,21,0.09)] bg-white text-[#646970]'
                }`}
              >
                {IMPULSE_TRIGGER_META[key].label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="cool-note" className="block text-[12px] font-medium text-[#646970]">
          Lý do cân nhắc (tuỳ chọn)
        </label>
        <input
          id="cool-note"
          type="text"
          placeholder="VD: Có thực sự cần gấp tuần này không?"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-1.5 h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[14px] text-[#111315] placeholder:text-[#8A9099] focus:border-[#0F766E] focus:bg-white focus:outline-none"
        />
      </div>

      {error && <p className="text-[12.5px] text-[#B91C1C]">{error}</p>}

      <button
        type="button"
        onClick={handleSubmit}
        className="ios-press h-12 w-full rounded-[12px] bg-[#111315] text-[14.5px] font-medium text-white"
      >
        Bắt đầu đếm ngược 48 giờ
      </button>
    </div>
  );
}

export function AddCoolingItemSheet(props: AddCoolingItemSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Thêm vào Hộp chờ 48 giờ"
      subtitle="Quy tắc ma sát — Prelec & Loewenstein, 1998"
    >
      {props.open && <AddCoolingInner {...props} />}
    </BottomSheet>
  );
}
