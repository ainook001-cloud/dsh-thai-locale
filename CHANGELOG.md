# Changelog

บันทึกการเปลี่ยนแปลงของ dsh-thai-locale เรียงจากใหม่ไปเก่า
รูปแบบเลขเวอร์ชันดูที่ [VERSIONING.md](VERSIONING.md)

## 1.6.3 — แปล forgePanel (หน้ารีวิวโค้ดของปลั๊กอินทดลอง) ครบ 425 คีย์

**คีย์ไทยใน `thDicts`: 5,721 → 6,146 คีย์ / 88 → 89 namespace**

### เพิ่ม namespace ใหม่ `forgePanel` (425 คีย์)

คำแปล UI ของ `@deepseek-ai/dsh-experimental-client-ui-forge` (หน้ารีวิวโค้ด / คำขอเปลี่ยนแปลง / ทรีงาน) ซึ่งไม่ได้ติดตั้งในเครื่องนี้ แต่ดึงข้อความซอร์สจีนออกมาได้ครบและแปลทั้งหมด:

- การเปลี่ยนแปลงโค้ด (diff) · เลนส์แบ่งชั้น · สถานะรีวิวแล้ว · การเลือกคอมมิต
- ทรีงาน (worktree): การสร้าง, กู้คืน, ข้อจำกัดต่าง ๆ
- การสนทนาจากรีวิว (GitHub review threads) · การส่งรีวิว · ฉบับร่าง
- ข้อความ toast แจ้งสถานะและข้อผิดพลาดครบทุกกรณี

### เพิ่ม 5 คีย์ใน `voice-input`

ชื่อภาษาอัดเสียงที่ขาดไป: สเปน ฝรั่งเศส เยอรมัน รัสเซีย โปรตุเกส

### เพิ่ม namespace `deepseekChatImport` (31 คีย์)

หน้าต่างนำเข้าแชทจาก DeepSeek ทั้งกล่องโต้ตอบและข้อความแจ้งข้อผิดพลาด

## 1.6.2 — แปลหน้าจอที่ยังเป็นจีน: หน้าสไตล์การตอบ + การ์ดปลั๊กอิน Android

**คีย์ไทยใน `thDicts` ไม่เปลี่ยน (5,721 คีย์ / 88 namespace)** — รอบนี้เป็นการปิดช่องว่างที่ตัวตรวจเดิมมองไม่เห็น เพราะข้อความพวกนี้ไม่ได้อยู่ในพจนานุกรมของเอนจิ้น แต่ฝังอยู่ในโค้ดของปลั๊กอินเอง

### 1) หน้า「AI 回复风格」(สไตล์การตอบ) แปลครบทั้งหน้า

หน้านี้เป็น UI ของปลั๊กอิน `dsh-core-memory` ฝังอยู่ใน `lib/client.js` (คอมโพเนนต์ `PersonaSection`) และ `lib/persona.js` — ไม่มีใน `thDicts` จึงไม่เคยถูกแปลเลยทั้งหน้า

| ไฟล์ต้นทาง | ข้อความ | สิ่งที่แปล |
|---|---|---|
| `dsh-core-memory/lib/client.js` | 19 | หัวข้อหน้า, สวิตช์เปิด/ปิด, ข้อความโหลด/ผิดพลาด, ปุ่มบันทึก, ตัวนับตัวอักษร, placeholder, ข้อความแจ้งผล |
| `dsh-core-memory/lib/persona.js` | 24 | ชื่อและคำอธิบายพรีเซ็ตทั้ง 12 ตัว (ค่าเริ่มต้น, สดใสกระฉับกระเฉง, กระชับมืออาชีพ, รัดกุมเชิงวิชาการ, ขำขันมีอารมณ์ขัน, นุ่มนวลรับฟัง, โสกราตีส, ปากร้ายใจดี, นักเล่านิทาน, ตัวจิกกัด, โทรเลขมินิมอล, กำหนดเอง) |

**ตั้งใจไม่แปล 65 ข้อความ** — คือ `text` ของแต่ละพรีเซ็ต ซึ่งเป็น system prompt ที่ถูกฉีดเข้าโมเดลโดยตรง การแปลจะเปลี่ยนน้ำหนักคำสั่งที่ AI ได้รับ (กฎเดียวกับ `dsh-humanizer` ในรุ่น 1.6.0)

