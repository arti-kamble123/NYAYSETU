# NYAYSETU – न्यायसेतू
### *“Justice for All, One Platform”*
#### A Premium Indian Legal Technology Platform Connecting Advocates, Clients, and Citizens

---

## 🏛️ Executive Overview

**NYAYSETU (न्यायसेतू)** is an ultra-premium, production-grade Indian Legal Technology application engineered in **Flutter & Dart**, adhering to **Clean Architecture** and feature-first patterns. It bridges the gap between the Indian Judiciary, Legal Practitioners (Advocates), Litigants (Clients), and the General Public (Citizens).

---

## 🇮🇳 Trilingual Localization (First Launch & Dynamic Switching)

NyaySetu is fully localized using official Flutter ARB and intl generators supporting 3 core languages across all labels, statutory texts, disclaimers, forms, and alerts:

1. **मराठी (Marathi)** - Official language of Maharashtra (Bombay High Court & Subordinate Courts)
2. **हिंदी (Hindi)** - Official National language
3. **English** - High Court & Supreme Court standard

### Dynamic Language Persistence
On initial launch, users are greeted with the **NYAYSETU Language Selection Screen** where choosing a language immediately switches the whole UI and stores the preference in `SharedPreferences`. The language can be toggled at any time from **Settings**.

---

## 🎨 Visual Identity & Design System

- **Primary:** Deep Navy (`#0A192F` / `#020C1B`)
- **Secondary:** Royal Blue (`#1B3B6F`)
- **Accent:** Champagne Gold (`#D4AF37`) & Indian Antique Brass (`#C5A059`)
- **Background:** Warm Ivory (`#FAF9F6`) & Crisp Surface White (`#FFFFFF`)
- **Custom Vector Emblem:** Balanced scales of justice, Ashoka-inspired law pillar, fulcrum chakra, and gold trim.
- **Micro-Interactions:** Subtle card elevations, gold borders, shimmer skeleton loaders, and responsive layouts.

---

## 👥 Three Core User Ecosystem Roles

NyaySetu implements a **Role-Based Experience**:

### 1. Advocate (वकील)
- **Practice Management Dashboard:** Total Cases, Active Matters, Upcoming Hearings, Today's Video Consultations, Unpaid Invoices.
- **Comprehensive Case Management:** 16-character CNR Number validation, Court jurisdiction, Parties, Chronological case timeline, Case Notes, Verified Plaint & Pleadings.
- **Practice Analytics:** Active vs Disposed ratio, Monthly consultation inflow trend charts.
- **Guided Legal Notice Generator:** 15-day/30-day statutory demands, PDF export with Advocate letterhead and BCI enrolment number.

### 2. Litigant / Client (पक्षकार / अशिल)
- **My Legal Journey:** Real-time tracking of active cases and upcoming court appearances.
- **Direct Privileged Chat:** Attorney-Client privileged messaging with encrypted attachment sharing.
- **Lawyer Consultation Booking:** Video, Audio, or Chamber appointments with calendar slot selection.

### 3. Citizen (नागरिक)
- **Know Your Rights:** Simplified explanations of Constitutional Articles and Indian statutes.
- **Emergency Legal Helplines:** Quick 1-tap call to NALSA Legal Aid (15100), Women Helpline (1091), and Cybercrime (1930).
- **AI Legal Assistant (न्याय मित्र):** Instant statutory guidance with verified source tags and last verified dates.
- **Legal Glossary:** Comprehensive legal terminology in English, Hindi, and Marathi.

---

## ⚖️ Structured Legal Knowledge Database

NyaySetu never fabricates legal citations. It structures primary official legal data with:
- **Exact Act Name & Act Number**
- **Chapter & Section Number**
- **Official Bare Act Text (India Code)**
- **Simplified Layman Explanation (English, Hindi, Marathi)**
- **Cross-Referenced Sections & Precedents**
- **Enactment Year & Effective Commencement Date**
- **Official Government Source URL & Last Verified Date**

