# 🐾 Thú cưng đồng hành & bụi hoa/nấm — Spec

> Hệ thống: **Companion pet** (vườn + góc mọi trang) và **2 loài cây mới** · Trạng thái: **Đã duyệt** (Minh, 2026-12-03)
> Thay cho: garden-scene §3.5b "tất cả thú cưng cùng đi chơi" và linh vật Shiba cố định (PR #29, #30).
> **[Chốt]** = Minh đã quyết (03/12). Các mục từng ghi **[Chốt]** cũng đã được duyệt cùng ngày.

---

## 1. Overview

- Mỗi người học có **đúng một thú cưng đồng hành**. Chỉ con này đi dạo trong vườn, và cũng chỉ con này đứng ở góc mọi trang (thay cho Shiba cố định). **[Chốt]**
- **Shiba miễn phí, mặc định**: ai cũng có, đổi sang con đã mua lúc nào cũng được. **[Chốt]**
- Thêm thú cưng có xương và động tác thật: **Cáo**. **[Chốt]** Thỏ đã bỏ (Minh, 2026-12-07: model chưa đẹp).
- Gỡ **Slime rêu** và **Tinh linh than hồng (slime dung nham)**, hoàn tiền cho người đã mua. **[Chốt]**
- **Tinh linh đào** và **Tinh linh nước** chưa có 3D: ẩn khỏi Shop và khỏi bộ chọn; người đã mua vẫn giữ, mở lại khi có 3D. **[Chốt]**
- Thêm **bụi hoa** và **bụi nấm**: trồng như cây (1 phiên Pomodoro = 1 bụi), hạt mua trong Shop. **[Chốt]**

## 2. Learner fantasy & target feeling

- **Fantasy:** "Bạn nhỏ của mình đi theo mình khắp app: vui khi mình dịch đúng, ăn mừng khi mình xong bài."
- **MDA:** Fantasy + Expression (tự chọn bạn đồng hành, chọn loài cây) + Sensation.
- **Hành vi học (P1, P3):** thú cưng phản ứng theo **sự kiện học thật** (dịch đúng, lưu từ, xong bài, xong phiên). Đó là phản hồi mang tính thông tin, **không thêm Coins/XP**.
- **Không (P5):** thú cưng không buồn, không ốm, không đòi hỏi, không có đếm ngược hay FOMO.

## 3. Detailed rules

### 3.1 Chọn thú cưng **[Chốt]**

- Lưu ở `profiles.companion_pet` (null = Shiba). Server chỉ nhận con **đã sở hữu** và **đang mở** (có 3D).
- Chọn ở 2 nơi: mục **"Thú cưng của bạn"** dưới vườn và **Cài đặt** (cạnh nút bật/tắt linh vật).
- Đổi xong có hiệu lực ngay ở mọi trang, không cần tải lại.
- Nút bật/tắt linh vật ở góc vẫn giữ (theo thiết bị). Tắt góc thì vườn vẫn có thú cưng.
- Mua thú cưng mới **không** tự đổi bạn đồng hành. **[Chốt]** Thẻ trong Shop của con đã mua có link "Chọn ở Vườn".

### 3.2 Danh mục thú cưng

| id                 | Tên                 | Giá                | Kiểu                     | Trạng thái                     |
| ------------------ | ------------------- | ------------------ | ------------------------ | ------------------------------ |
| _(không có)_       | Shiba               | Miễn phí, mặc định | 4 chân, có xương         | **[Chốt]**                     |
| `pet-fox`          | Cáo                 | **220**            | 4 chân, có xương         | mới **[Chốt]**                 |
| `pet-bunny`        | Thỏ                 | —                  | —                        | **bỏ** (07/12), chưa từng bán  |
| `pet-slime-sakura` | Thỏ mochi anh đào   | 140                | nhảy, kỹ năng cánh hoa   | giữ                            |
| `pet-slime-cloud`  | Slime mây           | 200                | bay lơ lửng, kỹ năng mưa | giữ                            |
| `pet-slime-moss`   | Slime rêu           | —                  | —                        | **gỡ, hoàn 100**               |
| `pet-slime-ember`  | Tinh linh than hồng | —                  | —                        | **gỡ, hoàn 160**               |
| `deco-slime`       | Tinh linh đào       | —                  | —                        | ẩn, vẫn sở hữu, chưa chọn được |
| `pet-slime-water`  | Tinh linh nước      | —                  | —                        | ẩn, vẫn sở hữu, chưa chọn được |

### 3.3 Phản ứng theo sự kiện (góc và vườn)

Giữ các sự kiện của Shiba (`greet`, `correct`, `acceptable`, `incorrect`, `reward`, `flashcard`, `celebrate`). Mỗi con map sang động tác của nó **[Chốt]**:

| Sự kiện                          | Shiba                                                | Cáo      | Slime (mochi, mây)                               |
| -------------------------------- | ---------------------------------------------------- | -------- | ------------------------------------------------ |
| Đứng yên                         | Nghỉ                                                 | Nghỉ     | nhún nhẹ / lơ lửng                               |
| `greet`, `correct`, `acceptable` | Vẫy đuôi                                             | Ngồi co  | nhảy 1 cái                                       |
| `reward`, `flashcard`            | Ăn                                                   | Kéo giãn | xoay tròn ở góc; dùng kỹ năng khi bấm trong vườn |
| `celebrate`                      | Chạy                                                 | Chạy     | nhảy cao + xoay vòng                             |
| `incorrect`                      | đứng yên, chỉ nói câu động viên (như Shiba hiện tại) |          |                                                  |
| Đi dạo trong vườn                | Chạy                                                 | Đi bộ    | nhảy / bay theo lối đi                           |

- Đứng yên 15–30 giây thì làm một động tác vui ngẫu nhiên (như Shiba).
- Bấm vào thú cưng: con có xương chào (động tác `greet`), slime dùng kỹ năng như trước.
- Bỏ clip không dùng khi tối ưu file: Cáo "Ngửi" (vết tối ở gáy khi cúi). Clip của Cáo sau khi đổi tên: `idle`, `sit` (ngồi co), `stretch` (kéo giãn), `run`, `walk`.

### 3.4 Bụi hoa & bụi nấm **[Chốt]**

- 2 loài mới trong `tree_species`: `flower`, `mushroom`. Hạt `seed-flower`, `seed-mushroom`, **120 Coins** mỗi hạt (như sồi, anh đào). Mua hạt là loài tự mở (`can_plant_species` giữ nguyên).
- Luật trồng giữ nguyên: 1 phiên hoàn thành = 1 bụi trưởng thành ở ô trống đầu tiên. Bụi dùng chung ô với cây.
- 3D trong vườn: hoa `sprout` (mầm chung) → `flower-2` → `flower-3` → `flower-4`; nấm **có mầm riêng** `mushroom-1` → `mushroom-2` → `mushroom-3` → `mushroom-4`.
- Bụi thấp và rộng hơn cây: trong vườn cao 24 / 34 / 44 / 54 px (cây: 26 / 58 / 86 / 124), trang Pomodoro 26 / 34 / 44% khung (cây: 32 / 46 / 64%).
- Trang Pomodoro dùng ảnh 2D vẽ tay 3 giai đoạn như các cây khác (`/pomodoro/tree-<loài>-<giai đoạn>.webp`). Vẽ 6 ảnh mới bằng Gemini theo đúng style ảnh cây hiện có. **[Chốt]** Giai đoạn giữa: hoa = bụi nụ, nấm = 2 cây nấm.
- Không có luật "nở theo ngày" như anh đào. **[Chốt]**

## 4. Formulas

Không có công thức mới. Thứ tự giai đoạn dùng lại `stageFor(sessions)` (garden-scene §4.1).

## 5. Economy impact

| Nguồn / chỗ tiêu                      | Tiền tệ | Mức         | Ghi chú                                   |
| ------------------------------------- | ------- | ----------- | ----------------------------------------- |
| Shop: Cáo                             | Coins   | 220         | sink mới, mua một lần                     |
| Shop: hạt hoa / hạt nấm               | Coins   | 120 / 120   | sink mới, mua một lần                     |
| Hoàn tiền slime rêu / than hồng       | Coins   | +100 / +160 | một lần cho mỗi người đã mua (idempotent) |
| Thú cưng đồng hành, phản ứng, kỹ năng | —       | 0           | không thêm faucet                         |

- Số người đã mua slime rêu / than hồng: **NOT ASSESSED — NO DATA** (chỉ có DB local); hoàn tiền chạy trong migration nên đúng với mọi môi trường.
- Thứ tự giá thú cưng: 140 → 180 → 200 → 220, con có xương và nhiều động tác đắt nhất.

## 6. Retention hooks

Không thêm streak, mục tiêu hay sự kiện. Thú cưng chỉ khuếch đại phản hồi của các vòng học sẵn có.

## 7. UX & accessibility

- **Bộ chọn:** nhóm radio gồm các thẻ (ảnh, tên, nhãn "Đang đi cùng bạn"). Chọn bằng phím mũi tên, trình đọc màn hình đọc tên con và trạng thái. Chỉ hiện Shiba và các con đã sở hữu; con đã mua nhưng chưa có 3D hiện mờ kèm "Sắp có" **[Chốt]**; cuối nhóm có link "Mua thêm ở Shop".
- Đổi xong: vùng `aria-live` báo "Cáo sẽ đi cùng bạn"; góc màn hình đổi con ngay.
- **Giảm chuyển động** (`prefers-reduced-motion`): đứng yên, phản ứng chỉ đổi tư thế, không có hạt hiệu ứng.
- Kích thước ở góc giữ như Shiba hiện tại (sau lần giảm 30%). Mỗi con có chiều cao riêng để nhìn ngang nhau.
- Mọi chữ qua next-intl (VI / EN / JA), gồm tên thú cưng và tên 2 loài cây mới.

## 8. Edge cases & degenerate strategies

- Đang đi cùng slime rêu hoặc than hồng → món bị xoá, `companion_pet` tự về null, tức Shiba.
- Gọi RPC chọn con chưa sở hữu hoặc đang ẩn → server từ chối (42501), client giữ lựa chọn cũ.
- Gọi `buy_item` cho món đang ẩn → từ chối, không trừ tiền.
- Migration hoàn tiền chạy lại → idempotency key `refund:<item>` nên không cộng 2 lần.
- Tài khoản mới, chưa mua gì → Shiba.
- E2E: `NEXT_PUBLIC_MASCOT=off` vẫn ẩn thú cưng cả ở góc lẫn vườn, như hiện tại.
- Không có cách farm: chọn hay đổi thú cưng không cho Coins/XP.

## 9. Dependencies

`wallet_apply` (hoàn tiền), `purchases`, `buy_item`, Shop, trình vẽ vườn 3D, góc linh vật (`components/mascot/*`), Cài đặt, trang Pomodoro (ảnh cây, chọn loài), i18n.

## 10. Tuning knobs

| Núm                            | Giá trị    | Loại    | Nằm ở                        |
| ------------------------------ | ---------- | ------- | ---------------------------- |
| Giá Cáo                        | 220        | economy | `shop_items` (migration)     |
| Giá hạt hoa / nấm              | 120 / 120  | economy | `shop_items` (migration)     |
| Chiều cao mỗi con (góc, vườn)  | theo con   | feel    | `lib/mascot/companions.ts`   |
| Khoảng nghỉ trước động tác vui | 15–30 giây | feel    | như Shiba (`FIDGET_SECONDS`) |

## 11. Acceptance criteria

1. Tài khoản mới: Shiba ở góc và trong vườn; bộ chọn chỉ có Shiba và link sang Shop.
2. Mua Cáo → bộ chọn có Cáo; chọn → góc mọi trang và vườn đều là Cáo, không cần tải lại; trong vườn chỉ còn 1 thú cưng.
3. Người có slime rêu / than hồng: +100 / +160 Coins đúng một lần; món biến mất khỏi Shop; nếu đang đi cùng thì về Shiba.
4. Tinh linh đào / nước: không còn trong Shop; người đã mua vẫn thấy (mờ) trong bộ chọn, không chọn được.
5. Mua hạt hoa → trang Pomodoro mở "Bụi hoa"; xong 1 phiên → vườn có 1 bụi hoa trưởng thành.
6. pgTAP: không chọn được con chưa sở hữu hoặc đang ẩn; không mua được món ẩn; hoàn tiền idempotent.
7. E2E: chọn bạn đồng hành; mua hạt; không lỗi console.
8. Chỉ số theo dõi: tỉ lệ người học đổi bạn đồng hành; số phiên Pomodoro sau khi mua hạt (KPI engagement). Baseline: **NOT ASSESSED — NO DATA**.

## 12. Implementation notes

### 12.1 Dữ liệu (migration mới)

| Đối tượng                | Nội dung                                                                                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `tree_species`           | thêm `flower`, `mushroom` (file migration riêng, vì giá trị enum mới chỉ dùng được sau khi commit)                                              |
| `shop_items.available`   | `boolean not null default true`; false = không bán, không chọn được. `buy_item` từ chối món `available = false`                                 |
| Món mới                  | `pet-fox` 220, `pet-bunny` 180, `seed-flower` 120, `seed-mushroom` 120; thêm với `available = false`, T2 mở 2 hạt, T3 mở Cáo (Thỏ bị xoá)       |
| Ẩn                       | `deco-slime`, `pet-slime-water` → `available = false`                                                                                           |
| Hoàn tiền + gỡ           | mỗi người mua `pet-slime-moss` / `pet-slime-ember`: `wallet_apply(+giá, 'shop_refund', 'refund:<item>')`, rồi xoá món (cascade xoá `purchases`) |
| `profiles.companion_pet` | `text references shop_items on delete set null`; trigger kiểm tra kind `pet`, đã sở hữu, `available`; cấp quyền UPDATE cột này (giống `accent`) |

### 12.2 Code

- `lib/mascot/companions.ts` (thuần, có test): mỗi con một cấu hình (file model, chiều cao, kiểu: có xương / slime, map sự kiện → động tác).
- Máy trạng thái Shiba thành máy trạng thái chung cho con có xương. Slime ở góc dùng chuyển động thủ tục (nhún, nhảy, xoay).
- Vườn: chỉ vẽ bạn đồng hành. Con có xương đi bằng walker chung (`companion-walker.ts`, trước là `shiba-walker.ts`); slime dùng `PetBehaviour` sẵn có.
- Model: `public/mascot/fox.glb` (WebP 2048, meshopt, đổi tên clip); `public/garden3d/{flower-2..4, mushroom-1..4}.glb`.

### 12.3 Test case

| #   | Lớp   | Kịch bản                                | Kỳ vọng                             |
| --- | ----- | --------------------------------------- | ----------------------------------- |
| 1   | unit  | Map sự kiện → động tác cho từng con     | đúng bảng §3.3                      |
| 2   | unit  | `treeModelId` cho hoa / nấm, phiên 1–4  | sprout / mushroom-1, rồi -2, -3, -4 |
| 3   | unit  | Danh sách bộ chọn từ món đã sở hữu      | Shiba + con có 3D; đào, nước mờ     |
| 4   | pgTAP | Chọn con chưa sở hữu / đang ẩn          | từ chối                             |
| 5   | pgTAP | Mua món ẩn                              | từ chối, số dư không đổi            |
| 6   | pgTAP | Hoàn tiền chạy 2 lần                    | cộng đúng 1 lần                     |
| 7   | pgTAP | Xoá món đang là bạn đồng hành           | `companion_pet` = null              |
| 8   | E2E   | Chọn bạn đồng hành ở vườn               | góc đổi theo, vườn có 1 con         |
| 9   | E2E   | Mua hạt hoa, chọn loài ở trang Pomodoro | mở khoá                             |

### 12.4 Task (mỗi task một PR)

1. **T1 · Dữ liệu:** migration (§12.1) + pgTAP + types + catalog Shop + tên i18n. Shop ẩn món `available = false`. ✅ 2026-12-03 (PR #31)
2. **T2 · Bụi hoa & nấm:** model 3D vườn, 6 ảnh Pomodoro, ảnh hạt trong Shop, bộ chọn loài. ✅ 2026-12-07
3. **T3 · Bạn đồng hành:** `companions.ts`, máy trạng thái chung, vườn chỉ vẽ 1 con, góc vẽ đúng con đã chọn, bộ chọn ở vườn + Cài đặt, model Cáo, E2E. ✅ 2026-12-07

Thứ tự: T1 làm ngay (không cần file 3D). T2 và T3 làm khi đã có file GLB.