### 2) การ์ดปลั๊กอินที่ยังเป็นจีน 15 รายการ

การ์ดกลุ่ม `dsh-android-*` ไม่เคยอยู่ใน `plugin-locales/cards/th.txt` เลย ทำให้หน้าปลั๊กอินแสดงชื่อจีน เช่น `AI 浏览器`, `悬浮气泡`

| กลุ่ม | จำนวน | ตัวอย่าง |
|---|---|---|
| `dsh-android-*` (ใน bundle) | 14 | `dsh-android-browser-pane` → แผง AI เบราว์เซอร์ · `dsh-android-bubble` → ควบคุมฟองลอย · `dsh-android-uiagent` → เครื่องมือดีบัก UI |
| ตัว bundle เอง | 1 | `dsh-android-bundle` → ชุดความสามารถในตัวของ DSH Android |

การ์ดในไฟล์ `th.txt`: **229 → 244 รายการ** · เขียน `th.json` ได้จริง **190 → 207 ไฟล์**

### 3) แก้เครื่องมือติดตั้งให้เจอปลั๊กอินที่หายไป

- `tools/install-plugin-cards.mjs` — เดิมหาแค่ `engine/node_modules` กับ `profiles/web/node_modules` ทำให้ปลั๊กอินแบบ link (`dsh-core-memory`, `dsh-preset-razor`) และปลั๊กอินที่ซ้อนใต้ bundle (`dsh-android-*`) หาไม่เจอทั้งหมด ตอนนี้ค้นเพิ่มใน `~/.dsh/node_modules` และ `~/.dsh/node_modules/<bundle>/node_modules` ด้วย พร้อมสร้างโฟลเดอร์ `locale/` ให้ถ้ายังไม่มี
- `tools/install-plugin-ui.mjs` — เพิ่ม mapping `core-memory` → `lib/client.js` และ `core-memory-persona` → `lib/persona.js` (สองไฟล์อยู่ปลั๊กอินเดียวกันแต่คนละไฟล์ จึงต้องมี `pkgOverride` แยกชื่อไฟล์คำแปลออกจากชื่อแพ็กเกจ)

### ตรวจหลังปล่อย

`--check` ผ่าน · `check-translations` 0 ข้อผิดพลาด · `check-roast` 0 · `check-coverage` 0 (ซอร์ส 68 namespace / 3,589 คีย์ ตรงกับไทยครบ) · `node --test` ผ่านทั้งหมด

### ต้องทำหลังติดตั้ง

**รีสตาร์ท DSH 1 ครั้ง** หน้า「สไตล์การตอบ」กับการ์ดปลั๊กอินจึงจะเปลี่ยนเป็นภาษาไทย

## 1.6.1 — ตามเอนจิ้น 0.2.2-rc.5: เพิ่ม 10 namespace ใหม่ 941 คีย์

**คีย์ไทย: 4,601 → 5,721 (75 → 88 namespace)**

เอนจิ้นเปลี่ยนจาก 0.2.1-rc.2 เป็น 0.2.2-rc.5 (ชื่อแพ็กเกจแอปเปลี่ยนจาก `com.dsh.android` เป็น `com.dsh.mybuild` ด้วย) ทําให้มี namespace และคีย์ใหม่ที่ยังไม่มีคําแปลไทย ตรวจด้วยการรันบันเดิล client ของเอนจิ้นใน vm แล้วดึงพจนานุกรม `zh`/`en` ที่ลงทะเบียนจริง 68 namespace เทียบกับ `thDicts` ทีละคีย์

**10 namespace ใหม่ (543 คีย์ ที่ต้นทางมีแต่ไทยไม่มีเลย)**

| namespace | คีย์ | หน้าจอ |
|---|---|---|
| `liveshare` | 223 | แชร์เซสชัน (สิทธิ์, Relay, ผู้ดู, เหตุผลที่ถูกปฏิเสธ) |
| `stats` | 177 | ตารางสถิติเทิร์น/ขั้น/โทเคน |
| `cuaPermissions` | 66 | สิทธิ์การใช้คอมพิวเตอร์ (Windows/macOS) |
| `creationRecommendations` | 53 | สร้างหน้า/ปลั๊กอินจากคําแนะนํา |
| `fileActions` | 12 | เมนูจัดการไฟล์ |
| `entryCustomization` | 7 | ปักหมุดรายการไว้แถบด้านข้าง |
| `contextMenu` | 2 · `account.notifications` 1 · `fileDrag` 1 · `messageQuotes` 1 | ข้อความสั้น |

