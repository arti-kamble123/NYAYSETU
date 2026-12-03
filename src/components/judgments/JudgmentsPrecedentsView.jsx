import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  Search,
  X,
  Gavel,
  ChevronRight,
  Copy,
  Check,
  BookOpen,
  Share2,
  Scale,
  Sparkles,
  FileText,
} from 'lucide-react';
import '../../styles/JudgmentsPrecedents.css';
import { useLanguage } from '../../localization/LanguageContext';
import { getPanelText } from '../../localization/panelTranslations';

export const LANDMARK_JUDGMENTS = [
  {
    id: 'lalita-kumari',
    citation: '(2014) 2 SCC 1',
    date: '12 Nov 2013',
    title: 'Lalita Kumari v. Govt. of U.P. & Ors.',
    bench: 'Supreme Court of India (Constitution Bench)',
    coram: 'P. Sathasivam CJI, B.S. Chauhan, Ranjana P. Desai, Ranjan Gogoi, S.A. Bobde JJ.',
    category: 'criminal',
    summary:
      'Landmark Constitution Bench judgment mandating that registration of an FIR is compulsory under Section 154 CrPC (now Section 173 BNSS 2023) if information discloses commission of a cognizable offence.',
    sectionsShort: 'Sections: BNSS 2023 Sec 173, CrPC 1973 Sec 15...',
    sectionsAll: [
      'BNSS 2023 Sec 173',
      'CrPC 1973 Sec 154',
      'Police Act 1861 Sec 44',
      'Constitution Art 21',
    ],
    ratio:
      'Registration of FIR is mandatory under Section 154 of the Code (now Sec 173 BNSS 2023) if the information discloses commission of a cognizable offence and no preliminary inquiry is permissible. Preliminary inquiry may be conducted only to ascertain cognizable offence in matrimonial, commercial, medical negligence, corruption cases, or where there is abnormal delay.',
  },
  {
    id: 'ks-puttaswamy',
    citation: '(2017) 10 SCC 1',
    date: '24 Aug 2017',
    title: 'Justice K.S. Puttaswamy (Retd.) v. Union of India',
    bench: 'Supreme Court of India (9-Judge Constitution Bench)',
    coram: 'J.S. Khehar CJI, J. Chelameswar, S.A. Bobde, R.K. Agrawal, R.F. Nariman, A.M. Sapre, D.Y. Chandrachud, S.K. Kaul, S. Abdul Nazeer JJ.',
    category: 'constitution',
    summary:
      'Unanimous 9-Judge Bench ruling holding that Right to Privacy is a Fundamental Right guaranteed under Article 21 and Part III of the Constitution of India.',
    sectionsShort: 'Sections: Constitution Article 21, Constitution Art...',
    sectionsAll: [
      'Constitution Article 21',
      'Constitution Article 14',
      'Constitution Article 19',
      'Digital Personal Data Protection Act',
    ],
    ratio:
      'The right to privacy is protected as an intrinsic part of the right to life and personal liberty under Article 21 and as a part of the freedoms guaranteed by Part III of the Constitution. Any invasion of privacy must pass the threefold test: legality, legitimate state aim, and proportionality.',
  },
  {
    id: 'arnesh-kumar',
    citation: '(2014) 8 SCC 273',
    date: '02 Jul 2014',
    title: 'Arnesh Kumar v. State of Bihar',
    bench: 'Supreme Court of India',
    coram: 'Chandramauli Kr. Prasad, Pinaki Chandra Ghose JJ.',
    category: 'arrest',
    summary:
      'Guidelines to prevent mechanical and unnecessary arrests in offences punishable with imprisonment up to 7 years, mandating compliance with Section 41 CrPC (now Sec 35 BNSS 2023).',
    sectionsShort: 'Sections: BNSS 2023 Sec 35, BNS 2023 Sec 85 & ...',
    sectionsAll: [
      'BNSS 2023 Sec 35',
      'BNS 2023 Sec 85 & 86',
      'CrPC 1973 Sec 41 & 41A',
      'IPC Sec 498A',
    ],
    ratio:
      'No arrest should be made merely because the offence is non-bailable and cognizable. Police officers must not arrest the accused routinely or casually, and Magistrate shall not authorize detention mechanically without recording satisfaction under Section 41/41A of the Code (now Sec 35 BNSS 2023).',
  },
  {
    id: 'satender-antil',
    citation: '(2022) 10 SCC 51',
    date: '11 Jul 2022',
    title: 'Satender Kumar Antil v. CBI & Anr.',
    bench: 'Supreme Court of India',
    coram: 'Sanjay Kishan Kaul, M.M. Sundresh JJ.',
    category: 'arrest',
    summary:
      'Comprehensive guidelines categorizing offences into four categories (A, B, C, D) for streamlining bail procedures and reiterating that bail is the rule and jail is the exception.',
    sectionsShort: 'Sections: BNSS 2023 Sec 479, 480, 482, CrPC Sec 436...',
    sectionsAll: [
      'BNSS 2023 Sec 479 & 480',
      'CrPC 1973 Sec 436, 437, 439',
      'Constitution Article 21',
    ],
    ratio:
      'Incarceration of undertrial prisoners violates personal liberty. Courts and investigating agencies must scrupulously comply with notice of appearance, and default bail or regular bail for non-heinous offences should normally be granted without unnecessary detention.',
  },
  {
    id: 'dashrath-rathod',
    citation: '(2014) 9 SCC 129',
    date: '01 Aug 2014',
    title: 'Dashrath Rupsingh Rathod v. State of Maharashtra',
    bench: 'Supreme Court of India (3-Judge Bench)',
    coram: 'T.S. Thakur, Vikramajit Sen, C. Nagappan JJ.',
    category: 'commercial',
    summary:
      'Territorial jurisdiction in cheque bounce complaints under Section 138 Negotiable Instruments Act, establishing filing where the drawee bank is located.',
    sectionsShort: 'Sections: NI Act 1881 Sec 138, 142(2), CrPC Sec 177...',
    sectionsAll: [
      'NI Act 1881 Sec 138',
      'NI Act Sec 142(2)',
      'CrPC 1973 Sec 177',
      'Order 37 CPC',
    ],
    ratio:
      'A complaint under Section 138 of the Negotiable Instruments Act can only be initiated before the court within whose territorial jurisdiction the drawee bank branch is situated (later codified by the Negotiable Instruments Amendment Act 2015 into Section 142(2)).',
  },
  {
    id: 'navtej-johar',
    citation: '(2018) 10 SCC 1',
    date: '06 Sep 2018',
    title: 'Navtej Singh Johar v. Union of India',
    bench: 'Supreme Court of India (Constitution Bench)',
    coram: 'Dipak Misra CJI, R.F. Nariman, A.M. Khanwilkar, D.Y. Chandrachud, Indu Malhotra JJ.',
    category: 'constitution',
    summary:
      'Unanimously decriminalized consensual adult relationships, striking down unconstitutional portions of Section 377 IPC as violative of Articles 14, 15, 19, and 21.',
    sectionsShort: 'Sections: Constitution Article 14, 15, 19, 21, BNS...',
    sectionsAll: [
      'Constitution Article 14',
      'Constitution Article 15',
      'Constitution Article 19',
      'Constitution Article 21',
      'BNS 2023 Sec 63',
    ],
    ratio:
      'Constitutional morality prevails over societal biases. Consensual sexual acts of adults in private do not cause any harm to the society and criminalizing such acts impairs personal autonomy, human dignity, and equality.',
  },
  {
    id: 'kesavananda-bharati',
    citation: '(1973) 4 SCC 225',
    date: '24 Apr 1973',
    title: 'Kesavananda Bharati v. State of Kerala',
    bench: 'Supreme Court of India (13-Judge Constitution Bench)',
    coram: 'S.M. Sikri CJI and 12 companion Judges',
    category: 'constitution',
    summary:
      'Historic 13-Judge Bench establishing the Basic Structure Doctrine: Parliament cannot alter or destroy the core framework and identity of the Indian Constitution.',
    sectionsShort: 'Sections: Constitution Article 368, Article 13, Art...',
    sectionsAll: [
      'Constitution Article 368',
      'Constitution Article 13',
      'Constitution Article 19',
      'Constitution Article 31C',
    ],
    ratio:
      'While Parliament has extensive power under Article 368 to amend any part of the Constitution including fundamental rights, it does not have the power to alter the basic structure, essential features, or foundational pillars of the Constitution.',
  },
  {
    id: 'dk-basu',
    citation: '(1997) 1 SCC 416',
    date: '18 Dec 1996',
    title: 'D.K. Basu v. State of West Bengal',
    bench: 'Supreme Court of India',
    coram: 'Kuldip Singh, A.S. Anand JJ.',
    category: 'arrest',
    summary:
      'Enforced 11 mandatory guidelines and constitutional safeguards against custodial torture, illegal detention, and police abuse during arrest.',
    sectionsShort: 'Sections: BNSS 2023 Sec 36, 37, 40, CrPC Sec 41B...',
    sectionsAll: [
      'BNSS 2023 Sec 36, 37, 40',
      'CrPC 1973 Sec 41B, 41D, 50A',
      'Constitution Article 21 & 22',
    ],
    ratio:
      'Custodial violence, torture, and deaths in police lock-ups strike at the root of the rule of law. Failure to comply with arrest memo, medical examination, and informing kin amounts to contempt of court and disciplinary proceedings.',
  },
  {
    id: 'shreya-singhal',
    citation: '(2015) 5 SCC 1',
    date: '24 Mar 2015',
    title: 'Shreya Singhal v. Union of India',
    bench: 'Supreme Court of India',
    coram: 'J. Chelameswar, Rohinton Fali Nariman JJ.',
    category: 'constitution',
    summary:
      'Struck down Section 66A of the Information Technology Act 2000 in its entirety for violating freedom of speech and expression guaranteed under Article 19(1)(a).',
    sectionsShort: 'Sections: Constitution Article 19(1)(a), IT Act 200...',
    sectionsAll: [
      'Constitution Article 19(1)(a)',
      'Constitution Article 19(2)',
      'Information Technology Act Sec 66A',
      'Information Technology Act Sec 79',
    ],
    ratio:
      'Section 66A is constitutionally invalid because it takes away the innocent speech and has no proximate nexus with public order under Article 19(2). Speech on the internet cannot be criminalized merely because it causes annoyance or inconvenience.',
  },
];

