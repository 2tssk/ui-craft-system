# Anti-AI UI Playbook & Redesign Spec — `ui-craft-system`

> คู่มือปรับหน้าตา **UI Craft System** ให้หลุดจากสไตล์ "เว็บที่ AI เจน" (Generic Slate-950 + Indigo Pill + Nested Rounded Cards) ไปสู่ระดับ **Designer-Crafted UI** ที่มีเอกลักษณ์ ใช้งานได้จริงทั้ง Web, Enterprise/ITSM และ Game HUD พร้อมชุด Token จริงและ Prompt สำหรับสั่ง Antigravity รีแฟกเตอร์ใน repo ได้ทันที

---

## 1. 10 ลายเซ็น "UI ที่ AI เจน" และกฎตัดทิ้ง (Anti-AI Checklist)

| \# | ลายเซ็น AI (ห้ามใช้) | วิธีแก้แบบดีไซเนอร์ (ใช้แทน) |
| :---: | :--- | :--- |
| 1 | พื้นหลังน้ำเงินอมดำ `#090d16` / `#0f172a` + สีม่วง `#6366f1` | ใช้สีกลางแท้ๆ (Neutral Dark `#0a0a0a`, `#141414` หรือ Warm Paper `#f5f4f0`) คู่สีเน้นที่มีบุคลิก เช่น ส้ม `#ff5500`, แดงสวิส `#e63926`, หรือขาวล้วน |
| 2 | ป้าย Eyebrow Pill มุมมนสีม่วงโปร่งเหนือ H1 | ใช้รหัสหมวดหมู่แบบ Technical Monospace ตัวพิมพ์เล็ก/ใหญ่ พร้อมเส้นขีด เช่น `01 // CROSS-PLATFORM SYSTEM` |
| 3 | จับทุกอย่างใส่การ์ดมุมมน `16px–20px` ซ้อนการ์ด | ใช้ **Hairline Grid (`1px solid`)** และพื้นที่ว่าง (Whitespace) แบ่งสัดส่วน ลด `border-radius` เหลือ `0px–6px` |
| 4 | แสงเรือง (Neon Glow / Radial Gradient Blob) หลัง Hero | ตัดแสงฟุ้งทิ้งทั้งหมด ใช้ Contrast ของพื้นผิวและเส้นขอบคมๆ แทน |
| 5 | Layout สมมาตรเป๊ะ (3 การ์ดเท่ากันทุกแถว) | ใช้ **Asymmetric Grid** เช่น 40/60, 30/70 หรือ Bento Grid ที่ขนาดช่องสื่อถึงความสำคัญของข้อมูล |
| 6 | ฟอนต์ `Inter` ตัวเดียวขนาดไล่เลี่ยกันหมด | สร้าง **Typographic Tension**: หัวข้อใหญ่คม (`clamp(2rem, 4vw, 3.5rem)`, `letter-spacing: -0.03em`) ตัดกับป้ายกำกับ Monospace `11px` ตัวพิมพ์ใหญ่ (`letter-spacing: 0.08em`) |
| 7 | ปุ่ม Primary + Secondary ขนาดเท่ากันวางคู่กันตลอด | แยกน้ำหนักชัดเจน: ปุ่มหลักเป็น Solid คมชัด ส่วน Action รองเป็น Text Link มีลูกศร (`→`) หรือ Ghost Border บางๆ |
| 8 | ใส่ไอคอนตกแต่งหน้าทุกหัวข้อ/ทุกปุ่ม | ใช้ไอคอนเฉพาะจุดที่สื่อความหมายจริง (เช่น Status, Close, Theme) หรือใช้สัญลักษณ์ทางเรขาคณิต/ASCII (`↗`, `//`, `■`, `+`) |
| 9 | ใส่คำโปรยสไตล์การตลาด AI (*"สร้างระบบได้ไวขึ้น 3 เท่า"*) | ใช้ภาษาตรงไปตรงมาแบบวิศวกร/ดีไซเนอร์ บอกสเปกจริงและตัวเลขจริง |
| 10 | Native Checkbox/Select พื้นขาวลอยใน Dark Mode | ใส่ `color-scheme: dark;` บน `html.dark` และกำหนด `accent-color: var(--accent);` ให้ฟอร์มกลืนกับธีม 100% |

---

## 2. 4 ทิศทางดีไซน์พร้อมชุด Design Tokens (เลือกใช้ได้ทันที)

### Direction A: Industrial / Teenage Engineering (แนะนำที่สุดสำหรับสาย Tech + Game)

