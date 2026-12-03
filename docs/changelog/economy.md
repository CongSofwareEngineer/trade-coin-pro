# Changelog — Economy

## 2026-12-03
+ Link trong ô: `Link "Tên": https://...` → hiện `Tên ↗` làm link; URL trần → hiện domain thay chữ "Link" (FieldValue/index.tsx)
+ Mobile: card thảo luận cao > 280px bị thu gọn, nút mũi tên cạnh ngày + nút "Xem thêm / Thu gọn" ở cuối (DiscussionList/index.tsx)
+ Thêm thảo luận mới → chèn lên đầu (dòng 2, ngay dưới tiêu đề) thay vì append cuối sheet: `insertDimension` + ghi `RAW` (services/Google/sheets.ts)
+ Form thảo luận: cột tiêu đề ("Chủ đề thảo luận") luôn là textarea giống "Nhận định" (DiscussionForm/index.tsx)
+ Thêm cột bắt buộc "Ý kiến khác": sheet chưa có → form vẫn hiện ở cuối, ô tiêu đề được ghi vào sheet ở lần lưu kế tiếp; sheet mới tạo có sẵn cột này (constants/economy.ts, services/Google/sheets.ts)

## 2026-12-01
+ Ô sheet: dòng `+ ...` gắn làm dòng con của dòng phía trên (thụt 1 tab, chữ 0.9em); `https://...` trong text → link mở tab mới (FieldValue/index.tsx)

## 2026-11-27
+ Fix: sheet Thảo luận đọc nhầm `GOOGLE_SHEETS_ID` (sheet log chat) → bỏ fallback đó, chỉ `GOOGLE_ECONOMY_SHEET_ID` || `16YKbi…`, khớp source `hodiencong-info` (constants/economy.ts)
+ Fix: `GOOGLE_PRIVATE_KEY` bị bọc dấu `"` (Vercel không tự bỏ) → `crypto.sign` báo `DECODER routines::unsupported`; nay strip nháy + `\n` literal + ép newline cuối (services/Google/auth.ts)
+ Sheet ID đọc thêm `GOOGLE_SHEETS_ID` ngoài `GOOGLE_ECONOMY_SHEET_ID`, khớp tên env đang dùng (constants/economy.ts)
+ Thêm trang `/economy` 2 tab Thảo luận / Kiến thức, port logic từ source `hodiencong-info` (app/economy/*)
+ Thêm proxy `/api/economy/discussions` + `/api/economy/knowledge`, CRUD Google Sheets / Docs, key chỉ ở server (route.ts)
+ Google auth tự ký JWT RS256 bằng `node:crypto` thay `google-auth-library` → không thêm dependency, token cache tới khi gần hết hạn (services/Google/auth.ts)
+ `fields` của bảng thảo luận dựng từ dòng tiêu đề sheet, map role bằng regex → đổi tên / thêm cột không cần sửa code (services/Google/sheets.ts)
+ Ghi Sheets dùng `valueInputOption=RAW` + `INSERT_ROWS`; cột "Ngày tạo" / "Cập nhật" do server tự stamp (services/Google/sheets.ts)
+ Write Docs kèm `requiredRevisionId` → doc bị người khác sửa thì reject, form báo tải lại (services/Google/docs.ts)
+ Guard origin allow-list cho 2 route economy, sai origin → 403 (utils/apiGuard.ts)
+ Thêm `QUERY_KEY.EconomyDiscussion` / `EconomyKnowledge`, hook staleTime 30s, `refetchOnWindowFocus: false` (useEconomy.ts)
+ Thay `useMutation` + toast store bằng handler async + `isPending` + lỗi inline, theo convention repo (DiscussionForm.tsx, KnowledgeForm.tsx, ConfirmDelete.tsx)
+ Thêm `cn()` gộp class (utils/functions/index.ts) và `useMedia` đổi bảng → list dưới 1024px (hooks/useMedia.ts)
+ Copy `useModal` + store zustand `modal` / `drawer` + `MyModal` / `MyDrawer` từ source gốc thay modal tự dựng; desktop ra modal, mobile ra drawer `bottom` (useModal.ts, zustand/modal.ts, zustand/drawer.ts)
+ `MyModal` / `MyDrawer` mount 1 lần qua `ClientRender` trong layout, thêm dep `zustand` (app/layout.tsx, components/ClientRender)
