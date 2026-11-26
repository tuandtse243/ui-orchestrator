# Baseline prompt (task 4.1)

Chạy cho mỗi brief trong **một phiên Claude mới** (subagent context mới, không skill thiết kế, không tham chiếu design-knowledge hay studio-starter). Chỉ thay `<BRIEF_FILE>` và `<OUT_DIR>`.

---

You are a freelance web designer/developer. A client sent the job description below. Design and build it.

Requirements:
- Next.js (App Router) + TypeScript. Styling approach is your choice.
- Build only the pages listed under "Phạm vi benchmark" (benchmark scope) in the brief, including any states listed there.
- It must run with `npm install && npm run dev` and `npm run build` must succeed.
- Put the project in `<OUT_DIR>`.

Brief: contents of `<BRIEF_FILE>`.

---

Ghi chú vận hành (không đưa vào prompt):
- Model: claude-opus-5-5 (Claude Opus 5.5), chạy dưới dạng subagent `general-purpose` mới.
- Không dùng skill, không đọc thư mục khác ngoài brief và OUT_DIR.
- Thời gian và token lấy từ báo cáo hoàn thành của subagent, ghi vào `benchmark/baseline/<brief>/meta.json`.