* **บุคลิก:** เหมือนแผงควบคุมเครื่องเสียง/ฮาร์ดแวร์ระดับโปร ดูจริงจัง มีน้ำหนัก และไม่เหมือนเว็บ SaaS ทั่วไป
* **ฟอนต์:** `'Space Grotesk'`, `'IBM Plex Sans Thai'`, `'JetBrains Mono'`
* **โครงสร้าง:** มุมคม `2px–4px`, เส้นตาราง `1px`, มีเลขรหัสโมดูล `01`, `02`, ปุ่มมีขอบล่างหนา `2px` ให้ความรู้สึกเหมือนปุ่มกดจริง

```css
/* theme-industrial.css */
:root {
  --surface-page: #ecebe7;
  --surface-card: #f5f4f0;
  --surface-subtle: #e2e0da;
  --border-subtle: #cfccc4;
  --border-strong: #141414;
  --fg-primary: #141414;
  --fg-secondary: #3f3f3c;
  --fg-muted: #6e6d68;
  --accent: #ff5500;
  --accent-hover: #e04800;
  --accent-fg: #ffffff;
  --radius-sm: 2px;
  --radius-md: 4px;
  --radius-lg: 4px;
}

html.dark {
  --surface-page: #111111;
  --surface-card: #181818;
  --surface-subtle: #222222;
  --border-subtle: #2c2c2c;
  --border-strong: #444444;
  --fg-primary: #f2f2ee;
  --fg-secondary: #b8b8b2;
  --fg-muted: #7c7c76;
  --accent: #ff5500;
  --accent-hover: #ff6a1f;
  --accent-fg: #0b0b0b;
  color-scheme: dark;
}
```

---

### Direction B: Editorial / Swiss Grid (เท่แบบสตูดิโอออกแบบ & พอร์ตโฟลิโอ)

* **บุคลิก:** สะอาดตา ระดับนิตยสาร/สตูดิโอญี่ปุ่น-สวิส เลิกใช้กล่องการ์ดแล้วใช้เส้นตาราง `1px` เชื่อมกันทั้งหน้า
* **ฟอนต์:** `'Instrument Sans'` / `'IBM Plex Sans Thai'` + `'IBM Plex Mono'`
* **โครงสร้าง:** มุม `0px` (เหลี่ยมคมสนิท), ขยาย Whitespace รอบหัวข้อ, ใช้สีแดงสวิส `#e63926` หรือโคบอลต์ `#0044ff` เฉพาะจุดสำคัญจริงๆ

```css
/* theme-swiss.css */
:root {
  --surface-page: #f7f6f2;
  --surface-card: #f7f6f2;
  --surface-subtle: #eeece6;
  --border-subtle: #d6d3cb;
  --border-strong: #111111;
  --fg-primary: #111111;
  --fg-secondary: #3a3a3a;
  --fg-muted: #71716c;
  --accent: #e63926;
  --accent-hover: #c92d1c;
  --accent-fg: #ffffff;
  --radius-sm: 0px;
  --radius-md: 0px;
  --radius-lg: 0px;
}

html.dark {
  --surface-page: #0a0a0a;
  --surface-card: #0a0a0a;
  --surface-subtle: #151515;
  --border-subtle: #242424;
  --border-strong: #f2f2f2;
  --fg-primary: #f5f5f3;
  --fg-secondary: #b5b5b0;
  --fg-muted: #757570;
  --accent: #ff4530;
  --accent-hover: #ff5c4a;
  --accent-fg: #0a0a0a;
  color-scheme: dark;
}
```

---

### Direction C: Warm Minimal / Linear-Craft (เรียบหรูแบบ Senior Product Engineer)

* **บุคลิก:** ดำอมเทาอุ่น (ไม่อมน้ำเงิน!) เลิกใช้สีม่วงและสีฉูดฉาด ใช้ Monochrome ขาว-เทาเป็นหลัก ปล่อยสีไว้ให้เฉพาะ Status (เขียว/เหลือง/แดง)
* **ฟอนต์:** `'Geist'` / `'IBM Plex Sans Thai'` + `'JetBrains Mono'`
* **โครงสร้าง:** มุม `6px–8px`, เส้นขอบบางเฉียบ `rgba(255,255,255,0.08)`, เงาแทบไม่มี

