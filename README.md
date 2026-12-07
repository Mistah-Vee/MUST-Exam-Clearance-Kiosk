# MUST Exam Fee & Self-Clearance Kiosk

**Live Demo:** [https://must-exam-clearance-kiosk.vercel.app/](https://must-exam-clearance-kiosk.vercel.app/)  
**Course:** CIT 3300 — Human-Computer Interaction  
**Lecturer:** Mary Asunta Gaceri  

A user-centered self-service web kiosk prototype designed for **Meru University of Science and Technology (MUST)** students to check semester fee balances and complete exam self-clearance without waiting in long bursar queues.

---

## 🎯 Problem Statement
During exam periods, long queues build up at the bursar office as students try to confirm their fee balances and obtain exam clearance. Existing workflows often assume technical familiarity, expose raw financial figures without plain-language context, and offer weak error recovery when students make input or confirmation mistakes.

---

## ✨ Key Features & HCI Design Decisions

### 1. User Analysis & Plain-Language Guidance
* **Jargon-Free Welcome Screen:** Explains what the kiosk does in everyday language before requesting any student details, avoiding assumptions that all students share technical familiarity.
* **Novice & Experienced Support:** Guides first-time users step by step with progress indicators while allowing quick lookup and keyboard navigation (`Esc`) for confident users.

### 2. Interaction Styles & Design Principles
* **Three Interaction Styles:** Combines **form fill-in** (registration input), **menu/button selection** (step navigation, accessibility controls, quick test chips), and **direct visual feedback** (threshold progress meter and status badges).
* **Error Prevention & Recovery:** Auto-uppercases registration numbers (`CIT/000012/23`), validates format before lookup, asks for explicit confirmation before generating a clearance slip, and provides an **Undo Clearance** recovery option.
* **Shared-Kiosk Privacy:** Includes an automatic **25-second privacy reset** on the confirmation receipt with a **Pause / Resume Auto-Reset** toggle so students have time to note or photograph their reference code.

### 3. Accessibility, Ergonomics & MUST Visual Identity
* **MUST Brand Palette:** Built with MUST forest green (`#0B5D2E`), gold (`#E0A800`), and clean high-contrast surfaces for familiarity and readability.
* **Adaptive Display Controls:** Includes live font scaling (`A-` / `A+` with percentage feedback `90%–125%`) and an explicit **High Contrast: On/Off** mode for varying lighting conditions and visual needs.
* **Touch-Friendly Ergonomics:** Uses generous spacing, `48px+` minimum tap targets, and a mobile-friendly header toolbar.

---

## 🔄 Design Evolution (`v1` → `v2`)

| Area | Initial Prototype (`v1`) | Improved Prototype (`v2`) | HCI Principle Applied |
| :--- | :--- | :--- | :--- |
| **Registration Input** | 4-digit sample IDs; clicking test chips auto-submitted immediately | Standard 6-digit MUST IDs (`CIT/000012/23`); chips fill input so users submit intentionally | Error prevention & user control |
| **Clearance Status** | Static text notes; raw numbers only | Dynamic balance notes (reminding students to clear remaining balance before results) + visual threshold bar | Cognitive load & visibility |
| **Accessibility Bar** | No visual indicator when High Contrast or text zoom was active | Live `100%` scale badge, `High Contrast: On/Off` status dot, and two-row mobile layout | Feedback & universal design |
| **Modal & Receipt Flow** | Help modal closed only via button; fixed countdown timer | Click-outside backdrop dismissal + pauseable 25-second privacy timer | User control & freedom |

---

## 🧪 Sample Test Registration Numbers
Use these built-in test records on the lookup screen:
* `CIT/000012/23` — **Amina Wanjiku** (Balance: `KES 0` — Fully paid, eligible to self-clear)
* `CIT/000029/23` — **Brian Kamau** (Balance: `KES 8,000` — Within `KES 10,000` limit, eligible with reminder to pay before results)
* `CIT/000048/23` — **Faith Njeri** (Balance: `KES 20,000` — Exceeds limit, shows exact amount needed)
* `CIT/000074/23` — **Kevin Ochieng** (Balance: `KES 5,000` — Already cleared, displays saved reference code)

---

## 🛠️ Tech Stack & Local Setup
* **Stack:** Vanilla HTML5, CSS3, and JavaScript (zero external dependencies)
* **Run Locally:**
  ```bash
  git clone git@github.com:Mistah-Vee/MUST-Exam-Clearance-Kiosk.git
  cd MUST-Exam-Clearance-Kiosk
  # Open index.html directly in any browser