**เติมคีย์ที่ขาดใน namespace เดิม (398 คีย์)** — ตัวใหญ่คือ `pluginManager` 75 (หน้าอัปเดต/เวอร์ชัน), `schedule.manager` 71, `settings.models` 40 (นโยบายลองใหม่), `sidebarFiles` 36 (ค้นหาไฟล์), `settings` 24 (ช่องทางอัปเดตเดสก์ท็อป), `settings.webSearch` 24, `conversation` 24 และ `agent-team`, `chat`, `open-in-app`, `pluginMarket`, `schedule.catalog`, `trajectory`, `sidebar`, `sidebarRight`, `sidebarTerminal`, `subagent`, `question`, `session-log-download`

**ปลั๊กอินภายนอก** — `dshOps` 52 (จาก `dsh-ops`), `logicprobe.plugins` 8 และ `dsh-opencode` 119 (คีย์ชุดเดียวกับ `dsh-opencode-patch` จึงคัดลอกคําแปลที่ตรวจแล้วมาใช้)

**แก้ค่าไทยที่ต้นทางเปลี่ยนไป 5 คีย์** — `frequency.cron`/`frequency.cronLocal` ทั้ง `schedule.catalog` และ `schedule.manager` (ต้นทางเปลี่ยนเป็น `Custom`) และ `settings.webSearch.baseUrlHint` ที่เดิม hardcode `/messages` แทนการใช้ `{path}` (ตัวตรวจ placeholder จับได้)

**เครื่องมือ**
- `tools/extract-engine-source.mjs` (ใหม่) — รันบันเดิล client ของเอนจิ้นใน vm แล้วเก็บพจนานุกรม `zh`/`en` ที่ลงทะเบียนจริงเป็น `tools/engine-source.json` (ไม่อยู่ใน git) รันด้วย `npm run engine:source`
- `tools/check-coverage.mjs` — เทียบกับ snapshot นี้เป็นหลัก (68 namespace / 3,589 คีย์ ตรงกับไทยทั้งหมด) เดิมสแกนแบบ static ซึ่งจับคู่ได้ 0 namespace ในรุ่นใหม่; หาโฟลเดอร์เอนจิ้นเองจาก `DSH_HOME` ไม่ตรึงชื่อแพ็กเกจแอปแล้ว
- `tools/lib/find-engine.mjs` (ใหม่) — ใช้ร่วมกับตัวติดตั้งการ์ด/โลเคลัล
- `tests/client-plugin.test.mjs` — เลิกตรึงจํานวน namespace ที่ 75 แล้วนับจากพจนานุกรมจริง

**ตรวจหลังปล่อย**: `--check` ผ่าน · `check-translations` 0 ข้อผิดพลาด · `check-roast` 0 · `check-coverage` 0 · `node --test` 6/6

**ยังไม่ได้ทํา**: ชุดกวนตีนของคีย์ใหม่ 722 คีย์ (ยัง fallback ไปไทยธรรมดา) — ตัวตรวจรายงานตรง ๆ ว่า "ยังไม่เขียน 722"

## 1.6.0 — แปล UI ข้างในปลั๊กอิน 379 ข้อความ

**UI ของปลั๊กอินเอง: 624 → 1,003 คีย์ (15 ไฟล์)**

| ปลั๊กอิน | ข้อความ |
|---|---|
| `dsh-ppt-master` | 299 (คำอธิบายเครื่องมือ + พารามิเตอร์ + ข้อความแจ้งเมื่อ dependency ขาด) |
| `@cccuuuhhh/dsh-skill-groups` | 28 (ข้อความผลลัพธ์ /skillset) |
| `@jiuling/dsh-mcp-manager` | 25 (ป้ายตั้งค่า + HTTP error) |
| `dsh-humanizer` | 19 (ป้ายผล, config, tool description) |
| `dsh-logicprobe` | 8 (สวิตช์ Gate) |