```css
/* theme-linear-craft.css */
:root {
  --surface-page: #fafafa;
  --surface-card: #ffffff;
  --surface-subtle: #f3f3f3;
  --border-subtle: rgba(0, 0, 0, 0.08);
  --border-strong: rgba(0, 0, 0, 0.18);
  --fg-primary: #111111;
  --fg-secondary: #4a4a4a;
  --fg-muted: #787878;
  --accent: #111111;
  --accent-hover: #2c2c2c;
  --accent-fg: #ffffff;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
}

html.dark {
  --surface-page: #0c0c0d;
  --surface-card: #131315;
  --surface-subtle: #1c1c1f;
  --border-subtle: rgba(255, 255, 255, 0.08);
  --border-strong: rgba(255, 255, 255, 0.18);
  --fg-primary: #f4f4f5;
  --fg-secondary: #a1a1aa;
  --fg-muted: #71717a;
  --accent: #f4f4f5;
  --accent-hover: #d4d4d8;
  --accent-fg: #0c0c0d;
  color-scheme: dark;
}
```

---

### Direction D: Tactical / Retro-Tech (สาย Game HUD & Monitoring)

* **บุคลิก:** คม ดิบ เท่แบบ UI เกม Sci-Fi / Mecha / Command Center ใช้เส้นวัดระยะ กากบาทมุมกรอบ (`+`) และสีเขียว Acid Lime `#b4f000`
* **ฟอนต์:** `'IBM Plex Mono'` + `'IBM Plex Sans Thai'`
* **โครงสร้าง:** มุมตัดเฉียง (`clip-path`) ในกรอบ HUD, เส้นขอบ `1px` ชัดเจน, ตารางข้อมูลแน่นแบบ Telemetry

```css
/* theme-tactical.css */
html.dark, :root {
  --surface-page: #08090a;
  --surface-card: #0e1012;
  --surface-subtle: #16191d;
  --border-subtle: #242930;
  --border-strong: #3d4652;
  --fg-primary: #e4e6e3;
  --fg-secondary: #9ba3ad;
  --fg-muted: #656e7a;
  --accent: #b4f000;
  --accent-hover: #c9ff24;
  --accent-fg: #08090a;
  --radius-sm: 0px;
  --radius-md: 2px;
  --radius-lg: 2px;
  color-scheme: dark;
}
```

---

## 3. กฎรีดีไซน์รายจุดสำหรับ `ui-craft-system`

### 3.1 Top Navigation Bar

* **เดิม:** ปุ่มแท็บเรียงเป็นเม็ดๆ + dropdown 2 อัน + ปุ่มไอคอนหลายอัน
* **ใหม่:**
  * ใช้แถบสูง `52px` ขอบล่าง `1px solid var(--border-subtle)` ไม่มีเงา
  * แท็บใช้สไตล์ **Underline Active Indicator** (เส้นขีดล่าง `2px solid var(--accent)`) แทนปุ่มพื้นทึบ
  * แยกหมวดด้วยรหัสตัวเลข เช่น `01 Web`, `02 System`, `03 Game`, `04 Tokens`

### 3.2 Hero Section (ตัดทรง AI ทิ้ง)

* **ลบ:** ป้าย Pill สีม่วงด้านบน + กล่องการ์ดมุมมนที่ครอบทั้ง Hero
* **เปลี่ยนเป็น:** Asymmetric 2-Column Split (ซ้าย 65% เป็นหัวข้อใหญ่ + รายละเอียดสั้น + ปุ่ม / ขวา 35% เป็นกล่อง Spec Metadata แบบตาราง 2 คอลัมน์แสดง `VERSION`, `TARGETS`, `THEMES`, `CONTRAST`) คั่นด้วยเส้น `1px` ด้านล่างแทนการใส่กล่อง

### 3.3 Enterprise & ITSM Tab

* เพิ่ม `color-scheme: dark;` และ `accent-color: var(--accent);` แก้ Checkbox สีขาว
* KPI 4 ช่องใช้ **Hairline Grid** (ตารางเส้นขอบ `1px` ติดกัน 4 ช่อง ไม่มี gap ใหญ่ๆ และไม่ใช้มุมมน 16px)
* ตัวเลข KPI ใช้ `font-family: var(--font-mono); font-variant-numeric: tabular-nums;`

### 3.4 Game HUD Tab

* ใส่ **Corner Ticks / Crosshair (`+`)** ที่มุมทั้ง 4 ของกรอบจำลองหน้าจอเกมเพื่อให้ได้ฟีล Viewport ของเกมจริง
* แถบ HP/MP ใช้ทรงเหลี่ยมคม (`border-radius: 2px`) พร้อมเส้นแบ่งสเกลทุก 25% (Segmented Ticks)

