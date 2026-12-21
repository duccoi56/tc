import type {
  BudgetConfig,
  MicroActionTemplate,
  PlaybookCategory,
  ScienceId,
  ScienceStudy,
  UserProfile,
} from '../types/finance';
import { formatVND } from '../lib/format';

export const SCIENCE_STUDIES: Record<ScienceId, ScienceStudy> = {
  save_more_tomorrow: {
    id: 'save_more_tomorrow',
    shortLabel: 'Thaler & Benartzi, 2004',
    title: 'Save More Tomorrow™ (SMarT)',
    authors: 'Richard Thaler & Shlomo Benartzi',
    year: '2004',
    journal: 'Journal of Political Economy',
    mechanism:
      'Con người mắc thiên kiến hiện tại (Present Bias) và sợ mất mát nên khó cắt giảm chi tiêu ngay lập tức. Khi cam kết trích tiết kiệm từ phần lương tăng thêm trong tương lai, cảm giác mất mát biến mất và lạm phát lối sống (Lifestyle Creep) được chặn từ gốc.',
    keyFinding:
      'Nhóm tham gia chương trình tự động nâng tỷ lệ tiết kiệm mỗi khi tăng lương đã tăng mức tiết kiệm từ 3,5% lên 13,6% sau 40 tháng.',
    vietnamApplication:
      'Trích tiết kiệm tự động ngay ngày nhận lương ("Pay Yourself First") và nâng tỷ lệ tích luỹ thêm 2–3% mỗi đợt xét tăng lương hoặc thưởng định kỳ.',
  },
  mental_accounting: {
    id: 'mental_accounting',
    shortLabel: 'Thaler, 1985/1999',
    title: 'Mental Accounting — Kế toán tinh thần',
    authors: 'Richard Thaler (Nobel Kinh tế 2017)',
    year: '1985/1999',
    journal: 'Marketing Science / Journal of Behavioral Decision Making',
    mechanism:
      'Não bộ không đối xử mọi đồng tiền như nhau mà tự gán nhãn theo mục đích sử dụng. Khi tách rõ tài khoản hoặc hũ ngân sách, người dùng tự động tôn trọng ranh giới giữa tiền an toàn, tiền sinh hoạt và tiền hưởng thụ.',
    keyFinding:
      'Việc phân tách dòng tiền thành các ngăn có tên gọi rõ ràng làm giảm xu hướng tiêu lấn vào quỹ dài hạn mà không cần kiểm soát bằng ý chí liên tục.',
    vietnamApplication:
      'Tách ít nhất 3 ngăn riêng biệt: Quỹ khẩn cấp (thanh khoản cao), Tài khoản chi tiêu tháng (QR/thẻ), và Tài khoản tích luỹ/đầu tư dài hạn.',
  },
  rule_50_30_20: {
    id: 'rule_50_30_20',
    shortLabel: 'Warren & Tyagi, 2005',
    title: 'Quy tắc phân bổ 50/30/20',
    authors: 'Elizabeth Warren & Amelia Warren Tyagi',
    year: '2005',
    journal: 'All Your Worth: The Ultimate Lifetime Money Plan',
    mechanism:
      'Các bảng ngân sách có 15–20 danh mục nhỏ gây quá tải nhận thức (Cognitive Load) và dễ bỏ cuộc sau vài tuần. Gom toàn bộ dòng tiền vào 3 nhóm lớn giúp ra quyết định nhanh và duy trì kỷ luật lâu dài.',
    keyFinding:
      'Một khung tỷ lệ đơn giản, cân đối giữa chi phí thiết yếu (50%), mong muốn cá nhân (30%) và tương lai tài chính (20%) giúp giữ ổn định ngân sách trước biến động thu nhập.',
    vietnamApplication:
      'Với mức thu nhập đầu sự nghiệp, dùng 50/30/20 để duy trì cân bằng hoặc chuyển sang 50/20/30 khi muốn tăng tốc xây quỹ khẩn cấp và vốn đầu tư.',
  },
  pain_of_paying: {
    id: 'pain_of_paying',
    shortLabel: 'Prelec & Loewenstein, 1998',
    title: 'Pain of Paying — Nỗi đau khi chi trả',
    authors: 'Drazen Prelec & George Loewenstein',
    year: '1998',
    journal: 'Marketing Science',
    mechanism:
      'Thanh toán không tiền mặt (quét QR, thẻ, ví điện tử trả sau) tách rời khoảnh khắc mua sắm khỏi cảm giác mất tiền, làm mờ "nỗi đau chi trả" và đẩy chi tiêu bốc đồng tăng cao.',
    keyFinding:
      'Khôi phục mối liên kết giữa giá tiền và công sức thực tế tạo ra điểm dừng nhận thức lành mạnh trước các khoản mua không thiết yếu.',
    vietnamApplication:
      'Đặt quy tắc chờ 48 giờ cho mọi món đồ hưởng thụ trên 500.000 ₫ và quy đổi giá tiền sang số giờ làm việc thực tế trước khi quét mã.',
  },
  implementation_intentions: {
    id: 'implementation_intentions',
    shortLabel: 'Gollwitzer, 1999',
    title: 'Implementation Intentions — Ý định thực thi "Nếu–Thì"',
    authors: 'Peter Gollwitzer',
    year: '1999',
    journal: 'American Psychologist',
    mechanism:
      'Mục tiêu mơ hồ như "tháng này sẽ tiết kiệm nhiều hơn" thất bại khi gặp cám dỗ hoặc mệt mỏi. Gắn một tín hiệu cụ thể với một hành động cố định dạng "Nếu [sự kiện] → Thì [hành động]" giúp tự động hoá phản xạ.',
    keyFinding:
      'Kế hoạch "Nếu–Thì" tăng đáng kể tỷ lệ hoàn thành mục tiêu bằng cách uỷ quyền việc khởi động hành động cho tình huống thực tế.',
    vietnamApplication:
      'Chuyển mọi nguyên tắc tài chính thành câu lệnh ngắn: "Nếu lương về tài khoản → Thì chuyển khoản tích luỹ trước khi mở ứng dụng mua sắm".',
  },
  future_self_continuity: {
    id: 'future_self_continuity',
    shortLabel: 'Hershfield et al., 2011',
    title: 'Future Self-Continuity — Kết nối bản thân tương lai',
    authors: 'Hal Hershfield et al.',
    year: '2011',
    journal: 'Journal of Marketing Research',
    mechanism:
      'Con người thường xem bản thân sau 5–10 năm như một người xa lạ, dẫn tới chiết khấu theo thời gian (Hyperbolic Discounting) và ưu tiên thoả mãn tức thì hơn an toàn dài hạn.',
    keyFinding:
      'Khi hình dung rõ ràng trạng thái của bản thân trong tương lai, người tham gia sẵn sàng phân bổ tỷ lệ tiền cao hơn đáng kể cho quỹ dài hạn.',
    vietnamApplication:
      'Luôn đối chiếu chi tiêu lớn với giá trị lãi kép sau 3, 5 và 10 năm để nhìn thấy đánh đổi thực tế bằng con số cụ thể.',
  },
  low_cost_discipline: {
    id: 'low_cost_discipline',
    shortLabel: 'Barber & Odean, 2000; Markowitz, 1952',
    title: 'Chi phí thấp & Kỷ luật danh mục dài hạn',
    authors: 'Brad Barber & Terrance Odean; Harry Markowitz',
    year: '2000 / 1952',
    journal: 'The Journal of Finance',
    mechanism:
      'Theo Lý thuyết danh mục hiện đại (Markowitz, 1952), đa dạng hoá giúp tối ưu tỷ lệ lợi nhuận trên rủi ro. Ngược lại, giao dịch quá mức bào mòn lợi nhuận ròng do phí, thuế và sai lầm thời điểm (Barber & Odean, 2000).',
    keyFinding:
      'Những nhà đầu tư cá nhân giao dịch thường xuyên nhất đạt mức sinh lời ròng thấp hơn rõ rệt so với nhóm giữ danh mục đa dạng và ít thao tác.',
    vietnamApplication:
      'Người mới vốn nhỏ ưu tiên tích sản định kỳ (DCA) vào ETF chỉ số hoặc quỹ mở chi phí quản lý thấp thay vì liên tục lướt sóng hoặc cố "bắt đáy".',
  },
  sustainable_happiness: {
    id: 'sustainable_happiness',
    shortLabel: 'Dunn et al., 2011; Whillans et al., 2017',
    title: 'Chi tiêu tạo hạnh phúc bền vững',
    authors: 'Elizabeth Dunn, Daniel Gilbert, Timothy Wilson; Ashley Whillans et al.',
    year: '2011 / 2017',
    journal: 'Journal of Consumer Psychology / PNAS',
    mechanism:
      'Vật chất nhanh chóng bị thích nghi (Hedonic Adaptation), trong khi trải nghiệm ý nghĩa, sức khoẻ, kỹ năng và việc mua lại thời gian rảnh rỗi mang lại mức hài lòng bền vững hơn.',
    keyFinding:
      'Chi tiền để tiết kiệm thời gian cho các việc lặt vặt hoặc đầu tư vào sức khoẻ và trải nghiệm thực tế có tương quan cao với mức độ hạnh phúc cuộc sống.',
    vietnamApplication:
      'Dành riêng quỹ nâng cao kỹ năng sinh lời và ưu tiên ngân sách hưởng thụ cho sức khoẻ, học tập và trải nghiệm chất lượng thay vì chạy theo đồ dùng mới.',
  },
  habit_friction: {
    id: 'habit_friction',
    shortLabel: 'Wood & Rünger, 2016',
    title: 'Thiết kế thói quen & Ma sát môi trường',
    authors: 'Wendy Wood & Dennis Rünger',
    year: '2016',
    journal: 'Annual Review of Psychology',
    mechanism:
      'Phần lớn hành vi lặp lại hằng ngày được điều khiển bởi thói quen và môi trường xung quanh chứ không phải nghị lực. Giảm ma sát cho hành vi tốt và tăng ma sát cho hành vi xấu giúp kết quả bền vững hơn.',
    keyFinding:
      'Thay đổi cấu trúc môi trường (tự động hoá, xoá thẻ lưu sẵn) hiệu quả hơn việc cố gắng kiềm chế bản thân mỗi ngày.',
    vietnamApplication:
      'Đặt lịch chuyển khoản tự động cho quỹ tích luỹ (ma sát = 0) và gỡ liên kết thẻ/ví khỏi các ứng dụng mua sắm hay dùng ban đêm (tăng ma sát).',
  },
};

