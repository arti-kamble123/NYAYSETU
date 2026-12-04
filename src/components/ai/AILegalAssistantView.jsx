import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../localization/LanguageContext';
import { getPanelText } from '../../localization/panelTranslations';
import {
  ArrowLeft,
  ChevronLeft,
  Info,
  Scale,
  ShieldCheck,
  ExternalLink,
  FileText,
  Mic,
  Send,
  X,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import '../../styles/AILegalAssistant.css';

// 5 Prompt Suggestions extracted directly from user's Screenshots 2, 3, 4, 5, 6
const SCROLLING_PROMPTS_BY_LOCALE = {
  mr: [
    'बीएनएसएस (BNSS) अंतर्गत ई-एफआयआर आणि झिरो एफआयआर म्हणजे काय?',
    'पोलीस अटकेच्या वेळी माझे हक्क काय आहेत?',
    'धनादेश अनादर (Cheque Bounce) बाबत कायदेशीर नोटीस कशी पाठवावी?',
    'ई-दाखल (e-Daakhil) वर ग्राहक तक्रार कशी नोंदवावी?',
    'बीएनएस (BNS 2023) आणि जुन्या आयपीसी (IPC) मधील मुख्य फरक काय आहेत?',
  ],
  hi: [
    'बीएनएसएस (BNSS) के तहत ई-एफआईआर और जीरो एफआईआर क्या है?',
    'पुलिस गिरफ्तारी के समय मेरे क्या अधिकार हैं?',
    'चेक बाउंस के लिए कानूनी नोटिस कैसे भेजें?',
    'ई-दाखिल (e-Daakhil) पर उपभोक्ता शिकायत कैसे दर्ज करें?',
    'बीएनएस (BNS 2023) और पुराने आईपीसी (IPC) में क्या मुख्य अंतर हैं?',
  ],
  en: [
    'What is an e-FIR and Zero FIR under BNSS?',
    'What are my rights upon police arrest?',
    'How to send a legal notice for cheque bounce?',
    'How do I file a consumer complaint on e-Daakhil?',
    'Difference between BNS and old IPC?',
  ],
};

// Rich statutory knowledge base answering each prompt and custom Indian legal queries
const STATUTORY_KNOWLEDGE = {
  'What is an e-FIR and Zero FIR under BNSS?': {
    text: `Under the newly codified criminal procedure **Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)**:

• **Zero FIR [Section 173(2) BNSS]:** A Zero FIR can be registered by any police station irrespective of whether the alleged offence occurred within its territorial jurisdiction. The police station must record the information, register the Zero FIR without assigning a regular station number, and transfer it immediately to the competent jurisdiction police station.

• **e-FIR [Section 173(1) BNSS]:** Information regarding the commission of any cognizable offence can now be sent through electronic communication. To convert the electronic communication into a formal FIR, it must be signed by the informant/complainant within three (3) days of transmission.`,
    act: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)',
    section: 'Section 173(1) & 173(2) (Information in cognizable cases)',
    source: 'Ministry of Home Affairs Gazette Notification / India Code (2024)',
    linkUrl: 'https://www.indiacode.nic.in',
  },

  'What are my rights upon police arrest?': {
    text: `Every citizen arrested or detained in India is guaranteed fundamental procedural safeguards under the **Constitution of India** and **BNSS 2023**:

1. **Right to Know Grounds of Arrest [Sec 47 BNSS & Art 22(1)]:** The arresting officer must forthwith communicate full particulars of the offence and whether the offence is bailable.
2. **Right to Nominate a Relative/Friend [Sec 48 BNSS]:** Police must inform the nominated person immediately upon detention.
3. **Right to Legal Counsel [Art 22(1) & Sec 38 BNSS]:** The arrested person has the right to consult and be represented by an advocate of choice throughout interrogation.
4. **Mandatory Medical Examination [Sec 53 BNSS]:** Medical examination by a certified government medical officer is compulsory immediately after arrest.
5. **24-Hour Magistrate Production [Art 22(2) & Sec 58 BNSS]:** Arrested individuals must be produced before the nearest Judicial Magistrate within 24 hours of arrest, excluding travel time.`,
    act: 'Constitution of India (Art 22) & BNSS 2023',
    section: 'Article 22 & Sections 47, 48, 53, 58 BNSS 2023',
    source: 'Supreme Court of India (D.K. Basu Guidelines & e-SCR)',
    linkUrl: 'https://main.sci.gov.in',
  },

  'How to send a legal notice for cheque bounce?': {
    text: `To initiate proceedings under **Section 138 of the Negotiable Instruments Act, 1881 (NI Act)**:

1. **Cheque Dishonour Memo:** Obtain the official return memo from your bank citing reasons like 'Funds Insufficient' or 'Account Closed'.
2. **30-Day Mandatory Window:** Send a formal written Statutory Demand Notice through an Advocate by Registered Post / Speed Post / Email within **30 days** of receiving the bank memo.
3. **15-Day Cure Period:** The notice must grant the drawer **15 clear days** from receipt to clear the outstanding cheque amount.
4. **Cause of Action & Complaint [Sec 142 NI Act]:** If the payment is not made within the 15-day window, a criminal complaint must be filed before the Special Judicial Magistrate First Class (JMFC) or Metropolitan Magistrate within **30 days** thereafter.`,
    act: 'Negotiable Instruments Act, 1881',
    section: 'Sections 138 & 142 (Dishonour of Cheque & Cognizance)',
    source: 'Judicial Committee on Commercial & Banking Disputes (e-Courts)',
    linkUrl: 'https://districts.ecourts.gov.in',
  },

  'How do I file a consumer complaint on e-Daakhil?': {
    text: `Under the **Consumer Protection Act, 2019**, consumers can file electronic grievances seamlessly on the **e-Daakhil Portal (edaakhil.nic.in)**:

1. **Pecuniary Jurisdiction:**
   • **District Commission:** Claims up to ₹50 Lakhs.
   • **State Commission:** Claims between ₹50 Lakhs and ₹2 Crores.
   • **National Commission (NCDRC):** Claims exceeding ₹2 Crores.
2. **Documents Required:** Invoices/receipts, warranty card, copies of written notice served to the seller/provider, and grievance timeline.
3. **Online Process:** Register Aadhaar/Mobile on e-Daakhil, upload digital PDF affidavits, pay statutory court fee via Bharatkosh, and monitor scrutiny online without physical presence.`,
    act: 'Consumer Protection Act, 2019',
    section: 'Sections 35, 47 & 58 (E-Filing of Consumer Complaints)',
    source: 'National Consumer Disputes Redressal Commission (e-Daakhil)',
    linkUrl: 'https://edaakhil.nic.in',
  },

  'Difference between BNS and old IPC?': {
    text: `Key statutory structural transitions between the **Indian Penal Code (IPC, 1860)** and **Bharatiya Nyaya Sanhita (BNS, 2023)**:

• **Section Count:** BNS has 358 sections compared to 511 sections in IPC.
• **Community Service [Section 4]:** Introduced for the first time as a formal penal sentence for petty theft, defamation, and public misconduct.
• **Murder:** Murder is now codified under **Section 103 BNS** (formerly Section 302 IPC).
• **Cheating & Fraud:** Cheating is now under **Section 318 BNS** (formerly Section 420 IPC).
• **Sedition Repealed:** Sedition (Sec 124A IPC) has been completely repealed and replaced by **Section 152 BNS** (Acts endangering sovereignty, unity, and integrity of India).
• **Organized Crime & Terrorist Acts:** Explicitly defined and penalized under **Sections 111 & 113 BNS**.`,
    act: 'Bharatiya Nyaya Sanhita, 2023 (Act No. 45 of 2023)',
    section: 'Sections 4, 103, 111, 152 & 318 BNS',
    source: 'Gazette of India, Ministry of Law and Justice (2024)',
    linkUrl: 'https://www.indiacode.nic.in',
  },
};

