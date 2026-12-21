import { useRef, useState } from 'react';
import {
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_DEPENDENT_DEDUCTION_2026,
  DEFAULT_SELF_DEDUCTION_2026,
  calculateHourlyWage,
  estimateVietnamGrossToNet,
} from '../../lib/finance';
import { formatVND, formatVNDNumber, parseVNDInput } from '../../lib/format';
import type { CheckUpdateResult, PwaUpdateStatus } from '../../lib/pwaUpdate';
import type { UserProfile } from '../../types/finance';
import { BottomSheet } from '../ui/BottomSheet';

interface SettingsSheetProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  summaryText: string;
  pwaVersion: string;
  pwaAutoUpdate: boolean;
  pwaStatus: PwaUpdateStatus;
  onToggleAutoUpdate: (enabled: boolean) => void;
  onCheckUpdate: () => Promise<CheckUpdateResult>;
  onApplyUpdate: () => void;
  onSaveProfile: (patch: Partial<UserProfile>) => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
  onResetDefault: () => void;
}

function SettingsInner({
  profile,
  summaryText,
  pwaVersion,
  pwaAutoUpdate,
  pwaStatus,
  onToggleAutoUpdate,
  onCheckUpdate,
  onApplyUpdate,
  onSaveProfile,
  onExportJson,
  onImportJson,
  onResetDefault,
  onClose,
}: Omit<SettingsSheetProps, 'open'>) {
  const [initialCapital, setInitialCapital] = useState(profile.initialCapital);
  const [monthlyIncome, setMonthlyIncome] = useState(profile.monthlyIncome);
  const [payday, setPayday] = useState(profile.payday);
  const [workHours, setWorkHours] = useState(profile.workHoursPerMonth);
  const [emergencyMonths, setEmergencyMonths] = useState<3 | 4 | 6>(profile.emergencyTargetMonths);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  // Gross -> Net calculator state (2026 Vietnam defaults)
  const [showCalc, setShowCalc] = useState(false);
  const [grossSalary, setGrossSalary] = useState(20_000_000);
  const [dependents, setDependents] = useState(0);
  const [selfDed, setSelfDed] = useState(DEFAULT_SELF_DEDUCTION_2026);
  const [depDed, setDepDed] = useState(DEFAULT_DEPENDENT_DEDUCTION_2026);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hourlyWage = calculateHourlyWage(monthlyIncome, workHours);
  const g2n = estimateVietnamGrossToNet({
    gross: grossSalary,
    dependents,
    selfDeduction: selfDed,
    dependentDeduction: depDed,
  });

  const handleSave = () => {
    onSaveProfile({
      initialCapital,
      monthlyIncome,
      payday,
      workHoursPerMonth: workHours,
      emergencyTargetMonths: emergencyMonths,
    });
    onClose();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportJson(text);
      if (result.ok) {
        setFeedback({ type: 'ok', text: 'Đã khôi phục dữ liệu từ tệp sao lưu JSON (v1/v2).' });
      } else {
        setFeedback({ type: 'err', text: result.error ?? 'Tệp không hợp lệ.' });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Không thể đọc tệp đã chọn.' });
    }
    e.target.value = '';
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setFeedback({ type: 'ok', text: 'Đã sao chép tóm tắt tháng vào clipboard.' });
    } catch {
      // Fallback for non-secure contexts
      const ta = document.createElement('textarea');
      ta.value = summaryText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setFeedback({ type: 'ok', text: 'Đã sao chép tóm tắt tháng vào clipboard.' });
      } catch {
        setFeedback({ type: 'err', text: 'Trình duyệt không cho phép sao chép tự động.' });
      }
      document.body.removeChild(ta);
    }
  };

  const handleConfirmReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    onResetDefault();
    setConfirmReset(false);
    onClose();
  };

  return (
    <div className="space-y-4 pb-2">
      {/* Initial Capital */}
      <div>
        <label htmlFor="cfg-capital" className="block text-[12px] font-medium text-[#646970]">
          Vốn ban đầu
        </label>
        <div className="mt-1.5 flex items-center rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white">
          <input
            id="cfg-capital"
            type="text"
            inputMode="numeric"
            value={initialCapital > 0 ? formatVNDNumber(initialCapital) : '0'}
            onChange={(e) => setInitialCapital(parseVNDInput(e.target.value))}
            className="tabular-nums h-11 w-full bg-transparent text-[16px] font-semibold text-[#111315] focus:outline-none"
          />
          <span className="ml-2 text-[14px] text-[#646970]">₫</span>
        </div>
      </div>

      {/* Monthly Income */}
      <div>
        <label htmlFor="cfg-income" className="block text-[12px] font-medium text-[#646970]">
          Thu nhập hàng tháng (thực lĩnh Net)
        </label>
        <div className="mt-1.5 flex items-center rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white">
          <input
            id="cfg-income"
            type="text"
            inputMode="numeric"
            value={monthlyIncome > 0 ? formatVNDNumber(monthlyIncome) : '0'}
            onChange={(e) => setMonthlyIncome(parseVNDInput(e.target.value))}
            className="tabular-nums h-11 w-full bg-transparent text-[16px] font-semibold text-[#111315] focus:outline-none"
          />
          <span className="ml-2 text-[14px] text-[#646970]">₫</span>
        </div>
        <p className="mt-1 text-[11.5px] text-[#646970] tabular-nums">
          Giá trị thời gian quy đổi: ~{formatVND(hourlyWage)}/giờ
        </p>
      </div>

      {/* Collapsible Vietnam 2026 Gross -> Net Helper */}
      <div className="rounded-[12px] border border-[rgba(17,19,21,0.09)] bg-[#F6F6F4]">
        <button
          type="button"
          onClick={() => setShowCalc((v) => !v)}
          className="flex min-h-[44px] w-full items-center justify-between px-3.5 py-2 text-left"
        >
          <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#111315]">
            <Calculator className="h-4 w-4 text-[#0F766E]" strokeWidth={1.5} />
            Trợ lý ước tính Gross → Net (2026)
          </span>
          {showCalc ? (
            <ChevronUp className="h-4 w-4 text-[#646970]" strokeWidth={1.5} />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#646970]" strokeWidth={1.5} />
          )}
        </button>

        {showCalc && (
          <div className="space-y-3 border-t border-[rgba(17,19,21,0.08)] px-3.5 py-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label htmlFor="g2n-gross" className="block text-[11px] font-medium text-[#646970]">
                  Lương Gross (₫)
                </label>
                <input
                  id="g2n-gross"
                  type="text"
                  inputMode="numeric"
                  value={grossSalary > 0 ? formatVNDNumber(grossSalary) : ''}
                  onChange={(e) => setGrossSalary(parseVNDInput(e.target.value))}
                  className="tabular-nums mt-1 h-10 w-full rounded-[9px] border border-[rgba(17,19,21,0.12)] bg-white px-2.5 text-[14px] font-semibold text-[#111315] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="g2n-dep" className="block text-[11px] font-medium text-[#646970]">
                  Phụ thuộc
                </label>
                <input
                  id="g2n-dep"
                  type="number"
                  min={0}
                  max={10}
                  value={dependents}
                  onChange={(e) => setDependents(Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
                  className="tabular-nums mt-1 h-10 w-full rounded-[9px] border border-[rgba(17,19,21,0.12)] bg-white px-2.5 text-[14px] font-medium text-[#111315] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="g2n-self" className="block text-[11px] font-medium text-[#646970]">
                  Giảm trừ bản thân
                </label>
                <input
                  id="g2n-self"
                  type="text"
                  inputMode="numeric"
                  value={selfDed > 0 ? formatVNDNumber(selfDed) : '0'}
                  onChange={(e) => setSelfDed(parseVNDInput(e.target.value))}
                  className="tabular-nums mt-1 h-9 w-full rounded-[9px] border border-[rgba(17,19,21,0.12)] bg-white px-2.5 text-[12.5px] font-medium text-[#111315] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="g2n-depded" className="block text-[11px] font-medium text-[#646970]">
                  Mỗi người phụ thuộc
                </label>
                <input
                  id="g2n-depded"
                  type="text"
                  inputMode="numeric"
                  value={depDed > 0 ? formatVNDNumber(depDed) : '0'}
                  onChange={(e) => setDepDed(parseVNDInput(e.target.value))}
                  className="tabular-nums mt-1 h-9 w-full rounded-[9px] border border-[rgba(17,19,21,0.12)] bg-white px-2.5 text-[12.5px] font-medium text-[#111315] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-[10px] bg-white p-2.5 text-[12px] space-y-1.5 border border-[rgba(17,19,21,0.06)]">
              <div className="flex justify-between">
                <span className="text-[#646970]">BHXH 8% · BHYT 1,5% · BHTN 1%</span>
                <span className="tabular-nums text-[#111315]">-{formatVND(g2n.totalInsurance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#646970]">Thuế TNCN (biểu 5 bậc 2026)</span>
                <span className="tabular-nums text-[#111315]">-{formatVND(g2n.pit)}</span>
              </div>
              <div className="flex justify-between border-t border-[rgba(17,19,21,0.07)] pt-1.5 font-semibold">
                <span className="text-[#111315]">Lương Net ước tính</span>
                <span className="tabular-nums text-[#0F766E]">{formatVND(g2n.net)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setMonthlyIncome(g2n.net);
                setFeedback({ type: 'ok', text: `Đã điền ${formatVND(g2n.net)} vào thu nhập tháng. Bấm "Lưu thiết lập" để áp dụng.` });
              }}
              className="ios-press h-10 w-full rounded-[10px] bg-[#111315] text-[13px] font-medium text-white tabular-nums"
            >
              Áp dụng {formatVND(g2n.net)} làm thu nhập tháng
            </button>
          </div>
        )}
      </div>

      {/* Payday & Work Hours */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="cfg-payday" className="block text-[12px] font-medium text-[#646970]">
            Ngày nhận lương
          </label>
          <input
            id="cfg-payday"
            type="number"
            min={1}
            max={28}
            value={payday}
            onChange={(e) => setPayday(Math.min(28, Math.max(1, Number(e.target.value) || 1)))}
            className="tabular-nums mt-1.5 h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[15px] font-medium text-[#111315] focus:border-[#0F766E] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="cfg-hours" className="block text-[12px] font-medium text-[#646970]">
            Giờ làm / tháng
          </label>
          <input
            id="cfg-hours"
            type="number"
            min={40}
            max={320}
            value={workHours}
            onChange={(e) =>
              setWorkHours(Math.min(320, Math.max(40, Number(e.target.value) || 176)))
            }
            className="tabular-nums mt-1.5 h-11 w-full rounded-[12px] border border-[rgba(17,19,21,0.12)] bg-[#F6F6F4] px-3.5 text-[15px] font-medium text-[#111315] focus:border-[#0F766E] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Emergency Target Months */}
      <div>
        <span className="block text-[12px] font-medium text-[#646970]">
          Mục tiêu Quỹ khẩn cấp
        </span>
        <div className="mt-1.5 grid grid-cols-3 rounded-[11px] bg-[#F0F0EC] p-1">
          {([3, 4, 6] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setEmergencyMonths(m)}
              className={`ios-press h-10 rounded-[8px] text-[13px] font-medium tabular-nums ${
                emergencyMonths === m
                  ? 'bg-white text-[#111315] shadow-[0_1px_2px_rgba(17,19,21,0.08)]'
                  : 'text-[#646970]'
              }`}
            >
              {m} tháng
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="ios-press h-11 w-full rounded-[12px] bg-[#0F766E] text-[14px] font-medium text-white"
      >
        Lưu thiết lập
      </button>

      {/* Backup, Copy Summary & Restore */}
      <div className="border-t border-[rgba(17,19,21,0.08)] pt-4 space-y-2.5">
        <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#646970]">
          Báo cáo & sao lưu dữ liệu
        </h3>

        {feedback && (
          <div
            className={`rounded-[10px] px-3 py-2 text-[12.5px] ${
              feedback.type === 'ok'
                ? 'bg-[rgba(15,118,110,0.08)] text-[#0F766E]'
                : 'bg-[rgba(185,28,28,0.08)] text-[#B91C1C]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <button
          type="button"
          onClick={handleCopySummary}
          className="ios-press flex h-11 w-full items-center justify-center gap-2 rounded-[11px] border border-[rgba(17,19,21,0.12)] bg-white text-[13px] font-medium text-[#111315]"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[#0F766E]" strokeWidth={1.8} />
          ) : (
            <Copy className="h-4 w-4 text-[#646970]" strokeWidth={1.5} />
          )}
          {copied ? 'Đã sao chép tóm tắt tháng' : 'Sao chép tóm tắt tháng'}
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onExportJson}
            className="ios-press flex h-11 items-center justify-center gap-2 rounded-[11px] border border-[rgba(17,19,21,0.12)] bg-white text-[13px] font-medium text-[#111315]"
          >
            <Download className="h-4 w-4 text-[#646970]" strokeWidth={1.5} />
            Xuất JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="ios-press flex h-11 items-center justify-center gap-2 rounded-[11px] border border-[rgba(17,19,21,0.12)] bg-white text-[13px] font-medium text-[#111315]"
          >
            <Upload className="h-4 w-4 text-[#646970]" strokeWidth={1.5} />
            Nhập JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        <button
          type="button"
          onClick={handleConfirmReset}
          className={`ios-press flex h-11 w-full items-center justify-center gap-2 rounded-[11px] border text-[13px] font-medium ${
            confirmReset
              ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
              : 'border-[rgba(17,19,21,0.1)] bg-[#F6F6F4] text-[#646970] hover:text-[#B91C1C]'
          }`}
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
          {confirmReset
            ? 'Xác nhận khôi phục dữ liệu mẫu (25tr / 15tr)'
            : 'Khôi phục dữ liệu mẫu (25tr / 15tr)'}
        </button>
      </div>

      {/* PWA Version & Auto-Update */}
      <div className="border-t border-[rgba(17,19,21,0.08)] pt-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#646970]">
            Phiên bản & Cập nhật ứng dụng
          </h3>
          <span className="tabular-nums rounded-full bg-[#F0F0EC] px-2.5 py-0.5 text-[11px] font-medium text-[#646970]">
            v{pwaVersion}
          </span>
        </div>

        <div className="flex min-h-[44px] items-center justify-between rounded-[12px] bg-[#F6F6F4] px-3.5 py-2">
          <div className="min-w-0 pr-3">
            <p className="text-[13px] font-medium text-[#111315]">
              Tự động cập nhật khi có bản mới
            </p>
            <p className="text-[11.5px] text-[#646970]">
              Kiểm tra mỗi khi mở lại ứng dụng trên điện thoại
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={pwaAutoUpdate}
            onClick={() => onToggleAutoUpdate(!pwaAutoUpdate)}
            className={`ios-press flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              pwaAutoUpdate ? 'bg-[#0F766E] justify-end' : 'bg-[#D6D8DC] justify-start'
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.16)]" />
          </button>
        </div>

        {updateMsg && (
          <p className="rounded-[10px] bg-[#F6F6F4] px-3 py-2 text-[12px] text-[#646970]">
            {updateMsg}
          </p>
        )}

        {pwaStatus === 'available' ? (
          <button
            type="button"
            onClick={onApplyUpdate}
            className="ios-press flex h-11 w-full items-center justify-center gap-2 rounded-[11px] bg-[#0F766E] text-[13px] font-medium text-white"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.6} />
            Cập nhật lên bản mới ngay
          </button>
        ) : (
          <button
            type="button"
            disabled={checkingUpdate}
            onClick={async () => {
              setCheckingUpdate(true);
              setUpdateMsg(null);
              const result = await onCheckUpdate();
              setCheckingUpdate(false);
              if (result === 'up_to_date') {
                setUpdateMsg('Bạn đang dùng phiên bản mới nhất.');
              } else if (result === 'available') {
                setUpdateMsg('Đã có bản cập nhật mới, nhấn "Cập nhật lên bản mới ngay".');
              } else if (result === 'dev_mode') {
                setUpdateMsg('Đang chạy ở chế độ xem trước. Tự cập nhật kích hoạt khi xuất bản web.');
              } else {
                setUpdateMsg('Không có kết nối mạng để kiểm tra cập nhật.');
              }
            }}
            className="ios-press flex h-11 w-full items-center justify-center gap-2 rounded-[11px] border border-[rgba(17,19,21,0.12)] bg-white text-[13px] font-medium text-[#111315] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#646970] ${checkingUpdate ? 'animate-spin' : ''}`}
              strokeWidth={1.5}
            />
            {checkingUpdate ? 'Đang kiểm tra...' : 'Kiểm tra cập nhật'}
          </button>
        )}
      </div>
    </div>
  );
}

export function SettingsSheet(props: SettingsSheetProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title="Hồ sơ & Dữ liệu"
      subtitle="Lưu trữ cục bộ 100% trên thiết bị"
    >
      {props.open && <SettingsInner {...props} />}
    </BottomSheet>
  );
}