export const MICRO_ACTIONS: MicroActionTemplate[] = [
  {
    id: 'ma_payday_auto',
    scienceId: 'save_more_tomorrow',
    title: () => 'Đặt lịch chuyển khoản tích luỹ tự động',
    detail: (income, payday) =>
      `Đặt lệnh trích tự động ${formatVND(Math.round(income * 0.2))} vào ngày mùng ${payday} hàng tháng sang tài khoản tích luỹ riêng.`,
  },
  {
    id: 'ma_mental_bucket',
    scienceId: 'mental_accounting',
    title: () => 'Đặt tên rõ ràng cho từng ngăn tiền',
    detail: () =>
      'Đổi tên tài khoản hoặc hũ tiết kiệm trên app ngân hàng thành "Quỹ khẩn cấp 6 tháng", "Tích sản 10 năm" và "Hưởng thụ không tội lỗi".',
  },
  {
    id: 'ma_remove_card',
    scienceId: 'habit_friction',
    title: () => 'Gỡ thẻ thanh toán lưu sẵn',
    detail: () =>
      'Xoá thẻ hoặc ví trả sau đã lưu trên một ứng dụng mua sắm bạn hay mở buổi tối để tạo 30 giây cân nhắc trước khi thanh toán.',
  },
  {
    id: 'ma_cooling_check',
    scienceId: 'pain_of_paying',
    title: () => 'Quy đổi 1 món muốn mua sang giờ làm việc',
    detail: (income) =>
      `Với thu nhập ${formatVND(income)}/tháng (~${formatVND(Math.round(income / 176))}/giờ), hãy đưa món đồ > 500.000 ₫ vào Hộp chờ 48h trước khi quyết định.`,
  },
  {
    id: 'ma_if_then_bonus',
    scienceId: 'implementation_intentions',
    title: () => 'Viết 1 quy tắc "Nếu–Thì" cho tiền thưởng',
    detail: () =>
      'Chốt trước tỷ lệ: "Nếu nhận thưởng hoặc thu nhập phụ → Thì chuyển ngay 60% vào quỹ đầu tư và giữ 40% tự thưởng."',
  },
  {
    id: 'ma_future_view',
    scienceId: 'future_self_continuity',
    title: () => 'Xem lại mốc tài sản sau 5 năm',
    detail: () =>
      'Mở tab Tăng trưởng, kiểm tra chênh lệch giữa gửi tiết kiệm cố định và đầu tư DCA + Save More Tomorrow để củng cố động lực dài hạn.',
  },
  {
    id: 'ma_fee_audit',
    scienceId: 'low_cost_discipline',
    title: () => 'Rà soát phí giao dịch và quỹ đầu tư',
    detail: () =>
      'Ưu tiên kênh tích sản định kỳ có phí quản lý thấp; hạn chế kiểm tra bảng giá liên tục để tránh giao dịch cảm tính.',
  },
  {
    id: 'ma_skill_invest',
    scienceId: 'sustainable_happiness',
    title: () => 'Chọn 1 kỹ năng tăng thu nhập cho quý này',
    detail: () =>
      'Phân bổ ngân sách học tập vào một năng lực giúp tăng giá trị nghề nghiệp thay vì nâng cấp vật dụng không thực sự cần thiết.',
  },
  {
    id: 'ma_ratio_check',
    scienceId: 'rule_50_30_20',
    title: () => 'Kiểm tra tỷ lệ Thiết yếu hiện tại',
    detail: (income) =>
      `Đảm bảo chi phí cố định hàng tháng nằm gần ngưỡng ${formatVND(Math.round(income * 0.5))} để giữ dư địa tiết kiệm an toàn.`,
  },
];