export default function AILegalAssistantView({ onBackToDashboard }) {
  const { currentLocale } = useLanguage();
  const activePrompts = SCROLLING_PROMPTS_BY_LOCALE[currentLocale] || SCROLLING_PROMPTS_BY_LOCALE.en;

  // Messages state: initialized with exact welcome card from Screenshot 2
  const [messages, setMessages] = useState([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      time: '05:03 PM',
      paragraphs: [
        currentLocale === 'mr'
          ? 'नमस्ते! मी न्यायसेतू एआय (NyaySetu AI), आपला प्रमाणित भारतीय विधी माहिती सहाय्यक.'
          : currentLocale === 'hi'
          ? 'नमस्ते! मैं न्यायसेतु एआई (NyaySetu AI), आपका सत्यापित भारतीय विधिक सूचना सहायक।'
          : 'Namaste! I am NyaySetu AI, your verified Indian legal information assistant.',
        currentLocale === 'mr'
          ? 'मी भारताचे संविधान, केंद्रीय कायदे (BNS 2023, BNSS 2023, BSA 2023), राज्य कायदे व सर्वोच्च न्यायालयाचे अधिकृत निकाल यांवरून सत्यापित उत्तरे शोधून देतो.'
          : currentLocale === 'hi'
          ? 'मैं भारत के संविधान, केंद्रीय अधिनियमों (BNS 2023, BNSS 2023, BSA 2023), राज्य कानूनों और ऐतिहासिक फैसलों से सत्यापित उत्तर प्रदान करता हूँ।'
          : 'I retrieve verified statutory answers directly from the authoritative repository of the Constitution of India, Central Acts (BNS 2023, BNSS 2023, BSA 2023), State Acts, and landmark e-SCR rulings.',
        currentLocale === 'mr'
          ? '⚠️ वैधानिक अस्वीकरण: प्रदान केलेली माहिती सामान्य कायदेशीर ज्ञानासाठी असून हा औपचारिक वकिली सल्ला नाही.'
          : currentLocale === 'hi'
          ? '⚠️ वैधानिक अस्वीकरण: प्रदान की गई जानकारी सामान्य विधिक ज्ञान के लिए है और औपचारिक कानूनी सलाह नहीं है।'
          : '⚠️ Statutory Disclaimer: Information provided is for general legal knowledge under official Indian statutes and does not constitute formal legal counsel. It is not a substitute for advice from a qualified advocate.',
      ],
      source: {
        act: 'Constitution & Central Statutes',
        section: 'Official Statutory Knowledge Base',
        sourceMeta: 'India Code Statutory Database & Legislative Department (Verified 01/11/2026)',
      },
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeSourceModal, setActiveSourceModal] = useState(null);
  const chatBottomRef = useRef(null);
  const scrollerRef = useRef(null);

  // Auto scroll to bottom of chat when new message arrives
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Enable horizontal mouse wheel scroll on desktop for the prompts row
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const getCurrentTimeFormatted = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  // Handle sending a query
  const handleSendMessage = (textToSend) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      time: getCurrentTimeFormatted(),
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI Statutory Inference
    setTimeout(() => {
      const known = STATUTORY_KNOWLEDGE[query];
      let responseMsg;

      if (known) {
        responseMsg = {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          time: getCurrentTimeFormatted(),
          paragraphs: [known.text],
          source: {
            act: `Act: ${known.act}`,
            section: `Section/Article: ${known.section}`,
            sourceMeta: `Source: ${known.source}`,
            linkUrl: known.linkUrl,
          },
        };
      } else {
        // Fallback for custom queries
        responseMsg = {
          id: `bot-${Date.now()}`,
          sender: 'assistant',
          time: getCurrentTimeFormatted(),
          paragraphs: [
            `Under Indian Statutory Jurisprudence regarding "${query}":`,
            `The statutory framework is governed under Central Acts, landmark Supreme Court ratio decidendi, and procedural codes. Official judicial compliance mandates verification against Gazette notifications and local High Court Rules.`,
            `⚠️ Note: Kindly cross-verify with an empanelled High Court advocate for matters currently listed in court.`,
          ],
          source: {
            act: 'Act: Constitution of India & Bharatiya Nyaya Sanhita, 2023',
            section: 'Section/Article: Statutory General Legal Principles',
            sourceMeta: 'Source: Official India Code Repository & Legislative Dept.',
          },
        };
      }

      setMessages((prev) => [...prev, responseMsg]);
      setIsTyping(false);
    }, 850);
  };

  // Handle clicking on one of the horizontal scrolling prompt buttons
  const handlePromptClick = (prompt) => {
    handleSendMessage(prompt);
  };

  return (
    <div className="ai-assistant-root" role="main">
      {/* 1. Top Header Bar (Exact match to Screenshot 2) */}
      <header className="ai-assistant-header">
        <button
          type="button"
          className="ai-assistant-back-btn"
          onClick={onBackToDashboard}
          title="Back to Dashboard"
          aria-label="Back to Dashboard"
        >
          <ChevronLeft size={22} strokeWidth={2.4} />
        </button>

        <div className="ai-assistant-header-titles">
          <h1 className="ai-assistant-header-title">{getPanelText('aiAssistantTitle', currentLocale)}</h1>
          <div className="ai-assistant-header-subtitle">
            {getPanelText('aiAssistantSubtitle', currentLocale)}
          </div>
        </div>
      </header>

      {/* 2. Advisory Notice Banner (Exact match to Screenshot 2) */}
      <aside className="ai-assistant-notice-banner" aria-label="Statutory Advice Disclaimer">
        <Info size={18} className="ai-assistant-notice-icon" />
        <p className="ai-assistant-notice-text">
          {getPanelText('aiDisclaimerBanner', currentLocale)}
        </p>
      </aside>

      {/* 3. Messages Chat View */}
      <main className="ai-assistant-chat-container">
        {messages.map((msg) => (
          <div key={msg.id} className={`ai-message-row ${msg.sender}`}>
            {msg.sender === 'user' ? (
              <div className="ai-user-bubble">
                <div>{msg.text}</div>
                <span className="ai-user-bubble-time">{msg.time}</span>
              </div>
            ) : (
              /* Assistant Card (Matches Screenshot 2) */
              <article className="ai-bot-card" aria-label="NyaySetu AI Response">
                <div className="ai-bot-header">
                  <div className="ai-bot-identity">
                    <div className="ai-bot-avatar-circle">
                      <Scale size={18} strokeWidth={2.2} />
                    </div>
                    <span className="ai-bot-name">NyaySetu AI</span>
                  </div>
                  <span className="ai-bot-time">{msg.time}</span>
                </div>

                <div className="ai-bot-content">
                  {msg.paragraphs?.map((p, idx) => {
                    const isDisclaimer = p.startsWith('⚠️');
                    return isDisclaimer ? (
                      <div key={idx} className="ai-bot-disclaimer">
                        {p}
                      </div>
                    ) : (
                      <p key={idx} style={{ whiteSpace: 'pre-line' }}>
                        {p}
                      </p>
                    );
                  })}

                  {/* Inner Verified Statutory Source Card */}
                  {msg.source && (
                    <div className="ai-statutory-source-box">
                      <div className="ai-source-badge-row">
                        <ShieldCheck size={16} strokeWidth={2.4} />
                        <span>{getPanelText('aiStatutorySource', currentLocale)}</span>
                      </div>

                      <div className="ai-source-details">
                        <div className="ai-source-act">{msg.source.act}</div>
                        <div className="ai-source-section">{msg.source.section}</div>
                        <div className="ai-source-meta">{msg.source.sourceMeta}</div>
                      </div>

                      <button
                        type="button"
                        className="ai-source-action-btn"
                        onClick={() => setActiveSourceModal(msg.source)}
                        title="View Official Source Details"
                        aria-label="View Official Statutory Source"
                      >
                        <ExternalLink size={13} strokeWidth={2.2} />
                        <span>{getPanelText('aiViewOfficialSource', currentLocale)}</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )}
          </div>
        ))}

        {/* Typing Animation */}
        {isTyping && (
          <div className="ai-message-row assistant">
            <div className="ai-typing-indicator" aria-label="NyaySetu AI is citing statutes...">
              <span className="ai-typing-dot" />
              <span className="ai-typing-dot" />
              <span className="ai-typing-dot" />
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </main>

      {/* 4. Bottom Fixed Interaction Bar (Scrolling Prompt Buttons + Form Input) */}
      <div className="ai-assistant-bottom-bar-fixed">
        <div className="ai-bottom-bar-inner">
          {/* HORIZONTALLY SCROLLABLE PROMPT BUTTONS (Screenshots 2 to 6) */}
          <div
            className="ai-prompt-scroller-wrap"
            ref={scrollerRef}
            role="region"
            aria-label="Statutory Query Prompts"
          >
            {activePrompts.map((promptText, idx) => (
              <button
                key={idx}
                type="button"
                className="ai-prompt-scroll-pill"
                onClick={() => handlePromptClick(promptText)}
                title={`Ask: ${promptText}`}
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Input Form Bar */}
          <form
            className="ai-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            {/* Attachment Button */}
            <button
              type="button"
              className="ai-input-icon-btn"
              onClick={() => alert('📄 Case documents, FIR copy, or statutory summons can be attached for legal review.')}
              title="Attach Document or FIR"
              aria-label="Attach File"
            >
              <FileText size={20} strokeWidth={2.2} />
            </button>

            {/* Voice Mic Button */}
            <button
              type="button"
              className="ai-input-icon-btn"
              onClick={() => {
                setInputText(
                  currentLocale === 'hi'
                    ? 'धारा 480 BNSS के तहत जमानत के प्रावधान क्या हैं?'
                    : currentLocale === 'mr'
                    ? 'कलम ४८० बीएनएसएस अंतर्गत जामिनाच्या तरतुदी काय आहेत?'
                    : 'What are the bail provisions under Section 480 BNSS?'
                );
              }}
              title="Voice Input (Speech-to-Text)"
              aria-label="Voice Input"
            >
              <Mic size={20} strokeWidth={2.2} />
            </button>

            {/* Text Input */}
            <div className="ai-input-field-wrap">
              <input
                type="text"
                className="ai-text-input"
                placeholder={getPanelText('aiAskPlaceholder', currentLocale)}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                aria-label="Ask any Indian law question"
              />
            </div>

            {/* Circular Send Button */}
            <button
              type="submit"
              className="ai-send-btn"
              disabled={!inputText.trim()}
              title="Send Legal Query"
              aria-label="Send Query"
            >
              <Send size={18} strokeWidth={2.4} />
            </button>
          </form>
        </div>
      </div>

      {/* Official Source Details Modal */}
      {activeSourceModal && (
        <div className="ai-source-modal-overlay" onClick={() => setActiveSourceModal(null)}>
          <div className="ai-source-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ai-source-modal-header">
              <h2 className="ai-source-modal-title">
                <BookOpen size={18} color="#D4AF37" />
                <span>Official Statutory Repository Citation</span>
              </h2>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
                onClick={() => setActiveSourceModal(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="ai-source-modal-body">
              <div>
                <strong>Primary Statute:</strong>
                <div>{activeSourceModal.act}</div>
              </div>

              <div>
                <strong>Statutory Reference:</strong>
                <div>{activeSourceModal.section}</div>
              </div>

              <div>
                <strong>Authenticating Authority:</strong>
                <div>{activeSourceModal.sourceMeta}</div>
              </div>

              <div style={{
                background: '#ECFDF5',
                border: '1px solid #A7F3D0',
                borderRadius: '8px',
                padding: '10px 14px',
                color: '#065F46',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '12.5px',
              }}>
                <CheckCircle2 size={16} strokeWidth={2.4} />
                <span>Indexed with Gazette of India &amp; National Judicial Data Grid (NJDG)</span>
              </div>
            </div>

            <div className="ai-source-modal-footer">
              <button
                type="button"
                className="ai-source-modal-close-btn"
                onClick={() => setActiveSourceModal(null)}
              >
                Close Citation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
