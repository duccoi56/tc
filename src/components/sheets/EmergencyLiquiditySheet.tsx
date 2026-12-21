import { Layers, ShieldCheck } from 'lucide-react';
import { calculateEmergencyLiquidity } from '../../lib/finance';
import { formatVND } from '../../lib/format';
import type { ScienceId, UserProfile } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';
import { ScienceBadge } from '../ui/ScienceBadge';

interface EmergencyLiquiditySheetProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  emergencyCurrent: number;
  monthlyNeeds: number;
  onOpenScience: (id: ScienceId) => void;
}

export function EmergencyLiquiditySheet({
  open,
  onClose,
  profile,
  emergencyCurrent,
  monthlyNeeds,
  onOpenScience,
}: EmergencyLiquiditySheetProps) {
  const data = calculateEmergencyLiquidity(
    emergencyCurrent,
    monthlyNeeds,
    profile.emergencyTargetMonths
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Tầng thanh khoản Quỹ khẩn cấp"
      subtitle={`Cấu trúc ${profile.emergencyTargetMonths} tháng chi phí thiết yếu (${formatVND(monthlyNeeds)}/tháng)`}
    >
      <div className="space-y-4 pb-2">
        <div className="flex items-center justify-between rounded-[12px] bg-[#F6F6F4] px-3.5 py-3">
          <div>
            <p className="text-[11.5px] font-medium text-[#646970]">Tổng hiện có trong quỹ</p>
            <p className="tabular-nums mt-0.5 whitespace-nowrap text-[20px] font-semibold text-[#111315]">
              {formatVND(emergencyCurrent)}
            </p>
          </div>
          <ScienceBadge scienceId="mental_accounting" onSelect={onOpenScience} compact />
        </div>

        {/* Layer 1 */}
        <section className="rounded-[14px] border border-[rgba(17,19,21,0.08)] bg-white p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F766E]" strokeWidth={1.6} />
              <h3 className="text-[14px] font-semibold text-[#111315]">
                Lớp 1 · Thanh khoản tức thì
              </h3>
            </div>
            <span className="tabular-nums text-[12px] font-semibold text-[#0F766E]">
              {data.layer1Pct}%
            </span>
          </div>
          <p className="mt-1 text-[12.5px] leading-[18px] text-[#646970]">
            1 tháng chi phí thiết yếu. Để ở tài khoản thanh toán tách biệt hoặc tiền gửi linh hoạt có thể rút ngay trong ngày.
          </p>
          <div className="mt-2.5 h-[7px] w-full overflow-hidden rounded-full bg-[#ECECE8]">
            <div
              className="h-full rounded-full bg-[#0F766E] transition-[width] duration-200"
              style={{ width: `${data.layer1Pct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[12px] text-[#646970] tabular-nums">
            <span>
              Đã có: <strong className="text-[#111315]">{formatVND(data.layer1Funded)}</strong>
            </span>
            <span>Mục tiêu: {formatVND(data.layer1Target)}</span>
          </div>
        </section>

        {/* Layer 2 */}
        <section className="rounded-[14px] border border-[rgba(17,19,21,0.08)] bg-white p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 shrink-0 text-[#334155]" strokeWidth={1.6} />
              <h3 className="text-[14px] font-semibold text-[#111315]">
                Lớp 2 · Kỳ hạn ngắn 1–3 tháng
              </h3>
            </div>
            <span className="tabular-nums text-[12px] font-semibold text-[#111315]">
              {data.layer2Pct}%
            </span>
          </div>
          <p className="mt-1 text-[12.5px] leading-[18px] text-[#646970]">
            {Math.max(1, profile.emergencyTargetMonths - 1)} tháng tiếp theo. Gợi ý chia nhỏ thành{' '}
            <strong className="font-semibold text-[#111315] tabular-nums">
              {data.suggestedBooks} sổ tiết kiệm
            </strong>{' '}
            (khoảng{' '}
            <strong className="font-semibold text-[#111315] tabular-nums">
              {formatVND(data.bookAmount)}/sổ
            </strong>
            ) để tránh mất lãi toàn bộ khi cần rút gấp.
          </p>
          <div className="mt-2.5 h-[7px] w-full overflow-hidden rounded-full bg-[#ECECE8]">
            <div
              className="h-full rounded-full bg-[#334155] transition-[width] duration-200"
              style={{ width: `${data.layer2Pct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[12px] text-[#646970] tabular-nums">
            <span>
              Đã có: <strong className="text-[#111315]">{formatVND(data.layer2Funded)}</strong>
            </span>
            <span>Mục tiêu: {formatVND(data.layer2Target)}</span>
          </div>
        </section>

        <p className="text-[12px] leading-[18px] text-[#646970]">
          Nguyên tắc Kế toán tinh thần: không để tiền quỹ khẩn cấp chung số dư với tài khoản quét mã chi tiêu hằng ngày.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="ios-press h-11 w-full rounded-[12px] bg-[#111315] text-[14px] font-medium text-white"
        >
          Đóng
        </button>
      </div>
    </BottomSheet>
  );
}