export interface PlaybookCard {
  id: string;
  category: PlaybookCategory;
  categoryLabel: string;
  title: string;
  scienceId: ScienceId;
  mechanism: string;
  practicalApplication: string;
  actionType: 'apply_rule' | 'open_cooling_box' | 'open_simulator' | 'apply_50_20_30';
  actionLabel: string;
  ruleDraft?: {
    trigger: string;
    action: string;
    isPaydayStep: boolean;
  };
}

export const PLAYBOOK_CATEGORY_LABELS: Record<'all' | PlaybookCategory, string> = {
  all: 'Tất cả',
  spending: 'Kiểm soát chi tiêu',
  saving: 'Tự động tiết kiệm',
  investing: 'Đầu tư người mới',
  income_mindset: 'Tăng thu nhập & Tâm lý',
};

export function getPlaybookCards(profile: UserProfile, budget: BudgetConfig): PlaybookCard[] {
  const income = Math.max(0, profile.monthlyIncome);
  const save20 = formatVND(Math.round(income * 0.2));
  const save30 = formatVND(Math.round(income * 0.3));
  const needs50 = formatVND(Math.round(income * 0.5));
  const smtStep = formatVND(Math.round(income * 0.03));
  const skillBudget = formatVND(Math.round(profile.initialCapital * 0.08));
  const currentSaveAmount = formatVND(Math.round((income * budget.savingsPct) / 100));
  const hourly = formatVND(Math.round(income / Math.max(1, profile.workHoursPerMonth)));

  return [
    {
      id: 'pb_pay_yourself_first',
      category: 'saving',
      categoryLabel: 'Tự động tiết kiệm',
      title: 'Tự động trích ngay ngày lương & nâng dần khi tăng thu nhập',
      scienceId: 'save_more_tomorrow',
      mechanism:
        'Thiên kiến hiện tại khiến bạn luôn muốn hưởng thụ hôm nay và trì hoãn tiết kiệm sang tháng sau. Trích trước khi chi và cam kết nâng thêm 2–3% mỗi khi tăng lương loại bỏ cảm giác bị cắt giảm.',
      practicalApplication: `Với lương ${formatVND(income)}/tháng, chuyển tự động ${currentSaveAmount} vào ngày mùng ${profile.payday}. Mỗi lần lương tăng, tăng thêm ${smtStep}/tháng (+3%) trước khi nâng mức chi tiêu.`,
      actionType: 'apply_rule',
      actionLabel: 'Áp dụng vào Checklist ngày lương',
      ruleDraft: {
        trigger: `Lương về ngày mùng ${profile.payday}`,
        action: `Trích ngay ${save20} vào tài khoản tích luỹ và nâng thêm 2–3% mỗi khi tăng lương`,
        isPaydayStep: true,
      },
    },
    {
      id: 'pb_mental_accounts',
      category: 'saving',
      categoryLabel: 'Tự động tiết kiệm',
      title: 'Tách bạch 4 ngăn tài khoản có tên rõ ràng',
      scienceId: 'mental_accounting',
      mechanism:
        'Khi tất cả tiền nằm chung một số dư, não bộ dễ đánh giá quá cao khả năng chi trả. Phân chia thành từng ngăn mục đích giúp bảo vệ quỹ khẩn cấp khỏi các khoản chi phát sinh nhỏ lẻ.',
      practicalApplication: `Tách rõ: (1) Thiết yếu (${needs50}), (2) Hưởng thụ không tội lỗi, (3) Quỹ khẩn cấp 3–6 tháng, và (4) Đầu tư dài hạn.`,
      actionType: 'apply_rule',
      actionLabel: 'Áp dụng vào Checklist ngày lương',
      ruleDraft: {
        trigger: 'Bắt đầu kỳ chi tiêu tháng mới',
        action: `Chuyển đúng ${needs50} vào tài khoản chi tiêu thiết yếu và tách riêng tiền hưởng thụ`,
        isPaydayStep: true,
      },
    },
    {
      id: 'pb_50_30_20',
      category: 'saving',
      categoryLabel: 'Tự động tiết kiệm',
      title: 'Khung 50/30/20 và chế độ tăng tốc 50/20/30',
      scienceId: 'rule_50_30_20',
      mechanism:
        'Quá nhiều danh mục ngân sách gây quá tải nhận thức và khiến bạn bỏ cuộc. Chia thành 3 nhóm lớn giữ kỷ luật đơn giản, ổn định theo thời gian.',
      practicalApplication: `Ở mức lương ${formatVND(income)}/tháng, chế độ 50/30/20 tích luỹ ${save20}/tháng. Nếu muốn đẩy nhanh quỹ khẩn cấp, bật 50/20/30 để tích luỹ ${save30}/tháng.`,
      actionType: 'apply_50_20_30',
      actionLabel: 'Chuyển sang 50/20/30 ngay',
    },
    {
      id: 'pb_cooling_48h',
      category: 'spending',
      categoryLabel: 'Kiểm soát chi tiêu',
      title: 'Tạo ma sát 48 giờ cho khoản mua không thiết yếu',
      scienceId: 'pain_of_paying',
      mechanism:
        'Thanh toán QR và ví điện tử làm giảm "nỗi đau chi trả" gần như bằng không. Tạm dừng 48 giờ và quy đổi sang số giờ lao động đưa cảm xúc về trạng thái tỉnh táo.',
      practicalApplication: `Với mức ~${hourly}/giờ làm việc, mọi món đồ hưởng thụ trên 500.000 ₫ sẽ được đưa vào Hộp chờ 48h trước khi quét mã thanh toán.`,
      actionType: 'open_cooling_box',
      actionLabel: 'Mở Hộp chờ 48 giờ',
    },
    {
      id: 'pb_friction_design',
      category: 'spending',
      categoryLabel: 'Kiểm soát chi tiêu',
      title: 'Gỡ liên kết thẻ & tự động hoá việc tốt',
      scienceId: 'habit_friction',
      mechanism:
        'Ý chí có giới hạn, đặc biệt sau giờ làm việc. Tăng ma sát cho hành vi mua bốc đồng và giảm ma sát cho hành vi tiết kiệm giúp thói quen tự chạy mà không cần gắng sức.',
      practicalApplication:
        'Xoá thẻ lưu sẵn trên các app thương mại điện tử và tắt thông báo khuyến mãi ban đêm; đồng thời giữ lệnh chuyển khoản định kỳ sang quỹ tích luỹ.',
      actionType: 'apply_rule',
      actionLabel: 'Thêm vào quy tắc hành vi',
      ruleDraft: {
        trigger: 'Sau 22h đêm mở ứng dụng mua sắm',
        action: 'Chỉ thêm vào danh sách chờ, không thanh toán ngay khi chưa qua 48 giờ',
        isPaydayStep: false,
      },
    },
    {
      id: 'pb_if_then',
      category: 'spending',
      categoryLabel: 'Kiểm soát chi tiêu',
      title: 'Lập trình phản xạ tài chính bằng câu "Nếu–Thì"',
      scienceId: 'implementation_intentions',
      mechanism:
        'Biến quyết định tài chính thành quy tắc điều kiện rõ ràng giúp bỏ qua bước tranh luận nội tâm mỗi khi có tiền về hoặc khi gặp cám dỗ giảm giá.',
      practicalApplication: `Thiết lập cố định: "Nếu có khoản thưởng hoặc thu nhập phụ trên 500.000 ₫ → Thì trích ngay 50% bổ sung quỹ khẩn cấp hoặc vốn DCA."`,
      actionType: 'apply_rule',
      actionLabel: 'Áp dụng vào Checklist ngày lương',
      ruleDraft: {
        trigger: 'Nhận khoản thưởng hoặc thu nhập ngoài lương',
        action: 'Chuyển ngay 50% vào quỹ tích luỹ/đầu tư trước khi lên kế hoạch chi tiêu',
        isPaydayStep: false,
      },
    },
    {
      id: 'pb_dca_low_cost',
      category: 'investing',
      categoryLabel: 'Đầu tư người mới',
      title: 'Tích sản định kỳ (DCA) thay vì cố "bắt đáy"',
      scienceId: 'low_cost_discipline',
      mechanism:
        'Giao dịch thường xuyên bào mòn lợi nhuận qua phí, thuế và sai lầm tâm lý. Danh mục đa dạng, chi phí thấp nắm giữ dài hạn giúp tối ưu lợi nhuận ròng theo rủi ro.',
      practicalApplication: `Dành đều đặn ${save20}/tháng mua chứng chỉ quỹ mở hoặc ETF chỉ số chi phí thấp thay vì lướt sóng ngắn hạn với số vốn nhỏ.`,
      actionType: 'open_simulator',
      actionLabel: 'Xem mô phỏng tích sản',
    },
    {
      id: 'pb_future_self',
      category: 'income_mindset',
      categoryLabel: 'Tăng thu nhập & Tâm lý',
      title: 'Nhìn thấy tài sản của bản thân sau 3–10 năm',
      scienceId: 'future_self_continuity',
      mechanism:
        'Khi trực quan hoá được giá trị lãi kép dài hạn, não bộ bớt coi nhẹ tương lai và dễ dàng từ chối các khoản mua sắm mang lại phấn khích nhất thời.',
      practicalApplication:
        'Trước khi nâng cấp điện thoại hay chi tiêu lớn, đối chiếu chi phí cơ hội 10 năm ở mức lợi suất cân bằng 8%/năm ngay trong tab Tăng trưởng.',
      actionType: 'open_simulator',
      actionLabel: 'Mở lộ trình 10 năm',
    },
    {
      id: 'pb_skill_roi',
      category: 'income_mindset',
      categoryLabel: 'Tăng thu nhập & Tâm lý',
      title: 'Ưu tiên kỹ năng sinh lời, sức khoẻ và trải nghiệm',
      scienceId: 'sustainable_happiness',
      mechanism:
        'Niềm vui từ đồ vật giảm rất nhanh do thích nghi khoái cảm. Trong khi đó, nâng cao năng lực nghề nghiệp và sức khoẻ mang lại cả lợi suất thu nhập lẫn hạnh phúc dài lâu.',
      practicalApplication: `Giữ riêng ngân sách học tập (${skillBudget} từ vốn ban đầu) cho chứng chỉ, ngoại ngữ hoặc công cụ giúp tiết kiệm thời gian và tăng bậc lương.`,
      actionType: 'apply_rule',
      actionLabel: 'Thêm vào quy tắc hành vi',
      ruleDraft: {
        trigger: 'Cuối mỗi quý tài chính',
        action: 'Đánh giá 1 kỹ năng hoặc thói quen sức khoẻ cần đầu tư từ quỹ phát triển bản thân',
        isPaydayStep: false,
      },
    },
  ];
}

