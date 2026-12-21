import { useState } from 'react';
import type { ScienceId } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';

interface AddRuleSheetProps {
  open: boolean;
  onClose: () => void;
  onAddRule: (input: {
    trigger: string;
    action: string;
    isPaydayStep: boolean;
    scienceId: ScienceId;
  }) => void;
}

function AddRuleInner({ onAddRule, onClose }: Omit<AddRuleSheetProps, 'open'>) {
  const [trigger, setTrigger] = useState('');
  const [action, setAction] = useState('');
  const [isPaydayStep, setIsPaydayStep] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!trigger.trim() || !action.trim()) {
      setError('Vui lòng điền cả điều kiện "Nếu" và hành động "Thì".');
      return;
    }
    onAddRule({
      trigger,
      action,
      isPaydayStep,
      scienceId: 'implementation_intentions',
    });
    onClose();
  };

  return (
    <div className="space-y-4 pb-2">
      <div>
        <label htmlFor="rule-trigger" className="block text-[12px] font-medium text-[#646970]">
          Nếu (sự kiện hoặc tín hiệu cụ thể)
        </label>
        <input
          id="rule-trigger"
          type="text"
          placeholder="VD: Nhận tiền thưởng dự án hoặc làm thêm"
          value={trigger}
          onChange={(e) => {
            setTrigger(e.target.value);
            setError('');
          }}
          className="mt-1.5 h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[14px] text-[#111315] placeholder:text-[#8A9099] focus:border-[#0F766E] focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="rule-action" className="block text-[12px] font-medium text-[#646970]">
          Thì (hành động tự động sẽ thực hiện)
        </label>
        <textarea
          id="rule-action"
          rows={2}
          placeholder="VD: Chuyển ngay 50% vào quỹ đầu tư dài hạn"
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setError('');
          }}
          className="mt-1.5 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 py-2.5 text-[14px] leading-5 text-[#111315] placeholder:text-[#8A9099] focus:border-[#0F766E] focus:bg-white focus:outline-none resize-none"
        />
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-[12px] bg-[#F6F6F4] px-3.5 py-2">
        <span className="text-[13.5px] font-medium text-[#111315]">
          Đưa vào Checklist ngày nhận lương
        </span>
        <input
          type="checkbox"
          checked={isPaydayStep}
          onChange={(e) => setIsPaydayStep(e.target.checked)}
          className="h-5 w-5 accent-[#0F766E]"
        />
      </label>

      {error && <p className="text-[12.5px] text-[#B91C1C]">{error}</p>}

      <button
        type="button"
        onClick={handleSubmit}
        className="ios-press h-12 w-full rounded-[12px] bg-[#0F766E] text-[14.5px] font-medium text-white"
      >
        Lưu quy tắc
      </button>
    </div>
  );
}

export function AddRuleSheet(props: AddRuleSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title='Thêm quy tắc "Nếu–Thì"'
      subtitle="Ý định thực thi — Gollwitzer, 1999"
    >
      {props.open && <AddRuleInner {...props} />}
    </BottomSheet>
  );
}
