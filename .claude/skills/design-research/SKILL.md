---
name: design-research
description: Bước Research của /design — lập kế hoạch nhiều góc, chạy song song subagent design-researcher (một góc mỗi agent), lọc còn ≤12 reference card (≥3 ngoài ngành), viết research/synthesis.md có trỏ card và source log. Dùng sau khi Gate A đã duyệt.
---

Đầu vào: slug. Điều kiện: Gate A `đã duyệt` trong `projects/<slug>/ledger.md`. Không đọc project khác.

Đọc: `ledger.md` (phân loại, profile, track pack, **cờ tầng 2**), `brief.md`. Nếu ledger có track pack: đọc `design-knowledge/tracks/<track>.md` (mục Pattern đáng tin, Cliché) — chỉ pack đã ghi trong ledger.

## 1. Kế hoạch research → `research/plan.md`

Bảng góc, mỗi góc: `id`, câu hỏi cụ thể cần trả lời cho brief này, ngành/nguồn nhắm tới, ngoài ngành (có/không), số card tối đa. MUST có ít nhất:

| id | Góc | Ví dụ (cửa hàng skincare) |
|---|---|---|
| `same-industry` | Cùng ngành | các brand skincare D2C |
| `adjacent` | Ngành lân cận | nước hoa, thực phẩm chức năng |
| `typography` | Typography | site dùng serif hiển thị cho sản phẩm cao cấp (Typewolf) |
| `layout` | Layout / composition | editorial grid, nhịp section |
| `ux-pattern` | UX pattern của loại trang chính | **trang chi tiết sản phẩm** (PDP), giỏ, bộ lọc |
| `outside-industry` | Ít nhất 1 góc ngoài ngành | tạp chí khoa học, thiết bị âm thanh cao cấp |

Thêm góc khi brief cần (ví dụ bảng giá, onboarding). Tổng ngân sách ứng viên ~16–20 để còn chỗ lọc; góc ngoài ngành phải đủ để giữ ≥3 card ngoài ngành sau lọc.

Tầng truy cập: cờ tầng 2 trong ledger **tắt** (mặc định) → mọi researcher chỉ `tier1`. Bật → `tier1+tier2` kèm nguồn được phép. Không tự bật cờ.

## 2. Fan-out song song

Gọi Agent tool với `subagent_type: design-researcher`, **một agent cho mỗi góc, tất cả trong cùng một message** để chạy song song. Prompt mỗi agent gồm: đường dẫn tuyệt đối repo, `slug`, đường dẫn `brief.md`, góc (id, câu hỏi, ngoài ngành?), số card tối đa, tầng cho phép, tiền tố id (`R1-`, `R2-`…). Không gửi lịch sử hội thoại.

Chờ tất cả trả về. Gom `cards` và `limits`.

## 3. Lọc còn ≤ 12 card

1. Đọc từng card (không cần mở hết ảnh; mở ảnh khi phải so hai card trùng).
2. Loại: trùng site/trùng ý (giữ card có ảnh tốt hơn), kém liên quan đến câu hỏi brief, không có ảnh mà cũng không có giá trị riêng.
3. Giữ tối đa **12**, trong đó **≥ 3** `outside_industry: true`. Thiếu card ngoài ngành → chạy thêm một researcher góc ngoài ngành, không hạ chuẩn.
4. Card giữ lại: đổi tên thành `research/cards/C01.md` … `C12.md` (sửa `id` trong frontmatter); mỗi card có mục "Vì sao chọn" cụ thể. Card bị loại: chuyển sang `research/rejected/` kèm một dòng lý do loại trong `source-log.md`. Ảnh giữ nguyên chỗ.

## 4. `research/source-log.md`

Bảng: nguồn/URL, góc, tầng + cách truy cập, kết quả (`card Cnn` | `loại: lý do` | `blocked` | `http-error` | `timeout` | `cần tầng 2`), ghi chú giới hạn (banner, reveal-on-scroll, chỉ hero…). Nguồn cần đăng nhập khi cờ tắt → ghi giới hạn và một dòng đề xuất: "Đề xuất bật tầng 2 cho <nguồn> vì <lý do>" — đồng thời thêm câu hỏi cho người dùng vào ledger (`Hỏi ai: người dùng`). Không thử vượt captcha/chặn.

## 5. `research/synthesis.md`

Theo `design-knowledge/templates/synthesis.md`. Mọi pattern, cliché, cơ hội MUST trỏ về card (`[C02, C05]`); điểm không có card → bỏ. Cliché ghi tần suất (ví dụ 5/8 card cùng ngành) và mã anti-pattern liên quan trong `design-knowledge/anti-patterns.md` nếu có. Mục "Gợi ý cho Directions" phải đủ chất liệu cho 3 hướng khác nhau ở ≥2 trục.

## 6. Ảnh reference không phải asset

Ảnh trong `research/shots/` chỉ để phân tích. MUST NOT copy, nhúng hay trỏ tới chúng từ `directions/` hay `site/`. Ghi nhắc này ở đầu `synthesis.md` (template đã có).

## 7. Kết thúc

- Tự kiểm: `ls research/cards/C*.md | wc -l` ≤ 12; đếm `outside_industry: true` ≥ 3; mỗi card có `observed/inferred/borrow/do_not_copy/not_for`; mỗi dòng synthesis có `[C..]`.
- Ledger: Research xong (ghi số card, số ngoài ngành, giới hạn chính), `Bước hiện tại` = Directions. Research không có cổng — `/design` chuyển thẳng sang `design-direction`.
- Báo người dùng 3–5 dòng: số card, cliché chính, cơ hội khác biệt chính, giới hạn (nguồn bị chặn, đề xuất tầng 2 nếu có).
