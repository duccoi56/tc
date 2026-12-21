# Vững — Tài chính hành vi

Ứng dụng web / PWA quản lý và gia tăng tài chính cá nhân dựa trên kinh tế học hành vi, thiết kế tối ưu cho người mới đi làm tại Việt Nam (kịch bản mặc định: vốn ban đầu `25.000.000 ₫`, thu nhập thực lĩnh `15.000.000 ₫/tháng`).

## Tính năng chính (4 tab tối giản)

1. **Tổng quan:** Tài sản ròng, Quỹ khẩn cấp 2 tầng thanh khoản, hạn mức *An toàn để tiêu*, 1 hành động khoa học mỗi ngày, Kiểm tra cuối tuần (2 phút), ghi chi tiêu nhanh `< 5 giây` kèm cảnh báo Hộp chờ 48h, lọc lịch sử giao dịch theo tháng/nhóm/ghi chú.
2. **Phân bổ & Quy tắc:** Chuyển nhanh `50/30/20`, `50/20/30`, *Tuỳ chỉnh*, phân bổ vốn ban đầu giữ nguyên tổng, Quy trình Ngày lương 60 giây (*Pay Yourself First*), Quỹ chi tiêu không đều (*Sinking Funds*), Công cụ chia thưởng đột xuất, Checklist & Quy tắc *Nếu–Thì*.
3. **Tăng trưởng & Hộp chờ:** Mô phỏng lãi kép + *Save More Tomorrow* + công tắc cộng 50% thưởng tháng 13 + chỉ số Đệm tự chủ (*Runway*), công cụ Quy đổi thói quen chi nhỏ; Hộp chờ 48h đếm ngược trực tiếp kèm nhãn tác nhân kích hoạt và 1 chạm chuyển tiền bỏ qua vào Tích luỹ.
4. **Thư viện Khoa học:** 5 tình huống thực chiến tại Việt Nam (checklist 3 câu hỏi trung lập) và 9 nghiên cứu kinh tế học hành vi đã kiểm chứng.

## Tiện ích hồ sơ & PWA

- **Lưu trữ cục bộ 100% (`localStorage`):** tự động migrate từ `v1` sang `v2`, hỗ trợ Xuất / Nhập sao lưu JSON.
- **Trợ lý ước tính Gross → Net (2026 Việt Nam):** mặc định giảm trừ gia cảnh mới `15.500.000 ₫` bản thân / `6.200.000 ₫` người phụ thuộc (chỉnh sửa được) và biểu thuế luỹ tiến 5 bậc 2026.
- **Cài đặt PWA & Tự động cập nhật trên điện thoại:** đầy đủ icon iOS/Android (`180×180`, `192×192`, `512×512`, `maskable`). Service Worker được gắn mã phiên bản tự động mỗi lần build (`sw.js` + `version.json`); khi mở lại ứng dụng trên điện thoại và có bản mới, ứng dụng tự động tải và làm mới (có thể bật/tắt trong *Hồ sơ & Dữ liệu*).

## Chạy cục bộ

```bash
npm install
npm run dev
```

Kiểm tra chất lượng & build bản xuất bản:

```bash
npm run lint
npm run build
npm run preview
```

## Đưa lên GitHub & xuất bản GitHub Pages (miễn phí, có HTTPS cho PWA)

1. Tạo repository mới trên GitHub và đẩy toàn bộ mã nguồn lên nhánh `main`:
   ```bash
   git init
   git add .
   git commit -m "feat: Vung Tai Chinh v2"
   git branch -M main
   git remote add origin https://github.com/<tai-khoan>/<ten-repo>.git
   git push -u origin main
   ```
2. Vào **Settings → Pages → Source**, chọn **GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` đi kèm sẽ tự động build và xuất bản mỗi khi bạn `git push` lên `main`.
4. Trên iPhone (Safari) hoặc Android (Chrome), mở link GitHub Pages → chọn **Thêm vào Màn hình chính (Add to Home Screen)**. Mọi lần push code mới sau này sẽ tự động cập nhật bản PWA trên điện thoại.

## Lưu ý

Ứng dụng chỉ mang tính giáo dục và hỗ trợ ra quyết định tài chính cá nhân, không cấu thành khuyến nghị đầu tư hay tư vấn thuế chuyên biệt.
