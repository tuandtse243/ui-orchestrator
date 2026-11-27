---
name: design-research
description: Bước Research của /design — lập kế hoạch nhiều góc, chạy song song subagent design-researcher (một góc mỗi agent), lọc còn ≤12 reference card (≥3 ngoài ngành), viết research/synthesis.md có trỏ card và source log. Dùng sau khi Gate A đã duyệt.
---

Đầu vào: slug. Điều kiện: Gate A `đã duyệt` trong `projects/<slug>/ledger.md`. Không đọc project khác.

Đọc: `ledger.md` (phân loại, profile, track pack, **cờ tầng 2**; nếu ledger ghi pack "không có" mà `design-knowledge/tracks/<track>.md` của profile nay đã tồn tại với `applies_when` khớp → nạp nó và ghi lại vào ledger theo `/design` mục 3 bước 1b), `brief.md`. Nếu ledger có track pack: đọc `design-knowledge/tracks/<track>.md` (mục Pattern đáng tin, Cliché) — chỉ pack đã ghi trong ledger.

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

## 2. Fan-out song song — pha 1: shortlist

Gọi Agent tool với `subagent_type: design-researcher`, **một agent cho mỗi góc, tất cả trong cùng một message** để chạy song song. Prompt mỗi agent: `mode: shortlist`, đường dẫn tuyệt đối repo, `slug`, đường dẫn `brief.md`, góc (id, câu hỏi), số ứng viên tối đa cho góc, tầng cho phép (và nguồn tầng 2 được phép nếu cờ bật), tiền tố id ứng viên (`R1-`, `R2-`…). Không gửi lịch sử hội thoại. Ghi lại id của từng agent để gửi tiếp ở pha 2.

Researcher **chưa viết card** ở pha này; mỗi agent trả về shortlist: id ứng viên, URL, tên, ngành, lý do một dòng, đường dẫn ảnh đã chụp, trạng thái chụp, và `limits`.

## 3. Chọn ≤ 12 rồi mới làm card — pha 2

1. Gom shortlist vào `research/candidates.md` (một bảng, mọi ứng viên, kể cả ứng viên bị loại).
2. **Bạn** quyết định `outside_industry` cho từng ứng viên bằng cách so ngành của ứng viên với ngành trong brief (mục Phân loại), không dùng nhãn tự gán của researcher.
3. Loại: trùng site/trùng ý (mở ảnh để so), kém liên quan đến câu hỏi brief, không chụp được mà không có giá trị riêng.
4. Chọn tối đa **12**, trong đó **≥ 3** ngoài ngành, mỗi ứng viên được chọn có một câu "vì sao chọn". Thiếu ứng viên ngoài ngành → chạy thêm một researcher góc ngoài ngành (pha 1), không hạ chuẩn. Gán id card `C01…C12`.
5. Gửi danh sách được chọn cho đúng researcher đã tìm ra chúng bằng **SendMessage** (giữ context của agent): `mode: cards`, các cặp `<id ứng viên> → <Cnn>`, `outside_industry` do bạn quyết, câu "vì sao chọn". Researcher viết card đầy đủ tại `research/cards/Cnn.md`. Nếu không gửi tiếp được, gọi researcher mới với `mode: cards` kèm URL + đường dẫn ảnh của ứng viên.
6. Ứng viên không được chọn chỉ nằm trong `candidates.md` (kèm lý do loại) và `source-log.md` — không có file card.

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