export interface ScenarioChecklistComparisonRow {
  label: string;
  liquidity: string;
  horizon: string;
  role: string;
}

export interface ScenarioChecklist {
  id: string;
  shortTag: string;
  title: string;
  summary: string;
  scienceIds: ScienceId[];
  questions: string[];
  takeaway: string;
  comparison?: ScenarioChecklistComparisonRow[];
}

export function getScenarioChecklists(profile: UserProfile): ScenarioChecklist[] {
  const skillBudget = formatVND(Math.round(Math.max(0, profile.initialCapital) * 0.08));
  const needsHalf = formatVND(Math.round(Math.max(0, profile.monthlyIncome) * 0.5));
  const monthlySave = formatVND(Math.round(Math.max(0, profile.monthlyIncome) * 0.2));

  return [
    {
      id: 'sc_bnpl',
      shortTag: 'Chi tiêu',
      title: 'Trước khi mua trả góp 0% hoặc Mua trước trả sau (BNPL)',
      summary:
        'Chia nhỏ số tiền làm giảm mạnh "nỗi đau chi trả" và dễ khiến nhiều khoản trả góp nhỏ cộng dồn thành áp lực cố định hàng tháng.',
      scienceIds: ['pain_of_paying', 'habit_friction'],
      questions: [
        'Nếu phải trả toàn bộ số tiền một lần ngay hôm nay (không làm ảnh hưởng quỹ khẩn cấp), tôi vẫn sẵn sàng mua chứ?',
        'Tổng các khoản trả góp hàng tháng sau khi cộng thêm món này có vẫn giữ chi phí cố định quanh mức ' + needsHalf + ' không?',
        'Tôi đã kiểm tra kỹ phí chuyển đổi, phí phạt trả chậm và đưa món này qua Hộp chờ 48 giờ chưa?',
      ],
      takeaway:
        'Chỉ nên dùng trả góp 0% khi đã có đủ tiền mặt tương ứng và không phát sinh phí ẩn; nếu không, hãy tích luỹ đủ rồi mới mua.',
    },
    {
      id: 'sc_fomo',
      shortTag: 'Tâm lý',
      title: 'Khi thấy bạn bè nâng cấp điện thoại / xe (FOMO)',
      summary:
        'Cảm giác muốn bắt kịp đồng trang lứa kích thích chi tiêu phòng vệ, nhưng niềm vui từ đồ vật mới thường hạ nhiệt rất nhanh.',
      scienceIds: ['sustainable_happiness', 'future_self_continuity'],
      questions: [
        'Thiết bị hiện tại có đang làm chậm công việc, gây mất thời gian hoặc ảnh hưởng an toàn thực tế không?',
        'Nếu không ai biết tôi nâng cấp món đồ này, tôi còn muốn bỏ tiền ra mua nữa không?',
        'Số tiền chênh lệch nếu giữ lại và đầu tư lãi kép 5–10 năm sẽ giúp tăng thêm bao nhiêu tháng tự chủ tài chính?',
      ],
      takeaway:
        'Nâng cấp theo chu kỳ sử dụng thực tế (3–4 năm) thay vì theo lịch ra mắt sản phẩm hoặc áp lực so sánh xung quanh.',
    },
    {
      id: 'sc_skill',
      shortTag: 'Thu nhập',
      title: `Cách dùng Quỹ Kỹ năng ${skillBudget} tạo đòn bẩy thu nhập`,
      summary:
        'Ở giai đoạn vốn ban đầu nhỏ, tăng năng lực tạo thu nhập thường mang lại tỷ suất hoàn vốn cao hơn nhiều so với tối ưu vài phần trăm lợi nhuận đầu tư.',
      scienceIds: ['sustainable_happiness'],
      questions: [
        'Khoá học, chứng chỉ hay công cụ này có gắn trực tiếp với kỹ năng giúp tăng bậc lương hoặc hiệu suất công việc trong 6–12 tháng tới không?',
        'Tôi có thể đặt lịch thực hành cố định ít nhất 3 giờ mỗi tuần trong 8 tuần liên tiếp để học xong không?',
        'Tôi đã tận dụng hết tài liệu miễn phí chất lượng cao trước khi chi ngân sách mua khoá trả phí chưa?',
      ],
      takeaway:
        'Ưu tiên khoản đầu tư nhỏ nhưng rõ đầu ra: ngoại ngữ công việc, chứng chỉ chuyên môn, kỹ năng giao tiếp/đàm phán hoặc công cụ tiết kiệm thời gian.',
    },
    {
      id: 'sc_drawdown',
      shortTag: 'Đầu tư',
      title: 'Khi thị trường đầu tư giảm 15–20% (giữ kỷ luật DCA)',
      summary:
        'Hoảng loạn bán ra hoặc ngừng góp đều khi thị trường điều chỉnh là lỗi hành vi phổ biến nhất khiến lợi nhuận dài hạn sụt giảm mạnh.',
      scienceIds: ['low_cost_discipline', 'implementation_intentions'],
      questions: [
        'Quỹ khẩn cấp 3–6 tháng của tôi vẫn đang nằm tách biệt an toàn, nên tôi không buộc phải bán tài sản lúc giá thấp chứ?',
        'Số tiền đang dùng để tích sản định kỳ (' + monthlySave + '/tháng) có thực sự là tiền nhàn rỗi chưa cần dùng trong ít nhất 3–5 năm tới không?',
        'Tôi đã chốt quy tắc "Nếu thị trường giảm sâu → Thì vẫn giữ nguyên lịch DCA và hạn chế mở bảng giá hằng ngày" chưa?',
      ],
      takeaway:
        'Với người tích sản dài hạn, giai đoạn thị trường giảm là lúc cùng số tiền hàng tháng mua được nhiều đơn vị tài sản hơn — miễn là giữ vững quỹ an toàn.',
    },
    {
      id: 'sc_instruments',
      shortTag: 'Kiến thức',
      title: 'Phân biệt Tiết kiệm kỳ hạn / Quỹ mở / ETF chỉ số cho vốn nhỏ',
      summary:
        'Thông tin trung lập giúp chọn đúng công cụ theo thời hạn sử dụng tiền; ứng dụng không khuyến nghị mã cổ phiếu hay quỹ cụ thể.',
      scienceIds: ['low_cost_discipline'],
      questions: [
        'Khoản tiền này thuộc Lớp an toàn (< 1 năm) hay Lớp tăng trưởng dài hạn (≥ 3–5 năm)?',
        'Tôi đã so sánh phí quản lý, phí mua/bán và thanh khoản thực tế giữa các kênh trước khi chuyển tiền chưa?',
        'Tôi có hiểu rõ rủi ro dao động giá ngắn hạn của công cụ mình sắp dùng không?',
      ],
      takeaway:
        'Dùng Tiết kiệm kỳ hạn ngắn cho Quỹ khẩn cấp và Quỹ không đều; cân nhắc Quỹ mở hoặc ETF chỉ số chi phí thấp cho mục tiêu tích sản dài hạn đa dạng hoá.',
      comparison: [
        {
          label: 'Tiết kiệm kỳ hạn',
          liquidity: 'Cao (rút gốc)',
          horizon: '1–12 tháng',
          role: 'Quỹ khẩn cấp, Sinking Funds',
        },
        {
          label: 'Quỹ mở',
          liquidity: 'Trung bình (T+2–T+5)',
          horizon: '3+ năm',
          role: 'Tích sản tự động theo tháng',
        },
        {
          label: 'ETF chỉ số',
          liquidity: 'Cao (trong phiên)',
          horizon: '5+ năm',
          role: 'Đa dạng hoá, phí quản lý thấp',
        },
      ],
    },
  ];
}