export default function JudgmentsPrecedentsView({ onBackToDashboard, showToast }) {
  const { currentLocale } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedJudgment, setSelectedJudgment] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Category filter options
  const categoryFilters = [
    { id: 'all', label: getPanelText('allPrecedents', currentLocale, 'All Precedents') },
    { id: 'constitution', label: getPanelText('constitutionalLaw', currentLocale, 'Constitutional Law') },
    { id: 'criminal', label: getPanelText('criminalLaw', currentLocale, 'Criminal Law (BNSS)') },
    { id: 'arrest', label: getPanelText('arrestAndBail', currentLocale, 'Arrest & Bail') },
    { id: 'commercial', label: getPanelText('chequeBounce', currentLocale, 'Cheque Bounce & Commercial') },
  ];

  // Filtered Judgments List
  const filteredJudgments = useMemo(() => {
    let result = LANDMARK_JUDGMENTS;

    if (selectedCategory !== 'all') {
      result = result.filter((item) => item.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.citation.toLowerCase().includes(q) ||
          item.bench.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.sectionsShort.toLowerCase().includes(q) ||
          item.sectionsAll.some((s) => s.toLowerCase().includes(q))
      );
    }

    return result;
  }, [searchQuery, selectedCategory]);

  const handleCopyCitation = (item, e) => {
    if (e) e.stopPropagation();
    const textToCopy = `${item.title}, ${item.citation}`;
    navigator.clipboard?.writeText(textToCopy);
    setCopiedId(item.id);
    if (showToast) {
      showToast(`📋 Copied: ${textToCopy}`);
    }
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="judgments-view-root">
      {/* ========================================================= */}
      {/* 1. TOP HEADER (Exact Match to Screenshot 2)              */}
      {/* ========================================================= */}
      <header className="judgments-top-header">
        <div className="judgments-header-left">
          <button
            type="button"
            className="judgments-back-btn"
            onClick={onBackToDashboard}
            aria-label="Back"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="judgments-page-title">
            {getPanelText('judgmentsTitle', currentLocale, 'Judgments & Precedents')}
          </h1>
        </div>

        <div className="judgments-header-right">
          <div className="judgments-sc-badge">
            <span className="judgments-sc-dot" />
            <span>Supreme Court e-SCR</span>
          </div>

          <button
            type="button"
            className="judgments-desktop-back-btn"
            onClick={onBackToDashboard}
          >
            <span>{getPanelText('backToDashboard', currentLocale, 'Back to Dashboard')}</span>
          </button>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 2. MAIN BODY CONTAINER                                   */}
      {/* ========================================================= */}
      <main className="judgments-body-container">
        {/* Search Bar (Matches Screenshot 2 Placeholder) */}
        <div className="judgments-search-container">
          <div className="judgments-search-box">
            <Search size={19} className="judgments-search-icon" />
            <input
              type="text"
              className="judgments-search-input"
              placeholder="Search by Case Name, Citation (e.g. S..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="judgments-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="judgments-filter-chips">
          {categoryFilters.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`judgments-chip ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* ========================================================= */}
        {/* 3. PRECEDENT JUDGMENT CARDS LIST                         */}
        {/* ========================================================= */}
        {filteredJudgments.length === 0 ? (
          <div className="judgments-empty-state">
            <Scale size={42} color="#94A3B8" />
            <h3 className="judgments-empty-title">
              {getPanelText('noMattersFound', currentLocale, 'No Precedents Found')}
            </h3>
            <p className="judgments-empty-desc">
              {getPanelText(
                'noMattersDesc',
                currentLocale,
                'No landmark judgments matched your search query. Try searching by case title, citation (e.g. 2014 2 SCC 1), or legal section.'
              )}
            </p>
            <button
              type="button"
              className="judgments-chip active"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              {getPanelText('resetFilters', currentLocale, 'Reset Search Filters')}
            </button>
          </div>
        ) : (
          <div className="judgments-list">
            {filteredJudgments.map((item) => (
              <article
                key={item.id}
                className="judgment-card"
                onClick={() => setSelectedJudgment(item)}
              >
                {/* Top Row: Citation Badge + Date */}
                <div className="judgment-card-top">
                  <span className="judgment-citation-badge">
                    {item.citation}
                  </span>
                  <span className="judgment-date">
                    {item.date}
                  </span>
                </div>

                {/* Case Title */}
                <h2 className="judgment-title">
                  {item.title}
                </h2>

                {/* Court / Bench */}
                <div className="judgment-bench">
                  {item.bench}
                </div>

                {/* Summary (2-3 lines with ellipsis) */}
                <p className="judgment-summary">
                  {item.summary}
                </p>

                {/* Footer Row: Gavel Icon + Sections + Chevron Right */}
                <div className="judgment-card-footer">
                  <div className="judgment-sections-wrap">
                    <Gavel size={15} className="judgment-gavel-icon" />
                    <span className="judgment-sections-text">
                      {item.sectionsShort}
                    </span>
                  </div>
                  <ChevronRight size={17} className="judgment-chevron" />
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* 4. DETAILED JUDGMENT READER MODAL                        */}
      {/* ========================================================= */}
      {selectedJudgment && (
        <div
          className="judgment-modal-overlay"
          onClick={() => setSelectedJudgment(null)}
        >
          <div
            className="judgment-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="judgment-modal-header">
              <div>
                <span className="judgment-modal-badge">
                  {selectedJudgment.citation}
                </span>
                <h2 className="judgment-modal-title">
                  {selectedJudgment.title}
                </h2>
                <p className="judgment-modal-bench">
                  {selectedJudgment.bench}
                </p>
              </div>
              <button
                type="button"
                className="judgment-modal-close-btn"
                onClick={() => setSelectedJudgment(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="judgment-modal-body">
              {/* Meta row */}
              <div className="judgment-info-row">
                <div className="judgment-info-item">
                  <span className="judgment-info-label">Date of Judgment</span>
                  <span className="judgment-info-val">{selectedJudgment.date}</span>
                </div>
                <div className="judgment-info-item">
                  <span className="judgment-info-label">Official Reporter</span>
                  <span className="judgment-info-val">Supreme Court Cases (SCC) / e-SCR</span>
                </div>
              </div>

              {/* Ratio Decidendi */}
              <div className="judgment-ratio-box">
                <h4 className="judgment-ratio-title">
                  <Sparkles size={16} />
                  {getPanelText('ratioDecidendi', currentLocale, 'Ratio Decidendi (Key Legal Principle)')}
                </h4>
                <p className="judgment-ratio-text">
                  "{selectedJudgment.ratio}"
                </p>
              </div>

              {/* Statutory Provisions */}
              <div className="judgment-sections-box">
                <h4 className="judgment-section-title">Applicable Statutory Sections</h4>
                <div className="judgment-section-pills">
                  {selectedJudgment.sectionsAll.map((sec, idx) => (
                    <span key={idx} className="judgment-section-pill">
                      {sec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bench Composition (Coram) */}
              <div className="judgment-coram-box">
                <div className="judgment-coram-label">Bench Coram / Hon'ble Judges</div>
                <p className="judgment-coram-text">
                  {selectedJudgment.coram}
                </p>
              </div>

              {/* Practice Note / Usage in Litigation */}
              <div className="judgment-coram-box" style={{ background: '#F0FDF4', borderColor: '#BBF7D0' }}>
                <div className="judgment-coram-label" style={{ color: '#166534' }}>Advocate Practice Note</div>
                <p className="judgment-coram-text" style={{ color: '#14532D' }}>
                  This precedent is binding under Article 141 of the Constitution of India. It should be cited in bail petitions, quashing applications under BNSS 528 / CrPC 482, or written submissions.
                </p>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="judgment-modal-actions">
              <button
                type="button"
                className="judgment-btn-secondary"
                onClick={() => setSelectedJudgment(null)}
              >
                {getPanelText('close', currentLocale, 'Close')}
              </button>

              <button
                type="button"
                className="judgment-btn-primary"
                onClick={(e) => handleCopyCitation(selectedJudgment, e)}
              >
                {copiedId === selectedJudgment.id ? (
                  <>
                    <Check size={16} />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    <span>{getPanelText('copyCitation', currentLocale, 'Copy Citation')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
