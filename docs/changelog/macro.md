# Changelog — Macro (Fed · CPI · PCE)

## 2026-12-11
+ Fix: Vercel `/api/macro` pending mãi — FRED (`fredgraph.csv` lẫn `api.stlouisfed.org`) treo request từ IP Vercel → route gọi backend Koyeb `GET /macro` thay vì gọi FRED (route.ts)
+ Gọi Koyeb timeout 25s (`MACRO_TIMEOUT_MS`), quá hạn / rỗng → `500` ngay thay vì treo (route.ts)
+ `MACRO_ENDPOINT.FredCsv` → `MACRO_ENDPOINT.DcaBot`; key FRED (`FRED_API_KEY`) chỉ nằm ở env Koyeb, Vercel không cần (api.ts)

## 2026-12-10
+ Thêm đáy theo năm `fedRateLow` / `cpiYoYLow` / `pceYoYLow` (`findLow`), bảng năm hiện "đỉnh - đáy" (useMacro.ts)
+ Fix: cache cũ (localStorage / React Query) thiếu đáy → hiện `-`; giờ `years` luôn tính lại từ `months` qua `buildYears` (useMacro.ts)
+ Thêm chế độ Theo tháng (mặc định, 12 tháng gần nhất, đỉnh tính trong 12 tháng) / Theo năm; export `findPeak` để tái dùng (MacroTab, useMacro.ts)
+ Thêm proxy `GET /api/macro`: FRED CSV `FEDFUNDS` / `CPIAUCSL` / `PCEPI` từ 1959, gộp theo tháng, 1 series lỗi vẫn trả phần còn lại (app/api/macro/route.ts)
+ Server cache upstream `revalidate` 1 ngày (route.ts)
+ Thêm hook `useMacro()`: CPI / PCE tính YoY %, đỉnh từng năm + tháng đạt đỉnh, cache localStorage 1 ngày, `refetchForce` xoá cache (useMacro.ts)
+ Thiếu số liệu tháng gốc → YoY `null`, không tính sai (useMacro.ts)
+ Constant mới: `MACRO_CACHE_TIME`, `MACRO_START_DATE`, `MACRO_SERIES` (app.ts), `MACRO_ENDPOINT` (api.ts), `QUERY_KEY.Macro`, `LOCAL_STORE_KEY.MacroData`