### Major Supported Codes:
- **Constitution of India (1950):** Preamble, Articles 14, 19, 21, 32, 226, Fundamental Rights & Duties.
- **Bharatiya Nyaya Sanhita, 2023 (BNS):** Modern penal framework replacing IPC 1860 (Murder Sec 103, Breach of Trust Sec 316).
- **Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS):** Criminal procedure replacing CrPC 1973 (e-FIR & Zero FIR Sec 173, Anticipatory Bail Sec 482).
- **Bharatiya Sakshya Adhiniyam, 2023 (BSA):** Evidence law modernization (Digital forensics Sec 61).
- **Consumer Protection Act, 2019:** e-Daakhil filing & rights under Sec 35.
- **Negotiable Instruments Act, 1881:** Section 138 Cheque bounce demand notices.
- **Landmark Supreme Court Judgments:** *Lalita Kumari*, *K.S. Puttaswamy (Right to Privacy)*, *Arnesh Kumar*.

---

## 📂 Project Architecture

```
lib/
├── main.dart                                    # Root Application with Riverpod & GoRouter
├── l10n.yaml                                    # Localization config
├── l10n/                                        # Trilingual ARB files & generated classes
│   ├── app_en.arb
│   ├── app_hi.arb
│   ├── app_mr.arb
│   └── app_localizations.dart
├── core/
│   ├── constants/                               # Colors, legal constants & statutory texts
│   ├── localization/                            # Dynamic locale switching provider
│   ├── router/                                  # Declarative GoRouter configuration
│   ├── services/                                # PDF export, eCourts validator & storage
│   ├── theme/                                   # Ultra-premium Light & Dark Navy themes
│   └── widgets/                                 # Custom NyaySetu Emblem, Luxury Cards, Responsive Layout
└── features/
    ├── admin/                                   # Admin ecosystem preview
    ├── ai_assistant/                            # AI Legal Assistant with statutory citations
    ├── auth/                                    # Splash, Language select, Onboarding, OTP login, Role select
    ├── cases/                                   # Case list, Add/Edit case, Details & Chronological timeline
    ├── chat/                                    # Advocate <-> Client encrypted messaging
    ├── consultation/                            # Booking, Video session room, History
    ├── directory/                               # Lawyer directory, filters & profile
    ├── documents/                               # Encrypted Vault, preview & categorization
    ├── ecourts/                                 # Official eCourts 16-digit CNR lookup
    ├── judgments/                               # Landmark Supreme Court Precedent Library
    ├── legal_knowledge/                         # Constitution, BNS, BNSS, Acts & Sections
    ├── legal_notice/                            # Guided notice generator & PDF printer
    ├── news_education/                          # Legal headlines, Literacy courses & Glossary
    ├── payments/                                # Transaction ledger & Membership tiers
    └── profile_settings/                        # User profile, 2FA/Biometrics, Notifications & Disclaimer
```

---

## 🔒 Security Architecture

- **`firestore.rules`:** Granular Role-Based Access Control (RBAC), Least-Privilege access, protected client-attorney case notes, immutable audit logs.
- **`storage.rules`:** Secure isolated vaults per user ID; documents shared exclusively within valid case contexts.
- **`.env.example`:** Zero hardcoded API keys; abstracted services for Razorpay, eCourts CIS, and Firebase.

---

## 🧪 Testing

NyaySetu includes unit and widget tests covering:
- **16-Digit CNR validation**
- **User serialization and role assignment**
- **Case timeline event appending**
- **Trilingual statutory text retrieval**
- **NyaySetu Emblem & LuxuryCard UI widget rendering**
- **RoleSelection interactive state**

Run tests:
```bash
flutter test
```

---

## 🚀 Running the Project

1. **Install Dependencies:**
   ```bash
   flutter pub get
   ```

2. **Generate Localizations:**
   ```bash
   flutter gen-l10n
   ```

3. **Run on Connected Device / Simulator:**
   ```bash
   flutter run
   ```

---

## ⚖️ Statutory Disclaimer

NYAYSETU provides legal technology tools, statutory databases, and lawyer-matching services for informational and workflow purposes only. The platform does not render direct legal advice. Transmission of information does not create an attorney-client relationship until explicitly confirmed through formal vakalatnama or engagement agreement. All AI-assisted drafts and statutory summaries must be verified with an enrolled Advocate before submission to any court or authority.