### 3.5 CSS Utility สำหรับ Hairline Grid & Tactical Corners

```css
/* แทนที่การ์ดซ้อนการ์ดด้วย Hairline Grid */
.hairline-grid {
  display: grid;
  background-color: var(--border-subtle);
  gap: 1px;
  border: 1px solid var(--border-subtle);
}
.hairline-grid > * {
  background-color: var(--surface-card);
  padding: 20px;
}

/* มุมกรอบแบบ Tactical สำหรับ Game HUD */
.tactical-frame {
  position: relative;
  border: 1px solid var(--border-subtle);
  background: var(--surface-card);
}
.tactical-frame::before,
.tactical-frame::after {
  content: '+';
  position: absolute;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1;
  color: var(--fg-muted);
  pointer-events: none;
}
.tactical-frame::before { top: -6px; left: -4px; }
.tactical-frame::after  { bottom: -6px; right: -4px; }
```

---

## 4. ชุด Prompt พร้อมก๊อปให้ Antigravity รีดีไซน์ Repo

> **วิธีใช้:** เลือก Direction ที่ชอบ (A, B, C หรือ D) แล้วก๊อป Prompt ด้านล่างไปวางใน Antigravity ได้เลยครับ

### Prompt รีดีไซน์ (Default: Direction A — Industrial / Teenage Engineering)

```text
ช่วยรีดีไซน์หน้าตาของโปรเจกต์ ui-craft-system ให้หลุดจากสไตล์เว็บที่ AI เจน (เลิกใช้พื้นหลัง Slate-950 สีน้ำเงินเข้ม, สีม่วง Indigo, ป้าย Pill มุมมน และการจับทุกอย่างยัดใส่การ์ดมุมมน 16px) โดยเปลี่ยนเป็นสไตล์ Industrial / Hardware Craft:

1. อัปเดต Design Tokens ใน tokens/master.tokens.json แล้วรัน npm run build:tokens:
   - พื้นหลัง Dark Mode เป็นดำคาร์บอนกลาง (#111111 / #181818 / #222222) ไม่อมน้ำเงิน
   - พื้นหลัง Light Mode เป็นเทาอุ่นแบบกระดาษ/อลูมิเนียมด้าน (#ecebe7 / #f5f4f0)
   - สี Accent หลักเปลี่ยนเป็นส้มวิศวกรรม (#ff5500) และปรับธีมรองเป็น Swiss Red (#e63926), Acid Lime (#b4f000), Monochrome (#f2f2ee)
   - ลด border-radius ทั้งระบบเหลือ 2px–4px และใส่ color-scheme: dark; บน html.dark + accent-color: var(--accent); ให้ checkbox/input ทั้งหมด

2. ปรับฟอนต์ใน showcase/index.html และ packages/core-css/tokens.css:
   - โหลดคู่ฟอนต์ Space Grotesk + IBM Plex Sans Thai + JetBrains Mono
   - ใช้ JetBrains Mono กับตัวเลข KPI, รหัสแท็บ (01, 02, 03, 04), ป้าย Metadata และค่า HP/MP (พร้อม tabular-nums)

3. ปรับโครงสร้าง showcase/index.html และ showcase/styles.css:
   - Header เปลี่ยนแท็บเป็น Underline Indicator (ขีดล่าง 2px สี var(--accent)) แทนปุ่มพื้นทึบ
   - Hero ตัดป้าย Pill มุมมนและกล่องการ์ดครอบทิ้ง เปลี่ยนเป็น Asymmetric 2-Column (ซ้ายหัวข้อใหญ่ + ปุ่มคมๆ / ขวาตาราง Spec Metadata 2 คอลัมน์) คั่นด้วยเส้น 1px
   - KPI 4 ช่องในแท็บ Enterprise & ITSM เปลี่ยนเป็น Hairline Grid (ขอบ 1px ติดกัน)
   - กรอบ Game HUD เพิ่มมุมกรอบแบบ Tactical (+) และแถบ HP/MP เหลี่ยมคมพร้อมเส้นสเกล

4. ตรวจสอบผ่าน npm run build:tokens และเปิดเช็กทุกแท็บทั้ง Dark/Light Mode ให้แน่ใจว่าไม่มี contrast พัง จากนั้น commit และ push ขึ้น main
```

*(ถ้าอยากเปลี่ยนเป็นสไตล์อื่น แค่เปลี่ยนย่อหน้าแรกและค่าสีในข้อ 1 จาก Direction B / C / D ด้านบนได้เลยครับ)*