**ตั้งใจไม่แปล**: system prompt 16 ข้อความของ `dsh-humanizer` (`STYLE_RULES` + `DOMAIN_INTRO`) — ไม่ใช่ข้อความผู้ใช้เห็น และการแปลจะเปลี่ยนน้ำหนักคำสั่งที่ AI ได้รับ

**เครื่องมือ**: `install-plugin-ui.mjs` รองรับ scoped package และหลาย entry ต่อแพ็กเกจ

## 1.5.2 — แปลการ์ดครบ 45/45 + ลดดีเลย์สลับภาษา

**แปลการ์ดปลั๊กอินครบทุกตัวที่ติดตั้ง**
- เพิ่ม 33 การ์ด (196 → 229) ให้ครบ 45/45 ปลั๊กอินในโปรไฟล์ `web`
- ชื่อ+คําอธิบายดึงจาก `package.json` จริงของแต่ละแพ็กเกจ
- เขียน `locale/th.json` ลงเครื่อง 203 ไฟล์ (221 ทั้งเครื่อง: เอนจิน 214 + โปรไฟล์ 7)

**ลดดีเลย์ตอนสลับภาษา 63.8 → 52.0 ms**
- ลบ 1,613 คีย์ของ `th-roast` ที่ค่าเหมือนไทยธรรมดา ให้ fallback `th-roast → th`
- `lib/client.js` 883.5 → 788 KB, `th-roast` register 4,601 → 2,988 คีย์
- ที่เหลือ ~44 ms เป็นกลไก DSH core แก้จากปลั๊กอินไม่ได้

**เอกสาร**
- เพิ่ม `docs/translation-status-by-plugin.md` — ตารางสถานะรายปลั๊กอิน + อธิบาย 4 ชั้นการแปล
- แก้ตัวเลขล้า: 196→229 การ์ด, 625→624 คีย์, 221 ไฟล์ th.json ทั้งเครื่อง

## 1.5.1 — งาน COMPLETE-ALL (release แล้ว)

ตรวจคุณภาพคำแปล ไม่ได้เพิ่มคำแปลใหม่

**เครื่องมือใหม่**
- `tools/check-coverage.mjs` — ตรวจความสอดคล้อง 3 ทาง: `th` กับ `th-roast`, เทียบกับซอร์ส `zh`/`en` ของแพ็กเกจเอนจิ้น, และจับคีย์ที่ไม่มีต้นทาง

**แก้ตามผลตรวจปลาทองและผลตรวจ P5**
- `plugin-locales/ui/compaction-threshold.json` — ลบคีย์ `" 轮"` ที่ค่าเป็นสตริง 0 ไบต์ (เหลือ 22 คีย์)
- `TRANSLATION_STATUS.md` — sync 6 แถวที่อ้างข้อความเก่า เช่น `เกินเวลาอย่างที่ GitHub` → `GitHub ใช้เวลานานเกินกำหนด`
- `AGENTS.md` — แก้ข้อความที่อ้างผิดว่า 196 การ์ด = "ทดลอง + หลัก + ที่ติดตั้งเอง" ของจริงคือ 192 ตัวจาก `@deepseek-ai` บวก 4 ตัวนอกขอบเขต และปลั๊กอินทดลอง 22 ตัวไม่อยู่ในไฟล์นั้น

**P1 ตรวจคำแปล 178 รายการ** (ถูกอยู่แล้ว 170 · แก้ 8)
- `command.description.compact` — "ที่เก่ากว่า" → "ที่เก่า" (ต้นทางไม่มีตัวเทียบ)
- `pluginManager.restartReasonHostModule` — เติมกริยาที่ขาด
- `pluginManager.restartReasonModuleComparison` — ระบุว่าเทียบกับไฟล์บนดิสก์
- `pluginManager.registryLegend` — ตัดคำซ้ำความ
- `pluginManager.reasonNotRemovable` — แก้อนุประโยคที่ความหมายเพี้ยน
- `settings.anyBg.uiProduced` — "โปรดักชัน" → "ผลงานที่ได้" (ผิดบริบทป้ายโซน UI)
- `settings.anyBg.descColor` — เลี่ยงคำโรมันปน
- `thinking-api.intro` — "ด้วยบทบาท" → "เพราะบทบาท"

**ปรับชุดกวนตามคำแปลที่แก้** — 4 คีย์ใน `tools/roast-source/pluginManager.json` และ `thinking-api.json` ให้ตรงความหมายใหม่

## 1.5.0

- ชุดไทยกวนตีนครบ **75/75 หมวด** (4,601 คีย์) เขียนใหม่ 2,988 คีย์ คงเดิม 1,613 คีย์ (ชื่อแบรนด์ คําสั่ง ตัวเลข สัญลักษณ์)
- ไม่มีคีย์ใด fallback ไปภาษาไทยธรรมดาอีก
- เพิ่มคําแปลกวน 19 หมวดหลัง รวม `settings.ourFreeModel` (775), `trajectory` (192), `schedule.manager` (187), `dsh-android-mobile.privileged` (142), `workspace`, `dsh-opencode-patch`, `voice-input`, `settings.account`, `settings.models`, `pluginMarket`, `schedule.catalog`, `dsh-android-market`, `cordis`, `session-inspector`, `better-dsh-session-deletetool`, `shortcuts`, `deliverables`, `dsh-android-mobile.*`
- แก้คําไทยเพี้ยนในพจนานุกรมปกติ 1 จุด (`ยกยกเลิก` → `ยกเลิก`)

## 1.4.1

- ชุดกวน 62/75 หมวด (2,203 คีย์)
- เพิ่มหมวด `deliverables`, `shortcuts`, `cordis`, `session-inspector`, `better-dsh-session-deletetool`, `settings.models`
- แนบไฟล์ `dsh-thai-locale-1.4.1.tgz` สําหรับติดตั้งออฟไลน์
- แก้ `ยกยกเลิกการเลือก` → `ยกเลิกการเลือก`

## 1.4.0

- ชุดกวน 56/75 หมวด (1,793 คีย์)
- แก้คําไทยเพี้ยนในพจนานุกรมปกติ 21 จุด เช่น `กลับสสู่`, `คู่มอื`, `แทนที้`, `รายละเอียด`, `ตรวจเครื่องข่ายย`, `บเราวเซอร`

## 1.3.0

- ย้ายคําแปลกวนออกจาก `lib/client.js` เป็นไฟล์ละหมวดใน `tools/roast-source/`
- เพิ่ม `tools/build-roast.mjs` (ประกอบบล็อก) และ `tools/check-roast.mjs` (ตรวจคุณภาพ 8 หมวด)
- `lib/client.js` เล็กลงจาก 946 KB เหลือ 496 KB
- ไฟล์ต้นทางเป็นบางส่วนได้ คีย์ที่ไม่เขียนจะ fallback ไปไทยธรรมดา

## 1.2.0

- เพิ่มภาษา `th-roast` (ไทยกวนตีน) ในตัวเลือกภาษา
- เปลี่ยน fallback ของ `th` จาก `zh` เป็น `en` เพราะระบบบังคับให้สายจบที่ `en`
- ข้อจํากัด: ชุดกวนรอบนี้ใช้กฎเติมคําท้ายเกือบทั้งหมด (4,034 จาก 4,601 คีย์) คุณภาพไม่สม่ําเสมอ — แก้ใน 1.3.0

## 1.1.0

- แปลการ์ดปลั๊กอิน 196 แพ็กเกจ
- แปลข้อความ UI ของปลั๊กอิน 9 ตัว รวม 625 รายการ
- พจนานุกรม `dsh-our-free-model` 873 คีย์ และ `dsh-amd-free-model` 188 คีย์
- แปลตลาดปลั๊กอิน: 23 หมวด และคําอธิบายปลั๊กอิน 57 รายการ

## 1.0.6.1

- แก้ 15 ข้อตามรายงานตรวจปลาทอง

## 1.0.6

- แก้บัคเอกสาร และเปลี่ยนไปรันเทสต์กับโค้ดจริง

## 1.0.5

- แก้ NOTICE ให้ตรงกับไฟล์จริง และระบุข้อจํากัดตามความเป็นจริง

## 1.0.4

- แปลข้อมูลตลาดปลั๊กอิน

## 1.0.3

- แปลชื่อปลั๊กอิน

## 1.0.2

- เก็บตกคําแปล

## 1.0.1

- ฉบับแปลไทยชุดแรก

## 1.0.0

- ปล่อยครั้งแรก
