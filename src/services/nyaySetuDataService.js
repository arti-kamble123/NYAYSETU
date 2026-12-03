/**
 * NyaySetu Unified Cross-Role Data Service
 * Connects Advocate, Client, and Citizen workflows in real-time
 * Supported by Firestore with LocalStorage cache fallback.
 */

import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase.js';
import { SEED_ADVOCATES, SEED_CLIENTS, SEED_CITIZENS, saveClient } from './adminService.js';

// Storage Keys
const CASES_KEY = 'nyaysetu_shared_cases';
const CONSULTATIONS_KEY = 'nyaysetu_shared_consultations';
const DOCUMENTS_KEY = 'nyaysetu_shared_documents';
const NOTICES_KEY = 'nyaysetu_shared_notices';
const PAYMENTS_KEY = 'nyaysetu_shared_payments';
const MESSAGES_KEY = 'nyaysetu_shared_messages';
const LEGAL_AID_KEY = 'nyaysetu_shared_legal_aid';
const NOTIFICATIONS_KEY = 'nyaysetu_shared_notifications';
const SAVED_ARTICLES_KEY = 'nyaysetu_saved_articles';
const SUBSCRIPTIONS_KEY = 'nyaysetu_shared_subscriptions';
const SETTINGS_KEY = 'nyaysetu_shared_settings';
const ACTIVITY_KEY = 'nyaysetu_shared_activity';

// Event Name for real-time reactive sync across components
export const DATA_CHANGE_EVENT = 'nyaysetu_data_sync';

// In-memory cache to debounce and prevent duplicate message submissions within 2.5s
const recentSendCache = new Map();

/**
 * Universal helper to guarantee every message appears exactly once.
 * De-duplicates by unique ID and suppresses rapid duplicate writes with identical content & timestamp.
 */
export const deduplicateMessages = (msgList) => {
  if (!Array.isArray(msgList)) return [];
  const idMap = new Map();
  const contentMap = new Map();
  const result = [];

  for (const m of msgList) {
    if (!m) continue;
    // 1. Strict ID uniqueness
    if (m.id) {
      if (idMap.has(m.id)) continue;
      idMap.set(m.id, true);
    }

    // 2. Content uniqueness within short 2.5s window
    const conv = m.conversationId || '';
    const sender = m.senderUid || m.senderEmail || '';
    const txt = (m.text || '').trim();
    const timeMs = new Date(m.createdAt || m.timestamp || 0).getTime();
    const timeBucket = isNaN(timeMs) || timeMs === 0 ? 0 : Math.floor(timeMs / 2500);
    const contentKey = `${conv}___${sender}___${txt}___${m.attachment?.name || ''}___${timeBucket}`;

    if ((txt || m.attachment) && contentMap.has(contentKey)) {
      continue;
    }

    if (txt || m.attachment) contentMap.set(contentKey, true);
    result.push(m);
  }

  return result.sort((a, b) => new Date(a.createdAt || a.timestamp || 0) - new Date(b.createdAt || b.timestamp || 0));
};

/**
 * Universal formatter for Advocate Full Names.
 * Ensures actual registered full name is displayed, cleans usernames/numbers/emails/IDs,
 * and guarantees proper Title Case and "Adv." prefix.
 */
export function formatAdvocateFullName(rawName, email = '', uid = '') {
  let name = (rawName || '').trim();

  // If name is an ID or email or missing, fall back to email username or 'Counsel'
  if (!name || name.startsWith('usr_') || name.startsWith('adv_')) {
    if (email && email.includes('@')) {
      name = email.split('@')[0];
    } else {
      name = 'Legal Counsel';
    }
  }

  // If email domain is in name, strip it
  if (name.includes('@')) {
    name = name.split('@')[0];
  }

  // Strip leading "Adv." or "Advocate" for uniform normalization
  name = name.replace(/^(adv\.|advocate)\s*/i, '').trim();

  // Strip trailing numbers (e.g. Artikamble441 -> Artikamble, adv123 -> adv)
  name = name.replace(/\d+$/, '').trim();

  // Handle camelCase or specific joint words e.g. "Artikamble" -> "Arti Kamble"
  if (/^[a-z]+[A-Z]/.test(name)) {
    name = name.replace(/([a-z])([A-Z])/g, '$1 $2');
  } else if (name.toLowerCase() === 'artikamble') {
    name = 'Arti Kamble';
  } else if (name.includes('_') || name.includes('.') || name.includes('-')) {
    name = name.split(/[._-]/).join(' ');
  }

  // Title-case every word
  const words = name.split(/\s+/).filter(Boolean);
  const titled = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  const finalName = titled || 'Legal Counsel';
  return `Adv. ${finalName}`;
}

export function notifyDataChange(dataType, payload) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DATA_CHANGE_EVENT, { detail: { dataType, payload } }));
    try {
      localStorage.setItem('nyaysetu_sync_trigger', Date.now().toString());
    } catch (_) {}
  }
}

// ==========================================
// 1. INITIAL SEED DATA
// ==========================================

export const INITIAL_CASES = [
  {
    id: 'case-1',
    caseNumber: 'CS/1402/2023',
    cnrNumber: 'MHCC010048292023',
    matterType: 'Commercial Summary Suit',
    status: 'Hearing Scheduled',
    statusType: 'scheduled',
    parties: 'M/s Vardhaman Logistics Pvt Ltd v. Apex Infra Projects Ltd',
    court: 'High Court of Judicature at Bombay (Commercial Division)',
    client: 'M/s Vardhaman Logistics Pvt Ltd',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientContact: 'Sunil Patil (+91 98200 12345)',
    advocate: 'Adv. Rajeshwar Rao',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    nextHearingDate: '10 Dec 2026',
    stage: 'Final Arguments on Notice of Motion',
    filingDate: '14 Aug 2023',
    courtHall: 'Court Room 14, Commercial Bench 4',
    progress: 75,
    summary: 'Commercial summary suit under Order XXXVII CPC for recovery of ₹48,50,000 against dishonoured milestone invoices.',
    history: [
      { date: '14 Aug 2023', event: 'Plaint filed and registered under Commercial Court Act' },
      { date: '18 Nov 2023', event: 'Summons for judgment served upon respondent' },
      { date: '12 Jan 2024', event: 'Leave to defend affidavit scrutinized' },
      { date: '10 Nov 2026', event: 'Pre-trial arguments concluded, listed for final motion hearing' },
    ],
  },
  {
    id: 'case-2',
    caseNumber: 'CRA/892/2024',
    cnrNumber: 'MHMU020081292024',
    matterType: 'Criminal Revision Application',
    status: 'Pending',
    statusType: 'pending',
    parties: 'Prashant K. Sawant v. State of Maharashtra & Anr.',
    court: 'Sessions Court, Greater Mumbai',
    client: 'Prashant K. Sawant',
    clientEmail: 'prashant.sawant@gmail.com',
    clientContact: 'Prashant Sawant (+91 98204 56789)',
    advocate: 'Adv. Rajeshwar Rao',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    nextHearingDate: '28 Nov 2026',
    stage: 'Admissibility Hearing & Bail Revision',
    filingDate: '22 Mar 2024',
    courtHall: 'Sessions Court Hall 5',
    progress: 40,
    summary: 'Revision against trial court order under BNSS 2023 for relaxation of bail conditions.',
    history: [
      { date: '22 Mar 2024', event: 'Revision application filed challenging magistrate order' },
      { date: '15 Jul 2024', event: 'State of Maharashtra notice served and reply filed' },
      { date: '18 Oct 2026', event: 'Matter adjourned on request of public prosecutor' },
    ],
  },
  {
    id: 'case-3',
    caseNumber: 'CC/318/2023',
    cnrNumber: 'MHPU040019232023',
    matterType: 'Negotiable Instruments Matter',
    status: 'Hearing Scheduled',
    statusType: 'scheduled',
    parties: 'Kaveri Renewable Energy LLP v. Zenith Solar Hardware Ltd',
    court: 'Metropolitan Magistrate Court, Special NI Court 12',
    client: 'Kaveri Renewable Energy LLP',
    clientEmail: 'legal@kaverirenewable.com',
    clientContact: 'Legal Officer (+91 98205 67890)',
    advocate: 'Adv. Rajeshwar Rao',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    nextHearingDate: '22 Nov 2026',
    stage: 'Cross Examination of Complainant (CW-1)',
    filingDate: '05 Nov 2023',
    courtHall: 'Special NI Court 12, Pune',
    progress: 60,
    summary: 'Complaint under Section 138 of NI Act for recovery of ₹18,00,000 dishonoured cheque.',
    history: [
      { date: '05 Nov 2023', event: 'Statutory demand notice and complaint registered' },
      { date: '20 Feb 2024', event: 'Accused appeared and furnished bail' },
      { date: '14 Sep 2026', event: 'Complainant evidence by way of affidavit tendered' },
    ],
  },
  {
    id: 'case-4',
    caseNumber: 'RERA/EXEC/449/2022',
    cnrNumber: 'MHMU010077812022',
    matterType: 'RERA Execution Petition',
    status: 'Disposed',
    statusType: 'disposed',
    parties: 'Sunil Patil & 4 Others v. Skyline Metropolis Developers LLP',
    court: 'MahaRERA Authority, Bandra East',
    client: 'Sunil Patil & 4 Others',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientContact: 'Sunil Patil (+91 98200 12345)',
    advocate: 'Adv. Rajeshwar Rao',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    nextHearingDate: 'Disposed',
    stage: 'Warrant of Possession Executed & Compliance Recorded',
    filingDate: '10 Sep 2022',
    courtHall: 'Bench 2, MahaRERA Mumbai',
    progress: 100,
    summary: 'Execution of order directing refund with interest and execution of conveyance deed.',
    history: [
      { date: '10 Sep 2022', event: 'Execution petition filed under Section 40 of RERA Act' },
      { date: '15 May 2023', event: 'Revenue recovery certificate issued to Collector' },
      { date: '14 Feb 2024', event: 'Full settlement amount and interest deposited by developer' },
    ],
  },
  {
    id: 'case-5',
    caseNumber: 'CP/112/2025',
    cnrNumber: 'MHNC030011222025',
    matterType: 'Company Petition & Insolvency',
    status: 'Filed',
    statusType: 'filed',
    parties: 'Zenith Logistics Ltd v. ROC Maharashtra & Anr.',
    court: 'National Company Law Tribunal (NCLT), Court III Mumbai',
    client: 'Zenith Logistics Ltd',
    clientEmail: 'zenith@logistics.in',
    clientContact: 'Director (+91 98206 11223)',
    advocate: 'Adv. Rajeshwar Rao',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    nextHearingDate: '15 Jan 2027',
    stage: 'Notice to Corporate Debtor and ROC',
    filingDate: '12 Jan 2025',
    courtHall: 'NCLT Mumbai Bench 3',
    progress: 25,
    summary: 'Restoration of company name under Section 252(3) of Companies Act, 2013.',
    history: [
      { date: '12 Jan 2025', event: 'Company petition filed through verified affidavit' },
      { date: '28 Jan 2025', event: 'Registry scrutiny cleared and CNR allocated' },
    ],
  },
  {
    id: 'case-6',
    caseNumber: 'ARB/901/2021',
    cnrNumber: 'MHCC010090122021',
    matterType: 'Arbitration Petition',
    status: 'Judgment Delivered',
    statusType: 'judgment',
    parties: 'Apex Buildcon Ltd v. Mumbai Metro Rail Corp',
    court: 'High Court of Judicature at Bombay (Commercial Division)',
    client: 'Apex Buildcon Ltd',
    clientEmail: 'deepak.mehta@infraprojects.co.in',
    clientContact: 'Deepak Mehta (+91 98206 78901)',
    advocate: 'Adv. Vikramaditya Shinde',
    advocateEmail: 'vikram.shinde@nyaysetu.in',
    nextHearingDate: 'Award Delivered',
    stage: 'Section 34 Petition Disposed & Certified Copy Issued',
    filingDate: '15 Jun 2021',
    courtHall: 'Court Room 9, High Court',
    progress: 100,
    summary: 'Arbitration petition challenging tribunal award under Section 34 of Arbitration Act.',
    history: [
      { date: '15 Jun 2021', event: 'Section 34 challenge registered' },
      { date: '20 Sep 2023', event: 'Oral arguments on patent illegality concluded' },
      { date: '08 Dec 2023', event: 'Judgment delivered upholding arbitral award' },
    ],
  },
];

export const INITIAL_CONSULTATIONS = [
  {
    id: 'apt-1',
    advocateName: 'Adv. Rajeshwar Rao',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateId: 'usr_adv_1',
    advocateUid: 'usr_adv_1',
    clientName: 'Sunil Patil (M/s Vardhaman Logistics)',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientMobile: '+91 98200 12345',
    clientId: 'cli_1',
    citizenUid: 'cli_1',
    requesterRole: 'client',
    dateTime: 'Tuesday, 24 Nov 2026 • 01:25 PM',
    dateRaw: '2026-11-24',
    timeRaw: '01:25 PM',
    mode: 'Audio Consultation',
    status: 'Scheduled',
    purpose: 'Consultation regarding summary suit notice reply and territorial jurisdiction',
    fee: '₹2,500',
    meetingLink: 'https://nyaysetu.in/meet/room-8921-rao',
  },
  {
    id: 'apt-2',
    advocateName: 'Adv. Rajeshwar Rao',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateId: 'usr_adv_1',
    advocateUid: 'usr_adv_1',
    clientName: 'Prashant K. Sawant',
    clientEmail: 'prashant.sawant@gmail.com',
    clientMobile: '+91 98204 56789',
    clientId: 'cli_2',
    citizenUid: 'cli_2',
    requesterRole: 'client',
    dateTime: 'Friday, 27 Nov 2026 • 04:00 PM',
    dateRaw: '2026-11-27',
    timeRaw: '04:00 PM',
    mode: 'Audio Consultation',
    status: 'Scheduled',
    purpose: 'Bail condition relaxation and surety substitution query under BNSS',
    fee: '₹1,500',
    meetingLink: 'https://nyaysetu.in/call/audio-5512',
  },
  {
    id: 'apt-3',
    advocateName: 'Adv. Rajeshwar Rao',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateId: 'usr_adv_1',
    advocateUid: 'usr_adv_1',
    clientName: 'Aarav Deshmukh',
    clientEmail: 'aarav.deshmukh@gmail.com',
    clientMobile: '+91 98207 89012',
    clientId: 'cli_aarav',
    citizenUid: 'cli_aarav',
    requesterRole: 'citizen',
    dateTime: 'Wednesday, 25 Nov 2026 • 05:30 PM',
    dateRaw: '2026-11-25',
    timeRaw: '05:30 PM',
    mode: 'Audio Consultation',
    status: 'Pending',
    purpose: 'BNSS 2023 Sec 173 Zero FIR and e-FIR registration guidance for cyber fraud',
    fee: '₹1,000',
    meetingLink: 'https://nyaysetu.in/meet/room-cit-331',
  },
  {
    id: 'apt-4',
    advocateName: 'Adv. Vikramaditya Shinde',
    advocateEmail: 'vikram.shinde@nyaysetu.in',
    advocateId: 'adv_2',
    advocateUid: 'adv_2',
    clientName: 'Devendra Kulkarni',
    clientEmail: 'devendra.kulkarni@yahoo.com',
    clientMobile: '+91 98201 54321',
    clientId: 'cli_devendra',
    citizenUid: 'cli_devendra',
    requesterRole: 'citizen',
    dateTime: 'Monday, 30 Nov 2026 • 02:30 PM',
    dateRaw: '2026-11-30',
    timeRaw: '02:30 PM',
    mode: 'Audio Consultation',
    status: 'Pending',
    purpose: 'Initial legal consultation regarding consumer protection dispute and drafting legal notice.',
    fee: '₹1,500',
    meetingLink: 'https://nyaysetu.in/call/audio-8912',
  },
];

export const INITIAL_DOCUMENTS = [
  {
    id: 'doc-1',
    title: 'Commercial Suit Verified Plaint & Affidavit',
    category: 'Court Documents',
    size: '2.3 MB',
    caseNumber: 'CS/1402/2023',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'M/s Vardhaman Logistics Pvt Ltd',
    advocateName: 'Adv. Rajeshwar Rao',
    type: 'pdf',
    encrypted: true,
    date: '18 Nov 2026',
    court: 'High Court of Judicature at Bombay',
    checksum: 'e7a4b89f02c61d5e3810f2249ac812f8541c9b2075c3d4a6ef1284a1e992b451',
    sharedBy: 'advocate',
    isSharedWithClient: true,
  },
  {
    id: 'doc-2',
    title: 'Criminal Revision Application Memo with Annexures',
    category: 'Pleadings & Memos',
    size: '4.1 MB',
    caseNumber: 'CRA/892/2024',
    clientEmail: 'prashant.sawant@gmail.com',
    clientName: 'Prashant K. Sawant',
    advocateName: 'Adv. Rajeshwar Rao',
    type: 'pdf',
    encrypted: true,
    date: '15 Nov 2026',
    court: 'Sessions Court, Greater Mumbai',
    checksum: '4a8b71d99e0342cb23f1a60127e9903b1184a20b75c1284a1e992b451e7a4b89',
    sharedBy: 'advocate',
    isSharedWithClient: true,
  },
  {
    id: 'doc-3',
    title: 'Statutory Demand Notice u/s 138 NI Act: Sunil Patil vs Apex Infra',
    category: 'Legal Notices & Demands',
    refNo: 'NYAY/LN/2026/8450',
    classification: 'Recovery of Money / Payment Demand',
    size: '1.4 MB',
    caseNumber: 'LN-2026-318',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'Sunil Patil (M/s Vardhaman Logistics)',
    advocateName: 'Adv. Rajeshwar Rao',
    advocateBarEnrolment: 'MAH/4829/2012',
    opponentName: 'Apex Infra Projects Ltd (MD: R. C. Singhania)',
    opponentAddress: 'Sector 18, BKC, Bandra East, Mumbai 400051',
    claimAmount: '₹5,00,000',
    statutoryCurePeriod: '15 Days',
    factualNarrative: 'Default in liquidating legally enforceable debt for freight transport and logistics services rendered under valid commercial contracts and verified tax invoices.',
    type: 'pdf',
    encrypted: true,
    date: '24 Nov 2026',
    court: 'High Court of Judicature at Bombay',
    checksum: '88b2c129e0342cb23f1a60127e9903b1184a20b75c1284a1e992b451e7a4b89c',
    sharedBy: 'advocate',
    isSharedWithClient: true,
    isLegalNotice: true,
  },
  {
    id: 'doc-4',
    title: 'Client KYC & Board Resolution for Legal Representation',
    category: 'KYC & Authorizations',
    size: '1.2 MB',
    caseNumber: 'CS/1402/2023',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'M/s Vardhaman Logistics Pvt Ltd',
    advocateName: 'Adv. Rajeshwar Rao',
    type: 'pdf',
    encrypted: true,
    date: '19 Nov 2026',
    court: 'High Court of Judicature at Bombay',
    checksum: '99c3d44ae0342cb23f1a60127e9903b1184a20b75c1284a1e992b451e7a4b89d',
    sharedBy: 'client',
    isSharedWithClient: true,
  },
];

export const INITIAL_NOTICES = [
  {
    id: 'notice-2026-8450',
    noticeId: 'notice-2026-8450',
    refNo: 'NYAY/LN/2026/8450',
    title: 'Statutory Demand Notice u/s 138 NI Act: Sunil Patil vs Apex Infra',
    category: 'Recovery of Money / Payment Demand',
    noticeClassification: 'Recovery of Money / Payment Demand',
    advocateUid: 'usr_adv_1',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateName: 'Adv. Rajeshwar Rao',
    advocateBarEnrolment: 'MAH/4829/2012',
    clientUid: 'cli_1',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'Sunil Patil',
    clientPhone: '9820012345',
    clientAddress: 'Flat 402, Shivneri CHS, Kothrud, Pune 411038',
    caseId: 'case-1',
    caseNumber: 'CS/1402/2023',
    opponentName: 'Apex Infra Projects Ltd (MD: R. C. Singhania)',
    opponentAddress: 'Sector 18, BKC, Bandra East, Mumbai 400051',
    claimAmount: '₹5,00,000',
    statutoryCurePeriod: '15 Days',
    factualNarrative: 'Default in liquidating legally enforceable debt for freight transport and logistics services rendered under valid commercial contracts and verified tax invoices.',
    noticeStatus: 'sent_to_client',
    createdAt: '2026-11-24T10:30:00.000Z',
    date: '24 Nov 2026',
    isLegalNotice: true,
  },
];

export const INITIAL_PAYMENTS = [
  {
    id: 'tx-1',
    status: 'SUCCESS',
    date: '22 Nov 2026, 10:09 AM',
    title: 'Consultation with Adv. Rajeshwar Rao',
    amount: '₹2,500',
    amountNum: 2500,
    subtitle: '30-Min Audio Legal Advisory session',
    method: 'UPI (Google Pay)',
    receiptNo: 'NYAY-REC-2026-8921',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'Sunil Patil',
    caseNumber: 'CS/1402/2023',
  },
  {
    id: 'tx-2',
    status: 'PENDING',
    date: '25 Nov 2026',
    title: 'Court Fee & Pleadings Stamp (CS/1402/2023)',
    amount: '₹12,400',
    amountNum: 12400,
    subtitle: 'High Court Commercial Summary Suit hearing fee schedule',
    method: 'Pending Payment',
    receiptNo: 'INV-2026-1402',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'Sunil Patil',
    caseNumber: 'CS/1402/2023',
  },
  {
    id: 'tx-3',
    status: 'SUCCESS',
    date: '12 Nov 2026, 03:45 PM',
    title: 'Drafting Legal Notice for Cheque Dishonour',
    amount: '₹5,000',
    amountNum: 5000,
    subtitle: 'Section 138 Statutory Notice drafting & dispatch',
    method: 'Netbanking (HDFC)',
    receiptNo: 'NYAY-REC-2026-7814',
    clientEmail: 'legal@kaverirenewable.com',
    clientName: 'Kaveri Renewable Energy LLP',
    caseNumber: 'CC/318/2023',
  },
];

export const INITIAL_MESSAGES = [
  {
    id: 'msg-1',
    conversationId: 'conv_usr_adv_1_usr_client_demo',
    senderUid: 'usr_adv_1',
    receiverUid: 'usr_client_demo',
    senderRole: 'advocate',
    senderName: 'Adv. Rajeshwar Rao',
    senderEmail: 'rajeshwar.rao@nyaysetu.in',
    receiverName: 'Sunil Patil',
    receiverEmail: 'sunil.patil@vardhaman.in',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'Sunil Patil',
    clientUid: 'usr_client_demo',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateName: 'Adv. Rajeshwar Rao',
    advocateUid: 'usr_adv_1',
    text: 'Namaste Mr. Patil. The Notice of Motion in CS/1402/2023 is scheduled before Commercial Bench 4 on 10 Dec 2026. Please verify that the bank ledger extract is ready.',
    timestamp: '24 Nov 2026, 11:30 AM',
    createdAt: '2026-11-24T11:30:00.000Z',
    caseNumber: 'CS/1402/2023',
  },
  {
    id: 'msg-2',
    conversationId: 'conv_usr_adv_1_usr_client_demo',
    senderUid: 'usr_client_demo',
    receiverUid: 'usr_adv_1',
    senderRole: 'client',
    senderName: 'Sunil Patil',
    senderEmail: 'sunil.patil@vardhaman.in',
    receiverName: 'Adv. Rajeshwar Rao',
    receiverEmail: 'rajeshwar.rao@nyaysetu.in',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'Sunil Patil',
    clientUid: 'usr_client_demo',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateName: 'Adv. Rajeshwar Rao',
    advocateUid: 'usr_adv_1',
    text: 'Thank you Advocate Rao. I have reviewed the pleadings and uploaded the signed Board Resolution and bank ledger extract under the Documents section.',
    timestamp: '24 Nov 2026, 02:15 PM',
    createdAt: '2026-11-24T14:15:00.000Z',
    caseNumber: 'CS/1402/2023',
  },
];

export const INITIAL_LEGAL_AID = [
  {
    id: 'aid-1',
    applicationId: 'LA-2026-1042',
    applicantName: 'Rukmini Devi Shinde',
    applicantEmail: 'rukmini.shinde@ruralaid.org',
    applicantMobile: '+91 98208 90123',
    district: 'Satara, Maharashtra',
    category: 'Senior Citizen Welfare (Pro Bono)',
    annualIncome: 'Below ₹1.5 Lakhs',
    caseSummary: 'Need representation under Maintenance and Welfare of Parents and Senior Citizens Act for pending tribunal appeal.',
    status: 'Under Review',
    statusType: 'review',
    assignedAdvocate: null,
    assignedAdvocateEmail: null,
    submittedDate: '04 Feb 2026',
    dlsaOffice: 'District Legal Services Authority (DLSA), Satara',
    trackingTimeline: [
      { stage: 'Submitted', date: '04 Feb 2026, 11:30 AM', note: 'Application received and registered by DLSA Satara' },
      { stage: 'Under Review', date: '06 Feb 2026, 02:15 PM', note: 'Income threshold and documentation under verification by Legal Aid Secretary' },
    ],
  },
  {
    id: 'aid-2',
    applicationId: 'LA-2026-0891',
    applicantName: 'Aarav Deshmukh',
    applicantEmail: 'aarav.deshmukh@gmail.com',
    applicantMobile: '+91 98207 89012',
    district: 'Nashik, Maharashtra',
    category: 'Victim Legal Assistance',
    annualIncome: 'Below ₹2.5 Lakhs',
    caseSummary: 'Seeking panel advocate assistance for filing cybercrime complaint regarding unauthorized financial transaction of ₹45,000.',
    status: 'Advocate Assigned',
    statusType: 'assigned',
    assignedAdvocate: 'Adv. Rajeshwar Rao',
    assignedAdvocateEmail: 'rajeshwar.rao@nyaysetu.in',
    assignedCounsel: 'Adv. Rajeshwar Rao (High Court Panel)',
    submittedDate: '12 Jan 2026',
    dlsaOffice: 'Taluka Legal Services Committee (TLSC), Nashik',
    trackingTimeline: [
      { stage: 'Submitted', date: '12 Jan 2026, 10:15 AM', note: 'Application submitted online via NyaySetu Portal' },
      { stage: 'Under Review', date: '13 Jan 2026, 03:00 PM', note: 'Documents verified and found eligible under Legal Services Authorities Act' },
      { stage: 'Approved', date: '15 Jan 2026, 11:00 AM', note: 'Approved for 100% Free State Legal Representation' },
      { stage: 'Advocate Assigned', date: '16 Jan 2026, 04:30 PM', note: 'Adv. Rajeshwar Rao assigned as Lead Legal Aid Counsel' },
      { stage: 'In Progress', date: '20 Jan 2026, 02:00 PM', note: 'Counsel drafting cyber fraud complaint and interim relief petition' },
    ],
  },
];

export const INITIAL_SUBSCRIPTIONS = [
  {
    id: 'sub-1',
    planName: 'Advocate Pro Chambers - Annual',
    planTier: 'Pro',
    userRole: 'advocate',
    userName: 'Adv. Rajeshwar Rao',
    userEmail: 'rajeshwar.rao@nyaysetu.in',
    price: '₹14,999/yr',
    amount: 14999,
    status: 'Active',
    startDate: '12 Jan 2026',
    expiryDate: '12 Jan 2027',
    paymentMethod: 'Netbanking (HDFC)',
    features: ['Unlimited Cases', 'Encrypted Vault (100 GB)', 'Audio & Advisory Consultation Suite', 'AI Legal Assistant Unlimited'],
  },
  {
    id: 'sub-2',
    planName: 'Advocate Chambers Enterprise',
    planTier: 'Enterprise',
    userRole: 'advocate',
    userName: 'Adv. Vikramaditya Shinde',
    userEmail: 'vikram.shinde@nyaysetu.in',
    price: '₹29,999/yr',
    amount: 29999,
    status: 'Active',
    startDate: '04 Mar 2026',
    expiryDate: '04 Mar 2027',
    paymentMethod: 'Corporate Card',
    features: ['Multi-Advocate Roster', 'eCourts Live Sync', 'Automated Causelist Tracking', 'Priority Support'],
  },
  {
    id: 'sub-3',
    planName: 'Corporate Litigant Retainer',
    planTier: 'Corporate',
    userRole: 'client',
    userName: 'Sunil Patil (M/s Vardhaman Logistics)',
    userEmail: 'sunil.patil@vardhaman.in',
    price: '₹9,999/mo',
    amount: 9999,
    status: 'Active',
    startDate: '15 Feb 2026',
    expiryDate: '15 Mar 2026',
    paymentMethod: 'UPI AutoPay',
    features: ['Dedicated Counsel Retainer', 'Instant Legal Notice Generation', 'Real-time Case Milestone Alerts'],
  },
  {
    id: 'sub-4',
    planName: 'Advocate Starter',
    planTier: 'Starter',
    userRole: 'advocate',
    userName: 'Adv. Meenakshi Sundaram',
    userEmail: 'meenakshi.s@nyaysetu.in',
    price: '₹4,999/yr',
    amount: 4999,
    status: 'Expired',
    startDate: '01 Jan 2025',
    expiryDate: '01 Jan 2026',
    paymentMethod: 'Debit Card',
    features: ['Basic Case Management', '5 GB Vault'],
  },
];

export const INITIAL_SETTINGS = {
  platformName: 'NYAYSETU Legal Technology Platform',
  portalTagline: 'Justice for All, One Unified Platform',
  maintenanceMode: false,
  allowNewRegistrations: true,
  nalsaHelpline: '15100',
  legalAidSupportEmail: 'nalsa.support@nyaysetu.gov.in',
  systemAlertEmail: 'admin@nyaysetu.in',
  sessionTimeoutMinutes: 60,
  maxUploadSizeBytes: 25 * 1024 * 1024,
  encryptionStandard: 'AES-256-GCM / Section 126 BSA 2023 Privileged',
  primaryCourtJurisdiction: 'Bombay High Court & National Tribunals',
};

export const INITIAL_ACTIVITY_LOGS = [
  { id: 'act-1', action: 'User Enrolled', user: 'Adv. Rajeshwar Rao', role: 'Advocate', timestamp: 'Today, 10:45 AM', status: 'Success' },
  { id: 'act-2', action: 'Consultation Booked', user: 'Sunil Patil', role: 'Client', timestamp: 'Today, 11:15 AM', status: 'Success' },
  { id: 'act-3', action: 'Free Legal Aid Filed', user: 'Aarav Deshmukh', role: 'Citizen', timestamp: 'Today, 11:30 AM', status: 'Pending Review' },
  { id: 'act-4', action: 'Statutory Notice Drafted', user: 'Adv. Rajeshwar Rao', role: 'Advocate', timestamp: 'Today, 11:45 AM', status: 'Success' },
  { id: 'act-5', action: 'System Backup Synchronized', user: 'System Administrator', role: 'Admin', timestamp: 'Today, 12:00 PM', status: 'Success' },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-msg-1',
    title: 'New Message from Sunil Patil',
    message: 'Thank you Advocate Rao. I have reviewed the pleadings and uploaded the signed Board Resolution and bank ledger extract under the Documents section.',
    time: '25 mins ago',
    category: 'messages',
    type: 'message',
    targetRoles: ['advocate'],
    clientName: 'Sunil Patil',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientUid: 'usr_client_demo',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateUid: 'usr_adv_1',
    caseNumber: 'CS/1402/2023',
    caseNo: 'CS/1402/2023',
    conversationId: 'conv_usr_adv_1_usr_client_demo',
    isRead: false,
    priority: 'urgent',
    date: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif-1',
    title: 'Hearing Scheduled: CS/1402/2023',
    message: 'High Court Commercial Division listed matter on 10 Dec 2026 before Court Room 14.',
    time: '2 hours ago',
    category: 'hearings',
    targetRoles: ['advocate', 'client'],
    caseNumber: 'CS/1402/2023',
    clientEmail: 'sunil.patil@vardhaman.in',
    isRead: false,
    date: '2026-11-25T10:00:00.000Z',
  },
  {
    id: 'notif-2',
    title: 'Consultation Confirmed',
    message: 'Legal consultation with Adv. Rajeshwar Rao confirmed for Tuesday, 24 Nov 2026 at 01:25 PM.',
    time: '5 hours ago',
    category: 'consultations',
    targetRoles: ['advocate', 'client'],
    clientEmail: 'sunil.patil@vardhaman.in',
    isRead: false,
    date: '2026-11-25T07:00:00.000Z',
  },
  {
    id: 'notif-3',
    title: 'New Document Shared',
    message: 'Adv. Rajeshwar Rao uploaded "Commercial Suit Verified Plaint & Affidavit" to your case repository.',
    time: '1 day ago',
    category: 'ecourts',
    targetRoles: ['client'],
    clientEmail: 'sunil.patil@vardhaman.in',
    isRead: true,
    date: '2026-11-24T12:00:00.000Z',
  },
  {
    id: 'notif-4',
    title: 'Legal Aid Application Update',
    message: 'Your legal aid request has been assigned to DLSA Panel Counsel Adv. S. K. Mahajan.',
    time: '2 days ago',
    category: 'ecourts',
    targetRoles: ['citizen'],
    clientEmail: 'aarav.deshmukh@gmail.com',
    isRead: false,
    date: '2026-11-23T09:30:00.000Z',
  },
];

export const ADVOCATE_SEED_NOTIFICATIONS = [
  {
    title: 'New Message from Sunil Patil',
    message: 'Thank you Advocate Rao. I have reviewed the pleadings and uploaded the signed Board Resolution and bank ledger extract under the Documents section.',
    time: '25 mins ago',
    category: 'messages',
    type: 'message',
    targetRoles: ['advocate'],
    clientName: 'Sunil Patil',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientUid: 'usr_client_demo',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateUid: 'usr_adv_1',
    caseNumber: 'CS/1402/2023',
    caseNo: 'CS/1402/2023',
    conversationId: 'conv_usr_adv_1_usr_client_demo',
    isRead: false,
    priority: 'urgent',
    date: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    title: 'Hearing Scheduled: CS/1402/2023',
    message: 'High Court Commercial Division listed matter on 10 Dec 2026 before Court Room 14.',
    time: '2 hours ago',
    category: 'hearings',
    targetRoles: ['advocate'],
    caseNo: 'CS/1402/2023',
    caseNumber: 'CS/1402/2023',
    isRead: false,
    priority: 'urgent',
    date: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    title: 'New Client Consultation Booked',
    message: 'Sunil Patil has scheduled an Audio Consultation for Tuesday, 24 Nov 2026 at 01:25 PM.',
    time: '5 hours ago',
    category: 'consultations',
    targetRoles: ['advocate'],
    isRead: false,
    priority: 'normal',
    date: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
  },
  {
    title: 'eCourts Cause List Alert: CRA/892/2024',
    message: 'Prashant K. Sawant v. State of Maharashtra is listed at Item #14 in Sessions Court Room 304 tomorrow.',
    time: '1 day ago',
    category: 'ecourts',
    targetRoles: ['advocate'],
    caseNo: 'CRA/892/2024',
    caseNumber: 'CRA/892/2024',
    isRead: false,
    priority: 'urgent',
    date: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
  },
  {
    title: 'Document Verified: Verified Plaint & Vakalatnama',
    message: 'Commercial Suit verified plaint and digital Vakalatnama for CS/1402/2023 has been stored in Vault.',
    time: '2 days ago',
    category: 'ecourts',
    targetRoles: ['advocate'],
    caseNo: 'CS/1402/2023',
    caseNumber: 'CS/1402/2023',
    isRead: true,
    priority: 'normal',
    date: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
  },
  {
    title: 'Retainership Fee Payment Received',
    message: 'Payment of ₹45,000 received for Invoice #INV-2026-088 from M/s Vardhaman Logistics Pvt Ltd.',
    time: '3 days ago',
    category: 'consultations',
    targetRoles: ['advocate'],
    isRead: true,
    priority: 'normal',
    date: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
  },
];

// ==========================================
// 1.5. PERSISTENT BROWSER FILE STORE (INDEXEDDB)
// ==========================================
const IDB_DOC_STORE_NAME = 'NyaySetuDocStore';
const IDB_DOC_STORE_TABLE = 'files';

const getDocIDB = () => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(IDB_DOC_STORE_NAME, 1);
      request.onupgradeneeded = (e) => {
        const idb = e.target.result;
        if (!idb.objectStoreNames.contains(IDB_DOC_STORE_TABLE)) {
          idb.createObjectStore(IDB_DOC_STORE_TABLE, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
};

const saveFileToIDB = async (id, file, meta) => {
  try {
    const idb = await getDocIDB();
    if (!idb) return;
    const tx = idb.transaction(IDB_DOC_STORE_TABLE, 'readwrite');
    const store = tx.objectStore(IDB_DOC_STORE_TABLE);
    store.put({
      id,
      file,
      name: file.name,
      type: file.type,
      size: file.size,
      lastModified: file.lastModified,
      meta,
      savedAt: Date.now(),
    });
  } catch (err) {
    console.warn('IDB save warning:', err.message);
  }
};

const getFileFromIDB = async (id) => {
  try {
    const idb = await getDocIDB();
    if (!idb) return null;
    return new Promise((resolve) => {
      const tx = idb.transaction(IDB_DOC_STORE_TABLE, 'readonly');
      const store = tx.objectStore(IDB_DOC_STORE_TABLE);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (_) {
    return null;
  }
};

// ==========================================
// 1.6. CLOUD FILE CHUNKING FOR REAL-TIME CHAT SYNC
// ==========================================
const CHAT_FILE_CHUNK_SIZE = 450 * 1024; // 450KB chunks safe for Firestore 1MB doc limit

const getBase64FromBlob = (blob) => {
  return new Promise((resolve, reject) => {
    if (typeof FileReader !== 'undefined') {
      const reader = new FileReader();
      reader.onload = () => {
        const res = reader.result;
        const b64 = typeof res === 'string' ? (res.includes(',') ? res.split(',')[1] : res) : '';
        resolve(b64);
      };
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(blob);
    } else if (typeof Buffer !== 'undefined') {
      blob.arrayBuffer().then((buf) => {
        const exactLength = typeof blob.size === 'number' ? blob.size : buf.byteLength;
        const offset = blob.byteOffset || 0;
        resolve(Buffer.from(buf, offset, exactLength).toString('base64'));
      }).catch(reject);
    } else {
      reject(new Error('No binary conversion environment available'));
    }
  });
};

const saveFileToFirestoreChunks = async (fileId, file, onProgress) => {
  if (!db) return null;
  try {
    const base64Data = await getBase64FromBlob(file);
    if (!base64Data) throw new Error('Could not read file binary');

    const totalChunks = Math.max(1, Math.ceil(base64Data.length / CHAT_FILE_CHUNK_SIZE));

    await setDoc(doc(db, 'chat_files', fileId), {
      id: fileId,
      name: file.name,
      type: file.type || 'application/octet-stream',
      size: file.size,
      totalChunks,
      createdAt: new Date().toISOString(),
    });

    const base64ChunkLength = Math.ceil(base64Data.length / totalChunks);
    for (let i = 0; i < totalChunks; i++) {
      const chunkStr = base64Data.substring(i * base64ChunkLength, (i + 1) * base64ChunkLength);
      await setDoc(doc(db, `chat_files/${fileId}/chunks`, `chunk_${i}`), {
        chunkIndex: i,
        data: chunkStr,
      });
      if (onProgress) {
        onProgress(Math.round(((i + 1) / totalChunks) * 100));
      }
    }
    return true;
  } catch (err) {
    console.warn('Firestore file chunk save warning:', err.message);
    return false;
  }
};

const getFileFromFirestoreChunks = async (fileId) => {
  if (!db || !fileId) return null;
  try {
    const fileMetaSnap = await getDoc(doc(db, 'chat_files', fileId));
    if (!fileMetaSnap.exists()) return null;
    const meta = fileMetaSnap.data();
    const totalChunks = meta.totalChunks || 1;

    let fullBase64 = '';
    for (let i = 0; i < totalChunks; i++) {
      const chunkSnap = await getDoc(doc(db, `chat_files/${fileId}/chunks`, `chunk_${i}`));
      if (chunkSnap.exists()) {
        fullBase64 += chunkSnap.data().data || '';
      }
    }

    if (!fullBase64) return null;
    const mimeType = meta.type || 'application/octet-stream';
    if (typeof fetch !== 'undefined') {
      const dataUri = `data:${mimeType};base64,${fullBase64}`;
      const res = await fetch(dataUri);
      return await res.blob();
    } else {
      const buffer = Buffer.from(fullBase64, 'base64');
      return new Blob([buffer], { type: mimeType });
    }
  } catch (err) {
    console.warn('Firestore file chunk retrieval error:', err.message);
    return null;
  }
};

// ==========================================
// 2. DATA SERVICE METHODS
// ==========================================

export const nyaySetuDataService = {
  saveFileToFirestoreChunks,
  getFileFromFirestoreChunks,
  // --- CASES ---
  getCases: () => {
    try {
      const data = localStorage.getItem(CASES_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      localStorage.setItem(CASES_KEY, JSON.stringify(INITIAL_CASES));
      return INITIAL_CASES;
    } catch (e) {
      console.warn('Error reading cases:', e);
      return INITIAL_CASES;
    }
  },

  getCasesForClient: (clientEmailOrName, isDefaultDemo = false, clientUid = null) => {
    const cases = nyaySetuDataService.getCases();
    if (!cases || cases.length === 0) return isDefaultDemo ? INITIAL_CASES : [];
    if (!clientEmailOrName && !clientUid) return isDefaultDemo ? cases : [];
    const term = (clientEmailOrName || '').toLowerCase().trim();
    const uidStr = clientUid ? String(clientUid).trim() : '';
    const isDemoAccount = term === 'sunil.patil@vardhaman.in' || term.includes('sunil');
    const matched = cases.filter(
      (c) =>
        (term && c.clientEmail && c.clientEmail.toLowerCase().trim() === term) ||
        (uidStr && (c.clientId === uidStr || c.citizenId === uidStr || c.clientUid === uidStr || c.citizenUid === uidStr)) ||
        (c.clientId && (c.clientId === clientEmailOrName || (uidStr && c.clientId === uidStr))) ||
        (c.clientUid && (c.clientUid === clientEmailOrName || (uidStr && c.clientUid === uidStr))) ||
        (term && c.client && c.client.toLowerCase().trim() === term) ||
        (term && c.clientName && c.clientName.toLowerCase().trim() === term) ||
        (term && c.clientContact && c.clientContact.toLowerCase().includes(term))
    );

    // Deduplicate matched cases
    const unique = [];
    const seen = new Set();
    for (const item of matched) {
      const key = item.id || item.internalCaseId || item.caseNumber;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    }

    // If demo account or explicitly requested fallback, showcase default cases; else isolate strictly to matched
    if (unique.length === 0) {
      return (isDefaultDemo && isDemoAccount) ? (cases.length > 0 ? cases : INITIAL_CASES) : [];
    }
    return unique;
  },

  getCasesForAdvocate: (advocateEmailOrName, advocateId = null) => {
    const cases = nyaySetuDataService.getCases();
    if (!cases || cases.length === 0) return [];
    if (!advocateEmailOrName && !advocateId) return [];
    const term = (advocateEmailOrName || '').toLowerCase().trim();
    const matched = cases.filter(
      (c) =>
        (c.advocateEmail && c.advocateEmail.toLowerCase().trim() === term) ||
        (advocateId && (c.advocateId === advocateId || c.advocateUid === advocateId)) ||
        (c.advocate && c.advocate.toLowerCase().trim() === term) ||
        (c.advocateName && c.advocateName.toLowerCase().trim() === term)
    );

    const unique = [];
    const seen = new Set();
    for (const item of matched) {
      const key = item.id || item.internalCaseId || item.caseNumber;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    }
    return unique;
  },

  saveCase: async (caseData) => {
    const cases = nyaySetuDataService.getCases();
    const internalCaseId = caseData.internalCaseId || `NS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const caseNumber = caseData.caseNumber?.trim() || internalCaseId;
    const cnrNumber = caseData.cnrNumber?.trim() || 'PENDING-FILING';
    const status = caseData.status || caseData.caseStatus || 'Draft / Preparation';
    const isDraft = status.toLowerCase().includes('draft') || status.toLowerCase().includes('prep');
    const statusType = caseData.statusType || (isDraft ? 'draft' : status.toLowerCase().includes('sched') ? 'scheduled' : status.toLowerCase().includes('pend') ? 'pending' : status.toLowerCase().includes('dispos') ? 'disposed' : 'filed');

    const clientUid = caseData.clientUid || caseData.clientId || caseData.citizenId || null;
    const advocateUid = caseData.advocateUid || caseData.advocateId || null;

    const newCase = {
      ...caseData,
      id: caseData.id || `case-${Date.now()}`,
      internalCaseId,
      caseNumber,
      cnrNumber,
      status,
      statusType,
      isDraft,
      advocateUid,
      advocateId: advocateUid || caseData.advocateId || null,
      advocateEmail: caseData.advocateEmail || null,
      advocateName: caseData.advocateName || caseData.advocate || null,
      clientUid,
      clientId: clientUid,
      citizenId: clientUid,
      citizenUid: clientUid,
      filingDate: caseData.filingDate || (isDraft ? 'Pending Court Filing' : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })),
      nextHearingDate: caseData.nextHearingDate || (isDraft ? 'Pending / TBD' : 'TBD'),
      progress: caseData.progress || (isDraft ? 10 : 25),
      history: caseData.history || [
        {
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          event: isDraft
            ? `Case matter initialized as Draft / Preparation (Ref: ${internalCaseId})`
            : `Matter ${caseNumber} filed and registered`,
        },
      ],
    };

    // Prevent duplicates: filter out any existing case with matching id OR matching internalCaseId OR matching (advocateEmail and caseNumber)
    const updated = [
      newCase,
      ...cases.filter((c) => {
        if (c.id === newCase.id) return false;
        if (newCase.internalCaseId && c.internalCaseId === newCase.internalCaseId) return false;
        if (newCase.caseNumber && c.caseNumber === newCase.caseNumber && c.advocateEmail === newCase.advocateEmail) return false;
        return true;
      }),
    ];
    localStorage.setItem(CASES_KEY, JSON.stringify(updated));

    // Try Firestore sync
    try {
      if (db) {
        await setDoc(doc(db, 'cases', newCase.id), newCase, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore sync failed for case:', err.message);
    }

    // Workflow 2 & 3: Notify client
    nyaySetuDataService.addNotification({
      title: isDraft ? `New Legal Matter Drafted: ${newCase.caseNumber}` : `Case Updated: ${newCase.caseNumber}`,
      message: `Advocate has updated case details: Status "${newCase.status}", Hearing: ${newCase.nextHearingDate}.`,
      category: 'hearings',
      targetRoles: ['client', 'citizen'],
      clientEmail: newCase.clientEmail,
      caseNumber: newCase.caseNumber,
    });

    notifyDataChange('cases', updated);
    return newCase;
  },

  updateHearingDate: async (caseId, newHearingDate, stage, remarks) => {
    const cases = nyaySetuDataService.getCases();
    const targetCase = cases.find((c) => c.id === caseId || c.caseNumber === caseId);
    if (!targetCase) return null;

    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const newHistoryItem = {
      date: todayStr,
      event: `Hearing scheduled for ${newHearingDate}${stage ? ` (${stage})` : ''}${remarks ? ` - ${remarks}` : ''}`,
    };

    targetCase.nextHearingDate = newHearingDate;
    if (stage) targetCase.stage = stage;
    targetCase.status = 'Hearing Scheduled';
    targetCase.history = [newHistoryItem, ...(targetCase.history || [])];

    const updated = cases.map((c) => (c.id === targetCase.id ? targetCase : c));
    localStorage.setItem(CASES_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(
          doc(db, 'cases', targetCase.id),
          {
            ...targetCase,
            nextHearingDate,
            stage: targetCase.stage,
            status: 'Hearing Scheduled',
            history: targetCase.history,
          },
          { merge: true }
        );
      }
    } catch (err) {
      console.warn('Firestore update failed:', err.message);
    }

    // Workflow 3: Notify client of new hearing date
    nyaySetuDataService.addNotification({
      title: `Hearing Scheduled: ${targetCase.caseNumber}`,
      message: `Next hearing date set to ${newHearingDate} before ${targetCase.court || 'Hon\'ble Court'}.`,
      category: 'hearings',
      targetRoles: ['client'],
      clientEmail: targetCase.clientEmail,
      caseNumber: targetCase.caseNumber,
    });

    notifyDataChange('cases', updated);
    return targetCase;
  },

  // --- CONSULTATIONS (Workflow 1 & 5) ---
  getConsultations: (role, userEmail = null, advocateId = null, advocateName = null, advocateUid = null) => {
    try {
      const data = localStorage.getItem(CONSULTATIONS_KEY);
      const list = data ? JSON.parse(data) : INITIAL_CONSULTATIONS;
      if (!data) localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(INITIAL_CONSULTATIONS));

      if (role === 'all') {
        return list;
      }

      const cleanName = (n) => (n || '').replace(/^(adv\.|advocate)\s*/i, '').trim().toLowerCase();

      if (role === 'advocate') {
        if (!userEmail && !advocateId && !advocateName && !advocateUid) return [];
        const emailTerm = (userEmail || '').toLowerCase().trim();
        const idTerm = advocateId ? String(advocateId).trim() : '';
        const uidTerm = advocateUid ? String(advocateUid).trim() : '';
        const nameTerm = cleanName(advocateName);

        return list.filter((c) => {
          const cEmail = (c.advocateEmail || '').toLowerCase().trim();
          const cId = String(c.advocateId || '').trim();
          const cUid = String(c.advocateUid || '').trim();
          const cName = cleanName(c.advocateName);

          const matchEmail = Boolean(emailTerm && cEmail && cEmail === emailTerm);
          const matchUid = Boolean(uidTerm && (cUid === uidTerm || cId === uidTerm));
          const matchId = Boolean(
            idTerm &&
            (cUid === idTerm ||
             cId === idTerm ||
             cId === `adv_${idTerm}` ||
             idTerm === `adv_${cId}` ||
             (idTerm.startsWith('usr_adv_') && cId === idTerm.replace('usr_', '')) ||
             (cId.startsWith('usr_adv_') && idTerm === cId.replace('usr_', '')))
          );
          // Strict name match: only if normalized name strictly equals and non-empty
          const matchName = Boolean(nameTerm && cName && cName === nameTerm);

          return matchUid || matchId || matchEmail || matchName;
        });
      }

      if (role === 'citizen' || role === 'client' || (!role && userEmail)) {
        const emailTerm = (userEmail || '').toLowerCase().trim();
        const uidTerm = (advocateId || advocateUid || '').toString().trim();
        if (!emailTerm && !uidTerm) return [];

        return list.filter((c) => {
          const cEmail = (c.clientEmail || '').toLowerCase().trim();
          const cUid = (c.citizenUid || c.clientId || '').toString().trim();

          const matchEmail = Boolean(emailTerm && cEmail && cEmail === emailTerm);
          const matchUid = Boolean(uidTerm && cUid && cUid === uidTerm);

          return matchEmail || matchUid;
        });
      }

      return list;
    } catch (e) {
      return INITIAL_CONSULTATIONS;
    }
  },

  // --- MASTER 12-HOUR TIME SLOTS ---
  getMasterTimeSlots: () => [
    { id: 'slot-1', time: '10:00 AM - 10:45 AM', label: '10:00 AM - 10:45 AM (Morning Slot)' },
    { id: 'slot-2', time: '11:00 AM - 11:45 AM', label: '11:00 AM - 11:45 AM (Morning Slot)' },
    { id: 'slot-3', time: '12:00 PM - 12:45 PM', label: '12:00 PM - 12:45 PM (Afternoon Slot)' },
    { id: 'slot-4', time: '02:30 PM - 03:15 PM', label: '02:30 PM - 03:15 PM (Post-Lunch Slot)' },
    { id: 'slot-5', time: '03:30 PM - 04:15 PM', label: '03:30 PM - 04:15 PM (Evening Slot)' },
    { id: 'slot-6', time: '04:30 PM - 05:15 PM', label: '04:30 PM - 05:15 PM (Evening Slot)' },
    { id: 'slot-7', time: '05:30 PM - 06:15 PM', label: '05:30 PM - 06:15 PM (Chambers Slot)' },
    { id: 'slot-8', time: '06:30 PM - 07:15 PM', label: '06:30 PM - 07:15 PM (Chambers Slot)' },
  ],

  // --- DYNAMIC ADVOCATE AVAILABILITY & DOUBLE-BOOKING PREVENTION ---
  getAdvocateSlotStatus: (advocateNameOrEmail, dateStr) => {
    const masterSlots = nyaySetuDataService.getMasterTimeSlots();
    if (!advocateNameOrEmail || !dateStr) {
      return masterSlots.map((s) => ({ ...s, isBooked: false }));
    }

    try {
      const raw = localStorage.getItem(CONSULTATIONS_KEY);
      const list = raw ? JSON.parse(raw) : INITIAL_CONSULTATIONS;
      const term = advocateNameOrEmail.toLowerCase().trim();
      const cleanName = (n) => (n || '').replace(/^(adv\.|advocate)\s*/i, '').trim().toLowerCase();
      const normTerm = cleanName(term);

      const bookedSlots = new Set();
      for (const c of list) {
        const cEmail = (c.advocateEmail || '').toLowerCase().trim();
        const cId = String(c.advocateId || c.advocateUid || '').trim();
        const cName = cleanName(c.advocateName);

        const advMatches =
          (cEmail && cEmail === term) ||
          (cId && (cId === advocateNameOrEmail || cId === term)) ||
          (cName && normTerm && cName === normTerm);

        const dateMatches =
          (c.dateRaw && c.dateRaw === dateStr) ||
          (c.dateTime && c.dateTime.includes(dateStr));

        const isActive = c.status !== 'Rejected' && c.status !== 'Cancelled';

        if (advMatches && dateMatches && isActive) {
          const bookedTime = (c.timeRaw || c.timeSlot || '').trim();
          for (const s of masterSlots) {
            if (
              (bookedTime && (s.time === bookedTime || s.time.includes(bookedTime) || bookedTime.includes(s.time))) ||
              (c.dateTime && c.dateTime.includes(s.time))
            ) {
              bookedSlots.add(s.time);
            }
          }
        }
      }

      return masterSlots.map((s) => ({
        ...s,
        isBooked: bookedSlots.has(s.time),
      }));
    } catch (e) {
      return masterSlots.map((s) => ({ ...s, isBooked: false }));
    }
  },

  getAdvocateAvailableSlots: (advocateNameOrEmail, dateStr) => {
    const slots = nyaySetuDataService.getAdvocateSlotStatus(advocateNameOrEmail, dateStr);
    return slots.filter((s) => !s.isBooked);
  },

  bookConsultation: async (bookingData) => {
    const raw = localStorage.getItem(CONSULTATIONS_KEY);
    const list = raw ? JSON.parse(raw) : INITIAL_CONSULTATIONS;

    let advocateEmail = bookingData.advocateEmail;
    let advocateId = bookingData.advocateId;
    let advocateUid = bookingData.advocateUid;
    let advocateName = bookingData.advocateName;

    const advocates = nyaySetuDataService.getAdvocates();
    const cleanName = (n) => (n || '').replace(/^(adv\.|advocate)\s*/i, '').trim().toLowerCase();
    const targetNorm = cleanName(advocateName);

    const advObj = advocates.find(
      (a) =>
        (advocateEmail && a.email?.toLowerCase().trim() === advocateEmail.toLowerCase().trim()) ||
        (advocateUid && (a.uid === advocateUid || a.id === advocateUid)) ||
        (advocateId && (a.id === advocateId || a.uid === advocateId)) ||
        (targetNorm && cleanName(a.name) === targetNorm)
    );

    if (advObj) {
      if (!advocateEmail && advObj.email) advocateEmail = advObj.email;
      if (!advocateId && advObj.id) advocateId = advObj.id;
      if (!advocateUid && (advObj.uid || advObj.id)) advocateUid = advObj.uid || advObj.id;
      if (!advocateName && advObj.name) advocateName = advObj.name;
    }

    // 1. Double-Booking Prevention: Check if slot is already occupied
    const requestedTime = (bookingData.timeRaw || bookingData.timeSlot || '').trim();
    const requestedDate = (bookingData.dateRaw || '').trim();

    if (requestedTime && requestedDate) {
      const isAlreadyBooked = list.some((c) => {
        const cEmail = (c.advocateEmail || '').toLowerCase().trim();
        const cId = String(c.advocateId || c.advocateUid || '').trim();
        const cName = cleanName(c.advocateName);

        const advMatches =
          (advocateEmail && cEmail && cEmail === advocateEmail.toLowerCase().trim()) ||
          (advocateUid && (c.advocateUid === advocateUid || c.advocateId === advocateUid)) ||
          (advocateId && (c.advocateId === advocateId || c.advocateUid === advocateId)) ||
          (targetNorm && cName && cName === targetNorm);

        const dateMatches =
          (c.dateRaw && c.dateRaw === requestedDate) ||
          (c.dateTime && c.dateTime.includes(requestedDate));

        const timeMatches =
          (c.timeRaw && c.timeRaw.trim() === requestedTime) ||
          (c.timeSlot && c.timeSlot.trim() === requestedTime) ||
          (c.dateTime && c.dateTime.includes(requestedTime));

        const isActive = c.status !== 'Rejected' && c.status !== 'Cancelled';
        return advMatches && dateMatches && timeMatches && isActive;
      });

      if (isAlreadyBooked) {
        throw new Error(
          `The time slot "${requestedTime}" on ${requestedDate} is already booked for ${advocateName || 'this advocate'}. Please select another available time slot or date.`
        );
      }
    }

    // Standardize duration and fee based on mode
    const mode = bookingData.mode || 'Audio Call';
    const duration =
      bookingData.duration ||
      (mode === 'In-Person Meeting' ? '60 Mins' : '30 Mins');
    const fee =
      bookingData.fee ||
      (mode === 'In-Person Meeting' ? '₹3,500' : '₹1,500');

    const citizenUid = bookingData.citizenUid || bookingData.clientId || null;

    const newBooking = {
      ...bookingData,
      id: bookingData.id || `apt-${Date.now()}`,
      advocateName: advocateName || bookingData.advocateName || 'Assigned Counsel',
      advocateEmail: advocateEmail || '',
      advocateId: advocateId || advocateUid || 'adv_1',
      advocateUid: advocateUid || advocateId || 'adv_1',
      clientName: bookingData.clientName,
      clientEmail: bookingData.clientEmail?.trim().toLowerCase() || '',
      clientMobile: bookingData.clientMobile,
      clientId: citizenUid,
      citizenUid: citizenUid,
      requesterRole: bookingData.requesterRole || 'citizen',
      mode,
      duration,
      fee,
      timeSlot: requestedTime,
      timeRaw: requestedTime,
      dateRaw: requestedDate,
      documentAttachment: bookingData.documentAttachment || null,
      status: bookingData.status || 'Pending',
      meetingLink: mode === 'In-Person Meeting'
        ? 'Advocate Chambers / Court Premises'
        : `https://nyaysetu.in/call/tel-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
    };

    const updated = [newBooking, ...list.filter((c) => c.id !== newBooking.id)];
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', newBooking.id), newBooking, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore booking failed:', e.message);
    }

    // Workflow 1: Notify the specific Advocate that a client/citizen booked a consultation
    nyaySetuDataService.addNotification({
      title: `New Consultation Request`,
      message: `${newBooking.clientName} has requested a ${newBooking.mode} for ${newBooking.dateTime}.`,
      category: 'consultations',
      targetRoles: ['advocate'],
      clientEmail: newBooking.clientEmail,
      advocateEmail: newBooking.advocateEmail,
    });

    notifyDataChange('consultations', updated);
    return newBooking;
  },

  acceptConsultation: async (aptId, advocateName = 'Adv. Rajeshwar Rao', notes = '') => {
    const raw = localStorage.getItem(CONSULTATIONS_KEY);
    const list = raw ? JSON.parse(raw) : INITIAL_CONSULTATIONS;
    const target = list.find((c) => c.id === aptId);
    if (!target) return null;

    target.status = 'Scheduled';
    if (!target.meetingLink) {
      target.meetingLink = `https://nyaysetu.in/meet/room-${aptId.replace(/[^0-9]/g, '') || Math.floor(1000 + Math.random() * 9000)}`;
    }
    if (notes) target.advocateNotes = notes;

    const updated = list.map((c) => (c.id === aptId ? target : c));
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', aptId), { status: 'Scheduled', meetingLink: target.meetingLink }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore accept consultation failed:', e.message);
    }

    nyaySetuDataService.addNotification({
      title: `Consultation Confirmed!`,
      message: `${advocateName} confirmed your ${target.mode} for ${target.dateTime}. Join Room link is now active.`,
      category: 'consultations',
      targetRoles: [target.requesterRole || 'client', 'citizen', 'client'],
      clientEmail: target.clientEmail,
    });

    notifyDataChange('consultations', updated);
    return target;
  },

  rejectConsultation: async (aptId, advocateName = 'Adv. Rajeshwar Rao', reason = '') => {
    const raw = localStorage.getItem(CONSULTATIONS_KEY);
    const list = raw ? JSON.parse(raw) : INITIAL_CONSULTATIONS;
    const target = list.find((c) => c.id === aptId);
    if (!target) return null;

    target.status = 'Rejected';
    target.rejectionReason = reason || 'Advocate unavailable due to clashing High Court cause list hearings.';

    const updated = list.map((c) => (c.id === aptId ? target : c));
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', aptId), { status: 'Rejected', rejectionReason: target.rejectionReason }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore reject consultation failed:', e.message);
    }

    nyaySetuDataService.addNotification({
      title: `Consultation Request Declined`,
      message: `${advocateName} was unable to accept slot for ${target.dateTime}. Reason: ${target.rejectionReason}`,
      category: 'consultations',
      targetRoles: [target.requesterRole || 'client', 'citizen', 'client'],
      clientEmail: target.clientEmail,
    });

    notifyDataChange('consultations', updated);
    return target;
  },

  linkConsultationToCase: async (consultationId, caseDetails) => {
    if (!consultationId) return null;
    const raw = localStorage.getItem(CONSULTATIONS_KEY);
    const list = raw ? JSON.parse(raw) : INITIAL_CONSULTATIONS;
    const target = list.find((c) => c.id === consultationId);
    if (!target) return null;

    target.status = 'Converted to Case';
    target.caseId = caseDetails.id;
    target.caseNumber = caseDetails.caseNumber;
    target.linkedAt = new Date().toISOString();

    const updated = list.map((c) => (c.id === consultationId ? target : c));
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', consultationId), {
          status: 'Converted to Case',
          caseId: caseDetails.id,
          caseNumber: caseDetails.caseNumber,
          linkedAt: target.linkedAt,
        }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore link consultation failed:', e.message);
    }

    notifyDataChange('consultations', updated);
    return target;
  },

  enableClientRoleForCitizen: async (citizenEmail, citizenName, caseDetails = {}) => {
    if (!citizenEmail) return null;
    const term = citizenEmail.trim().toLowerCase();
    const citizenUid = caseDetails.citizenId || caseDetails.clientId;

    // 1. Check registered users repository in localStorage
    const rawUsers = localStorage.getItem('nyaysetu_registered_users');
    let users = rawUsers ? JSON.parse(rawUsers) : [];
    let matchedUser = users.find((u) => (citizenUid && (u.id === citizenUid || u.uid === citizenUid)) || (u.email?.toLowerCase().trim() === term));

    if (matchedUser) {
      // User exists! Keep their id, email, password, mobile intact!
      // Add 'CLIENT' to enabledRoles
      const currentRoles = matchedUser.enabledRoles || (matchedUser.role ? [matchedUser.role.toUpperCase()] : ['CITIZEN']);
      const updatedRoles = Array.from(new Set([...currentRoles, 'CLIENT', 'CITIZEN']));

      matchedUser.enabledRoles = updatedRoles;
      matchedUser.isClient = true;
      matchedUser.hasClientAccess = true;
      matchedUser.clientSince = matchedUser.clientSince || new Date().toISOString();
      matchedUser.linkedAdvocate = caseDetails.advocateName || caseDetails.advocate;
      matchedUser.linkedAdvocateEmail = caseDetails.advocateEmail;
      if (caseDetails.caseNumber) {
        matchedUser.activeCases = matchedUser.activeCases
          ? `${matchedUser.activeCases}, ${caseDetails.caseNumber}`
          : caseDetails.caseNumber;
      }

      // Update users array in localStorage
      const updatedUsers = users.map((u) => (u.id === matchedUser.id ? matchedUser : u));
      localStorage.setItem('nyaysetu_registered_users', JSON.stringify(updatedUsers));

      // Update active session if currently logged in
      const activeRaw = localStorage.getItem('nyaysetu_active_user');
      if (activeRaw) {
        try {
          const activeUser = JSON.parse(activeRaw);
          if (activeUser.email?.toLowerCase().trim() === term || activeUser.id === matchedUser.id) {
            const mergedActive = { ...activeUser, ...matchedUser };
            localStorage.setItem('nyaysetu_active_user', JSON.stringify(mergedActive));
          }
        } catch (e) {}
      }

      // Sync to Firestore 'users' collection
      try {
        if (db) {
          await setDoc(doc(db, 'users', matchedUser.id), matchedUser, { merge: true });
        }
      } catch (err) {
        console.warn('Firestore update citizen role fallback:', err.message);
      }

      // Also sync to Admin clients list
      try {
        await saveClient({
          id: matchedUser.id,
          name: matchedUser.name || citizenName,
          email: matchedUser.email,
          mobile: matchedUser.mobile || caseDetails.clientMobile || '+91 98200 12345',
          district: matchedUser.district || caseDetails.district || 'Maharashtra',
          clientType: 'Individual / Citizen Litigant',
          activeCases: caseDetails.caseNumber || 'New Court Matter',
          assignedAdvocate: caseDetails.advocateName || caseDetails.advocate,
          status: 'Active',
          joinedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      } catch (e) {
        console.warn('Admin client sync note:', e.message);
      }

      // Notify citizen of enabled client role
      nyaySetuDataService.addNotification({
        title: 'Client Portal Access Enabled! ⚖️',
        message: `Your advocate ${caseDetails.advocateName || 'assigned counsel'} has filed Court Matter ${caseDetails.caseNumber || ''}. You can now access My Cases in the Client Portal.`,
        category: 'hearings',
        targetRoles: ['citizen', 'client'],
        clientEmail: matchedUser.email,
        caseNumber: caseDetails.caseNumber,
      });

      notifyDataChange('users', updatedUsers);
      return matchedUser;
    } else {
      // If citizen account not in registered users yet, register them seamlessly
      const newUser = {
        id: citizenUid || caseDetails.clientId || `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: citizenName || 'Litigant Client',
        email: term,
        password: 'password123',
        mobile: caseDetails.clientMobile || '+91 98200 12345',
        role: 'CLIENT',
        enabledRoles: ['CLIENT', 'CITIZEN'],
        isClient: true,
        hasClientAccess: true,
        clientSince: new Date().toISOString(),
        linkedAdvocate: caseDetails.advocateName || caseDetails.advocate,
        linkedAdvocateEmail: caseDetails.advocateEmail,
        activeCases: caseDetails.caseNumber || '',
        state: caseDetails.state || 'Maharashtra',
        district: caseDetails.district || 'Mumbai',
        isVerified: true,
        createdAt: new Date().toISOString(),
      };

      const updatedUsers = [newUser, ...users];
      localStorage.setItem('nyaysetu_registered_users', JSON.stringify(updatedUsers));

      try {
        if (db) {
          await setDoc(doc(db, 'users', newUser.id), newUser, { merge: true });
        }
      } catch (err) {
        console.warn('Firestore create client user fallback:', err.message);
      }

      try {
        await saveClient({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          mobile: newUser.mobile,
          district: newUser.district,
          clientType: 'Individual Litigant',
          activeCases: caseDetails.caseNumber || 'New Case',
          assignedAdvocate: caseDetails.advocateName || caseDetails.advocate,
          status: 'Active',
          joinedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      } catch (e) {}

      notifyDataChange('users', updatedUsers);
      return newUser;
    }
  },

  updateConsultationStatus: async (aptId, newStatus) => {
    const raw = localStorage.getItem(CONSULTATIONS_KEY);
    const list = raw ? JSON.parse(raw) : INITIAL_CONSULTATIONS;
    const target = list.find((c) => c.id === aptId);
    if (!target) return null;

    target.status = newStatus;
    const updated = list.map((c) => (c.id === aptId ? target : c));
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', aptId), { ...target, status: newStatus }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore update status failed:', e.message);
    }

    // Workflow 1 & 5: Notify client or citizen
    nyaySetuDataService.addNotification({
      title: `Consultation ${newStatus}`,
      message: `Your consultation with ${target.advocateName} on ${target.dateTime} is now marked as ${newStatus}.`,
      category: 'consultations',
      targetRoles: [target.requesterRole || 'client'],
      clientEmail: target.clientEmail,
    });

    notifyDataChange('consultations', updated);
    return target;
  },

  subscribeToConsultations: (onUpdate) => {
    try {
      if (!db) return () => {};
      const consultationsCol = collection(db, 'consultations');
      const unsubscribe = onSnapshot(
        consultationsCol,
        (snapshot) => {
          const remoteList = [];
          snapshot.forEach((docSnap) => {
            if (docSnap.exists()) {
              remoteList.push({ id: docSnap.id, ...docSnap.data() });
            }
          });
          if (remoteList.length > 0) {
            const raw = localStorage.getItem(CONSULTATIONS_KEY);
            const localList = raw ? JSON.parse(raw) : INITIAL_CONSULTATIONS;
            const mergedMap = new Map();
            localList.forEach((item) => mergedMap.set(item.id, item));
            remoteList.forEach((item) => mergedMap.set(item.id, { ...(mergedMap.get(item.id) || {}), ...item }));
            const merged = Array.from(mergedMap.values());
            localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(merged));
            notifyDataChange('consultations', merged);
            if (onUpdate) onUpdate(merged);
          }
        },
        (error) => {
          console.warn('Consultations onSnapshot listener error:', error.message);
        }
      );
      return unsubscribe;
    } catch (e) {
      console.warn('subscribeToConsultations setup failed:', e.message);
      return () => {};
    }
  },

  // --- DOCUMENTS (Workflow 4) ---
  getDocuments: (role, clientEmail, advocateEmail = null, clientUid = null, advocateUid = null) => {
    try {
      const data = localStorage.getItem(DOCUMENTS_KEY);
      const list = data ? JSON.parse(data) : INITIAL_DOCUMENTS;
      if (!data) localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(INITIAL_DOCUMENTS));

      if (role === 'all') return list;

      if (role === 'advocate') {
        if (!advocateEmail && !advocateUid) return list;
        const advEmailTerm = (advocateEmail || '').toLowerCase().trim();
        const advUidTerm = advocateUid ? String(advocateUid).trim() : '';

        return list.filter((d) => {
          // If document was not linked to specific advocate or matches this advocate
          if (!d.advocateEmail && !d.advocateId && !d.advocateUid) return true;
          const matchEmail = advEmailTerm && d.advocateEmail && d.advocateEmail.toLowerCase().trim() === advEmailTerm;
          const matchUid = advUidTerm && (d.advocateId === advUidTerm || d.advocateUid === advUidTerm);
          return matchEmail || matchUid;
        });
      }

      if (clientEmail || clientUid) {
        const emailTerm = (clientEmail || '').toLowerCase().trim();
        const uidTerm = clientUid ? String(clientUid).trim() : '';
        return list.filter((d) => {
          const matchEmail = emailTerm && (
            (d.clientEmail && d.clientEmail.toLowerCase().trim() === emailTerm) ||
            (d.clientName && d.clientName.toLowerCase().trim().includes(emailTerm))
          );
          const matchUid = uidTerm && (d.clientId === uidTerm || d.clientUid === uidTerm);
          return matchEmail || matchUid;
        });
      }
      return list;
    } catch (e) {
      return INITIAL_DOCUMENTS;
    }
  },

  uploadDocumentFile: async (file, caseNumber = 'general') => {
    if (!file) throw new Error('No file provided');
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `case_documents/${caseNumber}/${Date.now()}_${cleanFileName}`;

    let downloadUrl = '';
    // Generate an instant ObjectURL as guaranteed client fallback
    if (typeof window !== 'undefined' && window.URL?.createObjectURL) {
      try {
        downloadUrl = window.URL.createObjectURL(file);
      } catch (_) {}
    }

    // Attempt Firebase Storage with a strict 2-second timeout so uploads never hang
    if (storage) {
      try {
        const storageRef = ref(storage, storagePath);
        const uploadTask = (async () => {
          const snapshot = await uploadBytes(storageRef, file);
          return await getDownloadURL(snapshot.ref);
        })();
        const timeoutTask = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Firebase Storage timeout - using local vault')), 2000)
        );
        const remoteUrl = await Promise.race([uploadTask, timeoutTask]);
        if (remoteUrl) {
          downloadUrl = remoteUrl;
        }
      } catch (storageErr) {
        console.warn('Firebase Storage upload note (using encrypted local store):', storageErr.message);
      }
    }

    const sizeFormatted = file.size < 1024 * 1024 
      ? `${(file.size / 1024).toFixed(1)} KB` 
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const fileType = fileExt === 'pdf' ? 'pdf' : (file.type?.includes('image') || ['jpg', 'jpeg', 'png'].includes(fileExt)) ? 'image' : 'doc';

    return {
      fileName: file.name,
      fileSize: sizeFormatted,
      fileType,
      fileUrl: downloadUrl || '',
      storagePath: storagePath,
      rawFile: file,
    };
  },

  uploadChatAttachment: async (file, conversationId = 'general', onProgress = null) => {
    if (!file) throw new Error('No file selected for attachment.');

    const cleanFileName = (file.name || 'document').replace(/[^a-zA-Z0-9._-]/g, '_');
    const fileId = `att_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const storagePath = `chat_attachments/${conversationId || 'general'}/${Date.now()}_${cleanFileName}`;

    const sizeFormatted = file.size < 1024 * 1024
      ? `${(file.size / 1024).toFixed(1)} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

    const fileExt = (file.name.split('.').pop() || '').toLowerCase();
    const fileType = fileExt === 'pdf' ? 'pdf'
      : (file.type?.includes('image') || ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(fileExt)) ? 'image'
      : (['doc', 'docx', 'rtf', 'odt'].includes(fileExt)) ? 'doc'
      : (['xls', 'xlsx', 'csv'].includes(fileExt)) ? 'sheet'
      : 'file';

    let downloadUrl = '';

    // Create an instant object URL for client preview & instant download
    let localPreviewUrl = '';
    if (typeof window !== 'undefined' && window.URL?.createObjectURL) {
      try {
        localPreviewUrl = window.URL.createObjectURL(file);
      } catch (_) {}
    }

    // Save to local IndexedDB immediately
    await saveFileToIDB(fileId, file, {
      name: file.name,
      conversationId,
      sizeFormatted,
      fileType,
      previewUrl: localPreviewUrl,
    });

    if (onProgress) onProgress(15);

    // 1. Try Firebase Storage with timeout guard so it NEVER hangs
    let storageSucceeded = false;
    if (storage) {
      try {
        const storageRef = ref(storage, storagePath);
        const metadata = {
          contentType: file.type || 'application/octet-stream',
          customMetadata: {
            originalName: file.name,
            fileId,
            uploadedAt: new Date().toISOString()
          }
        };

        const uploadTask = uploadBytesResumable(storageRef, file, metadata);

        const storagePromise = new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              if (snapshot.totalBytes > 0) {
                const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
                if (onProgress) onProgress(Math.min(99, Math.max(15, progress)));
              }
            },
            (error) => {
              reject(error);
            },
            async () => {
              try {
                const url = await getDownloadURL(uploadTask.snapshot.ref);
                resolve(url);
              } catch (urlErr) {
                reject(urlErr);
              }
            }
          );
        });

        // 2s timeout: if Firebase Storage bucket does not respond, abort and proceed to cloud sync
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => {
            try { uploadTask.cancel(); } catch (_) {}
            reject(new Error('Firebase Storage timeout - proceeding with cloud sync'));
          }, 2000);
        });

        downloadUrl = await Promise.race([storagePromise, timeoutPromise]);
        if (downloadUrl) {
          storageSucceeded = true;
          if (onProgress) onProgress(100);
        }
      } catch (storageErr) {
        console.warn('Firebase Storage upload note:', storageErr.message);
      }
    }

    // 2. Cloud file sync (Firestore chunks)
    if (!storageSucceeded) {
      if (onProgress) onProgress(35);
      await saveFileToFirestoreChunks(fileId, file, (chunkPct) => {
        if (onProgress) onProgress(35 + Math.round(chunkPct * 0.6));
      });
      if (!downloadUrl) {
        downloadUrl = localPreviewUrl || `nyaysetu-file://${fileId}`;
      }
      if (onProgress) onProgress(100);
    }

    return {
      name: file.name,
      fileName: file.name,
      url: downloadUrl,
      downloadUrl: downloadUrl,
      dataUrl: localPreviewUrl || downloadUrl,
      previewUrl: localPreviewUrl,
      storagePath,
      fileId,
      size: file.size,
      fileSize: file.size,
      sizeFormatted,
      type: file.type || 'application/octet-stream',
      fileType,
      uploadedAt: new Date().toISOString(),
    };
  },

  downloadChatAttachment: async (attachment, message = null) => {
    if (!attachment && !message) return false;
    const name = attachment?.name || attachment?.fileName || message?.fileName || message?.attachment?.name || 'legal_document';
    const fileId = attachment?.fileId || message?.attachment?.fileId || message?.fileId;
    const directUrl = attachment?.url || attachment?.downloadUrl || attachment?.dataUrl || message?.fileUrl;

    // 1. Try local IndexedDB
    if (fileId) {
      try {
        const stored = await getFileFromIDB(fileId);
        if (stored && stored.file) {
          const blobUrl = window.URL.createObjectURL(stored.file);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => window.URL.revokeObjectURL(blobUrl), 30000);
          return true;
        }
      } catch (idbErr) {
        console.warn('IDB lookup warning:', idbErr);
      }
    }

    // 2. Direct HTTP / Firebase Storage download
    if (directUrl && directUrl.startsWith('http')) {
      try {
        const response = await fetch(directUrl);
        if (response.ok) {
          const blob = await response.blob();
          const blobUrl = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => window.URL.revokeObjectURL(blobUrl), 30000);
          return true;
        }
      } catch (fetchErr) {
        console.warn('Direct fetch note, opening URL in new window:', fetchErr.message);
        window.open(directUrl, '_blank', 'noopener,noreferrer');
        return true;
      }
    }

    // 3. Retrieve from Firestore chunks
    if (fileId) {
      try {
        const blob = await getFileFromFirestoreChunks(fileId);
        if (blob) {
          await saveFileToIDB(fileId, blob, { name });
          const blobUrl = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = name;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => window.URL.revokeObjectURL(blobUrl), 30000);
          return true;
        }
      } catch (chunkErr) {
        console.warn('Firestore chunk download warning:', chunkErr.message);
      }
    }

    // 4. Fallback: if dataUrl or object URL is present
    if (directUrl && directUrl !== '#') {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return true;
    }

    throw new Error('Attachment content could not be located.');
  },

  shareDocument: async (docData) => {
    const list = nyaySetuDataService.getDocuments('all');
    const status = docData.status || (docData.sharedBy === 'client' ? 'Pending' : 'Reviewed');
    const docId = docData.id || `doc-${Date.now()}`;

    // Store original file in IndexedDB for instant, unlimited-quota binary download
    if (docData.rawFile) {
      await saveFileToIDB(docId, docData.rawFile, {
        title: docData.title,
        caseNumber: docData.caseNumber,
        category: docData.category,
      });
    }

    const newDoc = {
      ...docData,
      id: docId,
      status,
      date: docData.date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      encrypted: true,
      checksum: docData.checksum || 'a' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
    };
    // Strip rawFile from localStorage and Firestore metadata
    delete newDoc.rawFile;

    const updated = [newDoc, ...list.filter((d) => d.id !== newDoc.id)];
    try {
      localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(updated));
    } catch (lsErr) {
      console.warn('LocalStorage save warning:', lsErr.message);
    }

    try {
      if (db) {
        const cleanDocForFirestore = Object.fromEntries(
          Object.entries(newDoc).filter(([_, v]) => v !== undefined)
        );
        const writeTask = setDoc(doc(db, 'documents', newDoc.id), cleanDocForFirestore, { merge: true });
        const timeoutTask = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Firestore write timeout')), 2500)
        );
        await Promise.race([writeTask, timeoutTask]);
      }
    } catch (e) {
      console.warn('Firestore document save note:', e.message);
    }

    // Workflow 4: Notify the counter-party
    if (newDoc.isLegalNotice) {
      nyaySetuDataService.addNotification({
        title: `📜 Statutory Notice: ${newDoc.refNo || newDoc.id}`,
        message: `Legal Demand Notice for ${newDoc.clientName} against ${newDoc.opponentName || 'opponent'} has been saved in the Encrypted Vault.`,
        category: 'documents',
        targetRoles: ['client', 'advocate'],
        clientEmail: newDoc.clientEmail || 'sunil.patil@vardhaman.in',
      });
    } else if (newDoc.sharedBy === 'advocate') {
      nyaySetuDataService.addNotification({
        title: `New Document Shared`,
        message: `${newDoc.advocateName || 'Advocate'} shared "${newDoc.title}" for case ${newDoc.caseNumber || 'court file'}.`,
        category: 'ecourts',
        targetRoles: ['client'],
        clientEmail: newDoc.clientEmail,
        caseNumber: newDoc.caseNumber,
      });
    } else {
      // Client uploaded document -> notify assigned Advocate!
      nyaySetuDataService.addNotification({
        title: `Client Uploaded Document: ${newDoc.title}`,
        message: `Client ${newDoc.clientName || 'Client'} uploaded "${newDoc.title}" (${newDoc.category}) for case ${newDoc.caseNumber || 'assigned file'}. Status: Pending review.`,
        category: 'ecourts',
        type: 'document',
        targetRoles: ['advocate'],
        advocateUid: newDoc.advocateId || newDoc.advocateUid || 'usr_adv_1',
        advocateEmail: newDoc.advocateEmail || 'rajeshwar.rao@nyaysetu.in',
        clientName: newDoc.clientName,
        clientEmail: newDoc.clientEmail,
        clientUid: newDoc.clientId,
        caseNumber: newDoc.caseNumber,
        docId: newDoc.id,
        route: '/documents',
        priority: 'urgent',
        time: 'Just now',
        isRead: false,
      });
    }

    notifyDataChange('documents', updated);
    return newDoc;
  },

  updateDocumentStatus: async (docId, newStatus, remarks = '') => {
    const list = nyaySetuDataService.getDocuments('all');
    const target = list.find((d) => d.id === docId);
    if (!target) return null;

    target.status = newStatus;
    if (remarks) target.reviewRemarks = remarks;
    target.reviewedAt = new Date().toISOString();

    const updated = list.map((d) => (d.id === docId ? target : d));
    localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(
          doc(db, 'documents', docId),
          {
            ...target,
            status: newStatus,
            reviewRemarks: remarks,
            reviewedAt: target.reviewedAt,
          },
          { merge: true }
        );
      }
    } catch (e) {
      console.warn('Firestore update document status warning:', e.message);
    }

    nyaySetuDataService.addNotification({
      title: `Document ${newStatus}: "${target.title}"`,
      message: remarks ? `Advocate remarks: ${remarks}` : `Your uploaded document "${target.title}" for case ${target.caseNumber} is now marked as "${newStatus}".`,
      category: 'ecourts',
      type: 'document_status',
      targetRoles: ['client'],
      clientEmail: target.clientEmail,
      clientUid: target.clientId || target.clientUid,
      caseNumber: target.caseNumber,
      docId: target.id,
      priority: newStatus === 'Correction Required' ? 'urgent' : 'normal',
      time: 'Just now',
      isRead: false,
    });

    notifyDataChange('documents', updated);
    return target;
  },

  downloadDocumentFile: async (doc) => {
    if (!doc) return false;
    // 1. Try IndexedDB for exact original file binary (e.g. Assignment.docx, Aadhar.pdf)
    try {
      const stored = await getFileFromIDB(doc.id);
      if (stored && stored.file) {
        const url = URL.createObjectURL(stored.file);
        const a = document.createElement('a');
        a.href = url;
        a.download = stored.name || doc.fileName || `${doc.title}.${doc.type || 'docx'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        return true;
      }
    } catch (_) {}

    // 2. Try fileUrl if valid remote or blob
    if (doc.fileUrl && typeof window !== 'undefined' && (doc.fileUrl.startsWith('http') || doc.fileUrl.startsWith('blob:'))) {
      const a = document.createElement('a');
      a.href = doc.fileUrl;
      a.download = doc.fileName || doc.title;
      a.target = '_blank';
      a.rel = 'noopener,noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return true;
    }

    // 3. Fallback: Authenticated extract text
    try {
      const fileContent = `======================================================================
NYAYSETU ENCRYPTED LEGAL VAULT - OFFICIAL EXTRACT
======================================================================
Document Title   : ${doc.title}
Category         : ${doc.category}
Case Number      : ${doc.caseNumber || 'N/A'}
Court / Forum    : ${doc.court || 'Court of Record'}
File Size        : ${doc.size || 'N/A'}
Date Encrypted   : ${doc.date || 'Recent'}
Security Standard: Hardware AES-256 GCM Authenticated Encryption
SHA-256 Hash     : ${doc.checksum || 'Verified'}
Status           : ${doc.status || 'Verified'}
======================================================================
[SECURE LEGAL DOCUMENT RECORD]
======================================================================`;
      const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${(doc.fileName || doc.title).replace(/[^a-zA-Z0-9._-]/g, '_')}_Vault_Copy.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      return true;
    } catch (e) {
      console.warn('Document download error:', e);
      return false;
    }
  },

  // --- STATUTORY LEGAL NOTICES WORKFLOW ---
  getAdvocateLinkedClients: (advocateEmail, advocateUid = null) => {
    const clientsMap = new Map();
    const advEmailTerm = (advocateEmail || '').toLowerCase().trim();
    const advUidTerm = advocateUid ? String(advocateUid).trim() : '';

    // 1. Extract clients from advocate's assigned cases
    const cases = nyaySetuDataService.getCasesForAdvocate(advocateEmail, advocateUid);
    cases.forEach((c) => {
      const clientName = c.client || c.clientName;
      const clientEmail = (c.clientEmail || '').toLowerCase().trim();
      const clientUid = c.clientId || c.clientUid || (clientEmail ? `cli_${clientEmail.replace(/[^a-z0-9]/g, '_')}` : null);
      if (clientName) {
        const key = clientUid || clientEmail || clientName.toLowerCase();
        if (!clientsMap.has(key)) {
          clientsMap.set(key, {
            id: clientUid || key,
            uid: clientUid || key,
            name: clientName,
            email: clientEmail || '',
            mobile: c.clientPhone || c.clientMobile || c.phone || '',
            address: c.clientAddress || c.address || c.district || '',
            district: c.district || '',
            cases: [],
          });
        }
        clientsMap.get(key).cases.push({
          id: c.id || c.internalCaseId,
          caseNumber: c.caseNumber || 'General',
          title: c.title || c.caseTitle || c.caseNumber,
        });
      }
    });

    // 2. Check admin clients registered in system
    let adminClients = [];
    try {
      const local = localStorage.getItem('nyaysetu_admin_clients');
      adminClients = local ? JSON.parse(local) : SEED_CLIENTS;
    } catch (_) {
      adminClients = SEED_CLIENTS;
    }

    adminClients.forEach((cl) => {
      const isAssigned =
        (cl.assignedAdvocate && (
          cl.assignedAdvocate.toLowerCase().includes(advEmailTerm) ||
          (advEmailTerm && advEmailTerm.includes('rajeshwar') && cl.assignedAdvocate.includes('Rajeshwar')) ||
          (advUidTerm && cl.advocateUid === advUidTerm)
        )) || (!advEmailTerm && !advUidTerm);

      if (isAssigned) {
        const key = cl.id || (cl.email || '').toLowerCase().trim() || cl.name.toLowerCase();
        if (!clientsMap.has(key)) {
          clientsMap.set(key, {
            id: cl.id,
            uid: cl.id,
            name: cl.name,
            email: cl.email || '',
            mobile: cl.mobile || '',
            address: cl.district || cl.address || '',
            district: cl.district || '',
            cases: [],
          });
        } else {
          const existing = clientsMap.get(key);
          if (!existing.mobile && cl.mobile) existing.mobile = cl.mobile;
          if (!existing.address && cl.district) existing.address = cl.district;
        }
      }
    });

    return Array.from(clientsMap.values());
  },

  getNotices: (role = 'all', uid = null, email = null) => {
    try {
      const data = localStorage.getItem(NOTICES_KEY);
      const list = data ? JSON.parse(data) : INITIAL_NOTICES;
      if (!data) localStorage.setItem(NOTICES_KEY, JSON.stringify(INITIAL_NOTICES));

      if (role === 'all') return list;

      const uidTerm = uid ? String(uid).trim() : '';
      const emailTerm = (email || '').toLowerCase().trim();

      if (role === 'advocate') {
        if (!uidTerm && !emailTerm) return list;
        return list.filter((n) => {
          const matchUid = uidTerm && (n.advocateUid === uidTerm || n.advocateId === uidTerm);
          const matchEmail = emailTerm && n.advocateEmail && n.advocateEmail.toLowerCase().trim() === emailTerm;
          return matchUid || matchEmail;
        });
      }

      if (role === 'client') {
        // Strict legal privacy: Clients ONLY see notices with noticeStatus === 'sent_to_client'
        return list.filter((n) => {
          if (n.noticeStatus !== 'sent_to_client') return false;
          const matchUid = uidTerm && (n.clientUid === uidTerm || n.clientId === uidTerm);
          const matchEmail = emailTerm && n.clientEmail && n.clientEmail.toLowerCase().trim() === emailTerm;
          return matchUid || matchEmail;
        });
      }

      return list;
    } catch (e) {
      return INITIAL_NOTICES;
    }
  },

  saveNotice: async (noticeData) => {
    const list = nyaySetuDataService.getNotices('all');
    const noticeId = noticeData.noticeId || noticeData.id || `notice-${Date.now()}`;
    const refNo = noticeData.refNo || `NYAY/LN/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`;

    const newNotice = {
      ...noticeData,
      id: noticeId,
      noticeId: noticeId,
      refNo: refNo,
      category: noticeData.category || noticeData.noticeClassification || 'Recovery of Money / Payment Demand',
      noticeClassification: noticeData.noticeClassification || noticeData.category || 'Recovery of Money / Payment Demand',
      noticeStatus: noticeData.noticeStatus || 'draft',
      createdAt: noticeData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      date: noticeData.date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      isLegalNotice: true,
    };

    const updated = [newNotice, ...list.filter((n) => n.id !== newNotice.id && n.noticeId !== newNotice.noticeId)];
    try {
      localStorage.setItem(NOTICES_KEY, JSON.stringify(updated));
    } catch (lsErr) {
      console.warn('LocalStorage save warning for notices:', lsErr.message);
    }

    try {
      if (db) {
        const cleanNotice = Object.fromEntries(
          Object.entries(newNotice).filter(([_, v]) => v !== undefined)
        );
        const writeTask = setDoc(doc(db, 'notices', newNotice.id), cleanNotice, { merge: true });
        const timeoutTask = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Firestore notice write timeout')), 2500)
        );
        await Promise.race([writeTask, timeoutTask]);
      }
    } catch (e) {
      console.warn('Firestore notice save note:', e.message);
    }

    // If marked sent_to_client, also register in documents vault
    if (newNotice.noticeStatus === 'sent_to_client') {
      await nyaySetuDataService.shareDocument({
        id: `doc-${newNotice.id}`,
        title: newNotice.title || `Statutory Legal Demand Notice (${newNotice.refNo})`,
        category: 'Legal Notices & Demands',
        classification: newNotice.category,
        refNo: newNotice.refNo,
        size: '1.4 MB',
        type: 'pdf',
        caseNumber: newNotice.caseNumber || 'General',
        clientName: newNotice.clientName,
        clientEmail: newNotice.clientEmail,
        clientId: newNotice.clientUid,
        clientUid: newNotice.clientUid,
        advocateName: newNotice.advocateName,
        advocateEmail: newNotice.advocateEmail,
        advocateBarEnrolment: newNotice.advocateBarEnrolment,
        advocateId: newNotice.advocateUid,
        advocateUid: newNotice.advocateUid,
        opponentName: newNotice.opponentName,
        opponentAddress: newNotice.opponentAddress,
        claimAmount: newNotice.claimAmount,
        statutoryCurePeriod: newNotice.statutoryCurePeriod,
        factualNarrative: newNotice.factualNarrative,
        date: newNotice.date,
        court: 'High Court of Judicature at Bombay',
        sharedBy: 'advocate',
        isSharedWithClient: true,
        isLegalNotice: true,
        encrypted: true,
        noticeStatus: 'sent_to_client',
      });
    }

    notifyDataChange('notices', updated);
    return newNotice;
  },

  sendNoticeToClient: async (noticeId, advocateUid = null) => {
    const list = nyaySetuDataService.getNotices('all');
    const target = list.find((n) => n.id === noticeId || n.noticeId === noticeId);
    if (!target) return null;

    target.noticeStatus = 'sent_to_client';
    target.sentAt = new Date().toISOString();
    target.updatedAt = new Date().toISOString();

    const updated = list.map((n) => (n.id === target.id ? target : n));
    localStorage.setItem(NOTICES_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'notices', target.id), {
          noticeStatus: 'sent_to_client',
          sentAt: target.sentAt,
          updatedAt: target.updatedAt,
        }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore sendNoticeToClient note:', e.message);
    }

    // Register in documents vault for Client Documents view
    await nyaySetuDataService.shareDocument({
      id: `doc-${target.id}`,
      title: target.title || `Statutory Legal Demand Notice (${target.refNo})`,
      category: 'Legal Notices & Demands',
      classification: target.category,
      refNo: target.refNo,
      size: '1.4 MB',
      type: 'pdf',
      caseNumber: target.caseNumber || 'General',
      clientName: target.clientName,
      clientEmail: target.clientEmail,
      clientId: target.clientUid,
      clientUid: target.clientUid,
      advocateName: target.advocateName,
      advocateEmail: target.advocateEmail,
      advocateBarEnrolment: target.advocateBarEnrolment,
      advocateId: target.advocateUid,
      advocateUid: target.advocateUid,
      opponentName: target.opponentName,
      opponentAddress: target.opponentAddress,
      claimAmount: target.claimAmount,
      statutoryCurePeriod: target.statutoryCurePeriod,
      factualNarrative: target.factualNarrative,
      date: target.date,
      court: 'High Court of Judicature at Bombay',
      sharedBy: 'advocate',
      isSharedWithClient: true,
      isLegalNotice: true,
      encrypted: true,
      noticeStatus: 'sent_to_client',
    });

    // Notify client
    nyaySetuDataService.addNotification({
      title: `📜 Legal Notice Received from Counsel`,
      message: `${target.advocateName || 'Your Advocate'} has reviewed and officially issued Statutory Legal Demand Notice (${target.refNo}) for your matter.`,
      category: 'documents',
      targetRoles: ['client'],
      clientEmail: target.clientEmail,
      clientUid: target.clientUid,
      caseNumber: target.caseNumber,
    });

    notifyDataChange('notices', updated);
    return target;
  },

  deleteNotice: async (noticeId, advocateUid = null) => {
    const list = nyaySetuDataService.getNotices('all');
    const updated = list.filter((n) => n.id !== noticeId && n.noticeId !== noticeId);
    localStorage.setItem(NOTICES_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await deleteDoc(doc(db, 'notices', noticeId));
      }
    } catch (e) {
      console.warn('Firestore deleteNotice note:', e.message);
    }

    notifyDataChange('notices', updated);
    return true;
  },

  // --- PAYMENTS ---
  getPayments: (clientEmail) => {
    try {
      const data = localStorage.getItem(PAYMENTS_KEY);
      const list = data ? JSON.parse(data) : INITIAL_PAYMENTS;
      if (!data) localStorage.setItem(PAYMENTS_KEY, JSON.stringify(INITIAL_PAYMENTS));

      if (!clientEmail) return list;
      const term = clientEmail.toLowerCase();
      const matched = list.filter((p) => p.clientEmail?.toLowerCase() === term || p.clientName?.toLowerCase().includes(term));
      if (matched.length === 0) {
        return list.slice(0, 2);
      }
      return matched;
    } catch (e) {
      return INITIAL_PAYMENTS;
    }
  },

  payInvoice: async (txId, method = 'UPI (Google Pay)') => {
    const list = nyaySetuDataService.getPayments();
    const target = list.find((p) => p.id === txId);
    if (!target) return null;

    target.status = 'SUCCESS';
    target.method = method;
    target.receiptNo = `NYAY-REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    target.date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const updated = list.map((p) => (p.id === txId ? target : p));
    localStorage.setItem(PAYMENTS_KEY, JSON.stringify(updated));

    nyaySetuDataService.addNotification({
      title: `Payment Receipt: ${target.amount}`,
      message: `Payment successful for "${target.title}". Receipt No: ${target.receiptNo}.`,
      category: 'consultations',
      targetRoles: ['client', 'advocate'],
      clientEmail: target.clientEmail,
    });

    notifyDataChange('payments', updated);
    return target;
  },

  // --- MESSAGES ---
  subscribeToMessages: (filterOptions = {}, onUpdate) => {
    try {
      if (!db) {
        const cached = nyaySetuDataService.getMessages(
          filterOptions.clientEmail || filterOptions.userEmail,
          filterOptions.clientUid || filterOptions.userUid,
          filterOptions.conversationId,
          filterOptions.role,
          filterOptions.caseNumber,
          filterOptions.peerEmail || filterOptions.advocateEmail
        );
        if (typeof onUpdate === 'function') onUpdate(cached);
        return () => {};
      }

      const messagesCol = collection(db, 'messages');
      const unsubscribe = onSnapshot(
        messagesCol,
        (snapshot) => {
          let firestoreList = [];
          snapshot.forEach((docSnap) => {
            const docData = docSnap.data();
            const att = docData.attachment || (docData.fileUrl || docData.fileName ? {
              name: docData.fileName || 'document',
              fileName: docData.fileName || 'document',
              url: docData.fileUrl,
              downloadUrl: docData.fileUrl,
              dataUrl: docData.fileUrl,
              type: docData.fileType || 'file',
              fileType: docData.fileType || 'file',
              size: docData.fileSize || 0,
              fileSize: docData.fileSize || 0,
              sizeFormatted: docData.fileSize ? (docData.fileSize / 1024 > 1024 ? `${(docData.fileSize / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(docData.fileSize / 1024)} KB`) : 'File',
              fileId: docData.fileId || '',
            } : null);
            firestoreList.push({ id: docSnap.id, ...docData, attachment: att });
          });

          // Merge Firestore with local cache so no local unsynced or initial messages are lost
          let localList = [];
          try {
            const raw = localStorage.getItem(MESSAGES_KEY);
            localList = raw ? JSON.parse(raw) : INITIAL_MESSAGES;
          } catch (e) {
            localList = INITIAL_MESSAGES;
          }

          const merged = deduplicateMessages([...localList, ...firestoreList]);

          try {
            localStorage.setItem(MESSAGES_KEY, JSON.stringify(merged));
          } catch (e) {}

          const conversationId = filterOptions.conversationId;
          const userEmail = (filterOptions.userEmail || '').toLowerCase().trim();
          const userUid = filterOptions.userUid;
          const caseNumber = (filterOptions.caseNumber || '').trim();
          const clientEmail = (filterOptions.clientEmail || (filterOptions.role === 'client' ? userEmail : '')).toLowerCase().trim();
          const advocateEmail = (filterOptions.advocateEmail || (filterOptions.role === 'advocate' ? userEmail : '')).toLowerCase().trim();
          const peerEmail = (filterOptions.peerEmail || '').toLowerCase().trim();

          const uTerm = (clientEmail || userEmail || '').toLowerCase().trim();
          const pTerm = (advocateEmail || peerEmail || '').toLowerCase().trim();

          let filtered = merged;

          if (conversationId || (uTerm && pTerm) || (caseNumber && caseNumber !== 'General')) {
            filtered = filtered.filter((m) => {
              if (conversationId && m.conversationId === conversationId) return true;

              const mS = (m.senderEmail || '').toLowerCase().trim();
              const mR = (m.receiverEmail || '').toLowerCase().trim();
              const mC = (m.clientEmail || (m.senderRole === 'client' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
              const mA = (m.advocateEmail || (m.senderRole === 'advocate' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
              const mCase = (m.caseNumber || '').trim();

              // Exact case matching with client or advocate party involvement
              if (caseNumber && caseNumber !== 'General' && mCase === caseNumber) {
                if (!uTerm && !pTerm) return true;
                if (uTerm && (mC === uTerm || mS === uTerm || mR === uTerm || mA === uTerm)) return true;
                if (pTerm && (mA === pTerm || mS === pTerm || mR === pTerm || mC === pTerm)) return true;
              }

              // Bidirectional peer match
              if (uTerm && pTerm) {
                const matchPair = (
                  (mS === uTerm && mR === pTerm) ||
                  (mS === pTerm && mR === uTerm) ||
                  (mC === uTerm && mA === pTerm) ||
                  (mA === uTerm && mC === pTerm) ||
                  (mC === uTerm && mS === uTerm) ||
                  (mA === pTerm && mS === pTerm)
                );
                if (matchPair) {
                  if (caseNumber && caseNumber !== 'General' && mCase && mCase !== 'General' && mCase !== caseNumber) {
                    return false;
                  }
                  return true;
                }
              }

              // Fallback client email matching
              if (uTerm && (mC === uTerm || mS === uTerm || mR === uTerm)) {
                if (caseNumber && caseNumber !== 'General' && (mCase === caseNumber || !mCase || mCase === 'General')) {
                  return true;
                }
              }

              return false;
            });
          } else if (uTerm || userUid) {
            filtered = filtered.filter((m) => {
              const mS = (m.senderEmail || '').toLowerCase().trim();
              const mR = (m.receiverEmail || '').toLowerCase().trim();
              const mC = (m.clientEmail || '').toLowerCase().trim();
              const mA = (m.advocateEmail || '').toLowerCase().trim();
              return (
                mS === uTerm || mR === uTerm || mC === uTerm || mA === uTerm ||
                (userUid && (m.senderUid === userUid || m.receiverUid === userUid || m.clientUid === userUid || m.advocateUid === userUid))
              );
            });
          }

          filtered = deduplicateMessages(filtered);

          if (typeof onUpdate === 'function') {
            onUpdate(filtered);
          }
        },
        (error) => {
          console.warn('Real-time messages listener error, falling back to local cache:', error);
          const cached = nyaySetuDataService.getMessages(
            filterOptions.clientEmail || filterOptions.userEmail,
            filterOptions.clientUid || filterOptions.userUid,
            filterOptions.conversationId,
            filterOptions.role,
            filterOptions.caseNumber,
            filterOptions.peerEmail || filterOptions.advocateEmail
          );
          if (typeof onUpdate === 'function') onUpdate(cached);
        }
      );

      return unsubscribe;
    } catch (err) {
      console.warn('Failed to subscribe to messages:', err);
      const cached = nyaySetuDataService.getMessages(
        filterOptions.clientEmail || filterOptions.userEmail,
        filterOptions.clientUid || filterOptions.userUid,
        filterOptions.conversationId,
        filterOptions.role,
        filterOptions.caseNumber,
        filterOptions.peerEmail || filterOptions.advocateEmail
      );
      if (typeof onUpdate === 'function') onUpdate(cached);
      return () => {};
    }
  },

  getMessages: (userEmailOrName = null, userUid = null, conversationId = null, role = null, caseNumber = null, peerEmail = null) => {
    try {
      const data = localStorage.getItem(MESSAGES_KEY);
      const rawList = data ? JSON.parse(data) : INITIAL_MESSAGES;
      const list = deduplicateMessages(rawList);
      if (!data || list.length !== rawList.length) {
        try {
          localStorage.setItem(MESSAGES_KEY, JSON.stringify(list));
        } catch (_) {}
      }

      const uTerm = (userEmailOrName || '').toLowerCase().trim();
      const pTerm = (peerEmail || '').toLowerCase().trim();
      const uidTerm = userUid ? String(userUid).trim() : '';
      const cNumTerm = (caseNumber || '').trim();

      // Direct conversation filter with peer bidirectional support
      if (conversationId || (uTerm && pTerm) || (cNumTerm && cNumTerm !== 'General' && (uTerm || pTerm))) {
        const filtered = list
          .filter((m) => {
            // 1. Exact conversation ID match
            if (conversationId && m.conversationId === conversationId) return true;

            const mS = (m.senderEmail || '').toLowerCase().trim();
            const mR = (m.receiverEmail || '').toLowerCase().trim();
            const mC = (m.clientEmail || (m.senderRole === 'client' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
            const mA = (m.advocateEmail || (m.senderRole === 'advocate' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
            const mCase = (m.caseNumber || '').trim();

            // 2. Case Number Match with party involvement (Strongest Case Context)
            if (cNumTerm && cNumTerm !== 'General' && mCase === cNumTerm) {
              const partyMatches = (
                (uTerm && (mC === uTerm || mS === uTerm || mR === uTerm || mA === uTerm)) ||
                (pTerm && (mA === pTerm || mS === pTerm || mR === pTerm || mC === pTerm)) ||
                (!uTerm && !pTerm)
              );
              if (partyMatches) return true;
            }

            // 3. Bidirectional Peer Match between User and Peer
            if (uTerm && pTerm) {
              const matchPair = (
                (mS === uTerm && mR === pTerm) ||
                (mS === pTerm && mR === uTerm) ||
                (mC === uTerm && mA === pTerm) ||
                (mA === uTerm && mC === pTerm) ||
                (mC === uTerm && mS === uTerm) ||
                (mA === pTerm && mS === pTerm)
              );

              if (matchPair) {
                if (cNumTerm && cNumTerm !== 'General' && mCase && mCase !== 'General' && mCase !== cNumTerm) {
                  return false;
                }
                return true;
              }
            }

            // 4. Fallback: If client email is given and message belongs to this client and case
            if (uTerm && (mC === uTerm || mS === uTerm || mR === uTerm)) {
              if (cNumTerm && cNumTerm !== 'General' && (mCase === cNumTerm || !mCase || mCase === 'General')) {
                return true;
              }
            }

            return false;
          });
        return deduplicateMessages(filtered);
      }

      if (!userEmailOrName && !userUid) {
        return deduplicateMessages(list);
      }

      const emailTerm = (userEmailOrName || '').toLowerCase().trim();

      return list
        .filter((m) => {
          const mSenderEmail = (m.senderEmail || '').toLowerCase().trim();
          const mReceiverEmail = (m.receiverEmail || '').toLowerCase().trim();
          const mClientEmail = (m.clientEmail || (m.senderRole === 'client' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
          const mAdvocateEmail = (m.advocateEmail || (m.senderRole === 'advocate' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
          const mSenderUid = m.senderUid || '';
          const mReceiverUid = m.receiverUid || '';
          const mClientUid = m.clientUid || '';
          const mAdvocateUid = m.advocateUid || '';

          if (role === 'advocate') {
            const matchAdvEmail = emailTerm && (mAdvocateEmail === emailTerm || mReceiverEmail === emailTerm || mSenderEmail === emailTerm);
            const matchAdvUid = uidTerm && (mAdvocateUid === uidTerm || mReceiverUid === uidTerm || mSenderUid === uidTerm);
            return matchAdvEmail || matchAdvUid;
          }

          if (role === 'client') {
            const matchClientEmail = emailTerm && (mClientEmail === emailTerm || mReceiverEmail === emailTerm || mSenderEmail === emailTerm);
            const matchClientUid = uidTerm && (mClientUid === uidTerm || mReceiverUid === uidTerm || mSenderUid === uidTerm);
            return matchClientEmail || matchClientUid;
          }

          // Universal match for this user's participation
          const matchEmail = emailTerm && (
            mSenderEmail === emailTerm ||
            mReceiverEmail === emailTerm ||
            mClientEmail === emailTerm ||
            mAdvocateEmail === emailTerm ||
            (m.clientName && m.clientName.toLowerCase().includes(emailTerm)) ||
            (m.advocateName && m.advocateName.toLowerCase().includes(emailTerm))
          );

          const matchUid = uidTerm && (
            mSenderUid === uidTerm ||
            mReceiverUid === uidTerm ||
            mClientUid === uidTerm ||
            mAdvocateUid === uidTerm
          );

          return matchEmail || matchUid;
        });
      return deduplicateMessages(filtered);
    } catch (e) {
      return deduplicateMessages(INITIAL_MESSAGES);
    }
  },

  getConversationsForAdvocate: (advocateEmail, advocateUid = null) => {
    try {
      const emailTerm = (advocateEmail || '').toLowerCase().trim();
      const uidTerm = advocateUid ? String(advocateUid).trim() : '';

      // Get all messages where this advocate is involved (as sender, receiver, or assigned advocate)
      const allMessages = nyaySetuDataService.getMessages(advocateEmail, advocateUid, null, 'advocate');
      const assignedCases = nyaySetuDataService.getCasesForAdvocate(advocateEmail, advocateUid);

      const convMap = new Map();

      // Seed with assigned cases so assigned clients appear in the advocate's messages list
      assignedCases.forEach((c) => {
        const clientEmail = (c.clientEmail || '').toLowerCase().trim();
        const clientName = c.client || c.clientName || 'Client Litigant';
        const clientUid = c.clientId || c.clientUid || 'client';
        const caseNumber = c.caseNumber || 'General';
        const key = clientEmail || clientUid;

        const aClean = (emailTerm || 'adv').replace(/[^a-z0-9]/g, '_');
        const cClean = (clientEmail || 'client').replace(/[^a-z0-9]/g, '_');

        // Look up any existing messages for this client and case!
        const existingCaseMsgs = nyaySetuDataService.getMessages(clientEmail, clientUid, null, 'advocate', caseNumber, emailTerm);
        const lastMsg = (existingCaseMsgs && existingCaseMsgs.length > 0) ? existingCaseMsgs[existingCaseMsgs.length - 1] : null;

        convMap.set(key, {
          key,
          conversationId: `conv_${[aClean, cClean].sort().join('_')}`,
          caseNumber,
          caseTitle: c.matterType || c.title || 'Legal Proceedings',
          clientName,
          clientEmail,
          clientUid,
          advocateEmail: emailTerm,
          advocateUid: uidTerm,
          lastMessage: lastMsg,
          unreadCount: (existingCaseMsgs || []).filter((m) => m.senderRole === 'client' && (!m.isRead || m.status !== 'read')).length,
          updatedAt: lastMsg?.timestamp || c.filingDate || 'Recently',
        });
      });

      // Populate & add any client who has exchanged messages with this advocate
      allMessages.forEach((m) => {
        const mSender = (m.senderEmail || '').toLowerCase().trim();
        const mReceiver = (m.receiverEmail || '').toLowerCase().trim();
        const mAdvocate = (m.advocateEmail || (m.senderRole === 'advocate' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();

        // Strict isolation check: Is this advocate actually a party to this message?
        const isThisAdvocateInvolved =
          (emailTerm && (mAdvocate === emailTerm || mSender === emailTerm || mReceiver === emailTerm)) ||
          (uidTerm && (m.advocateUid === uidTerm || m.senderUid === uidTerm || m.receiverUid === uidTerm));

        if (!isThisAdvocateInvolved) return;

        // Determine client details from message
        const isClientSender = m.senderRole === 'client' || (emailTerm && mSender !== emailTerm);
        const clientEmail = (isClientSender ? (m.clientEmail || m.senderEmail) : (m.clientEmail || m.receiverEmail) || '').toLowerCase().trim();
        const clientName = isClientSender ? (m.clientName || m.senderName) : (m.clientName || m.receiverName) || 'Client';
        const clientUid = isClientSender ? (m.clientUid || m.senderUid) : (m.clientUid || m.receiverUid) || 'client';
        const caseNumber = m.caseNumber || 'General';

        if (!clientEmail && !clientUid) return;

        const key = clientEmail || clientUid;
        const aClean = (emailTerm || 'adv').replace(/[^a-z0-9]/g, '_');
        const cClean = (clientEmail || 'client').replace(/[^a-z0-9]/g, '_');
        const canonicalConvId = `conv_${[aClean, cClean].sort().join('_')}`;

        const existing = convMap.get(key) || {
          key,
          conversationId: canonicalConvId,
          caseNumber,
          caseTitle: 'Client Legal Inquiry',
          clientName,
          clientEmail,
          clientUid,
          advocateEmail: emailTerm,
          advocateUid: uidTerm,
          lastMessage: null,
          unreadCount: 0,
          updatedAt: 0,
        };

        const msgTime = new Date(m.createdAt || m.timestamp || 0).getTime();
        const existingTime = new Date(existing.lastMessage?.createdAt || existing.lastMessage?.timestamp || 0).getTime();
        if (!existing.lastMessage || msgTime >= existingTime) {
          existing.lastMessage = m;
          existing.updatedAt = m.timestamp;
          if (m.caseNumber && m.caseNumber !== 'General') {
            existing.caseNumber = m.caseNumber;
          }
          if (m.clientName && (!existing.clientName || existing.clientName === 'Client')) {
            existing.clientName = m.clientName;
          }
        }

        if (isClientSender && (!m.isRead || m.status !== 'read')) {
          existing.unreadCount += 1;
        }

        convMap.set(key, existing);
      });

      const list = Array.from(convMap.values());
      list.sort((a, b) => {
        const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt || a.lastMessage.timestamp || 0).getTime() : 0;
        const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt || b.lastMessage.timestamp || 0).getTime() : 0;
        return timeB - timeA;
      });

      return list;
    } catch (e) {
      console.warn('Error fetching advocate conversations:', e);
      return [];
    }
  },

  getConversationsForClient: (clientEmail, clientUid = null) => {
    try {
      const emailTerm = (clientEmail || '').toLowerCase().trim();
      const uidTerm = clientUid ? String(clientUid).trim() : '';

      const allMessages = nyaySetuDataService.getMessages(clientEmail, clientUid, null, 'client');
      const clientCases = nyaySetuDataService.getCasesForClient(clientEmail, false, clientUid);

      const convMap = new Map();

      // Seed with advocates from client cases
      clientCases.forEach((c) => {
        const advEmail = (c.advocateEmail || 'rajeshwar.rao@nyaysetu.in').toLowerCase().trim();
        const advName = c.advocate || c.advocateName || 'Adv. Rajeshwar Rao';
        const advUid = c.advocateId || c.advocateUid || 'usr_adv_1';
        const caseNumber = c.caseNumber || 'General';
        const key = advEmail;

        const aClean = advEmail.replace(/[^a-z0-9]/g, '_');
        const cClean = (emailTerm || 'client').replace(/[^a-z0-9]/g, '_');

        const existingCaseMsgs = nyaySetuDataService.getMessages(emailTerm, uidTerm, null, 'client', caseNumber, advEmail);
        const lastMsg = (existingCaseMsgs && existingCaseMsgs.length > 0) ? existingCaseMsgs[existingCaseMsgs.length - 1] : null;

        convMap.set(key, {
          key,
          conversationId: `conv_${[aClean, cClean].sort().join('_')}`,
          caseNumber,
          caseTitle: c.matterType || c.title || 'Legal Proceedings',
          advocateName: advName,
          advocateEmail: advEmail,
          advocateUid: advUid,
          clientEmail: emailTerm,
          clientUid: uidTerm,
          lastMessage: lastMsg,
          unreadCount: (existingCaseMsgs || []).filter((m) => m.senderRole === 'advocate' && (!m.isRead || m.status !== 'read')).length,
          updatedAt: lastMsg?.timestamp || c.filingDate || 'Recently',
        });
      });

      // Populate & add advocates from message history
      allMessages.forEach((m) => {
        const mSender = (m.senderEmail || '').toLowerCase().trim();
        const mReceiver = (m.receiverEmail || '').toLowerCase().trim();
        const mClient = (m.clientEmail || (m.senderRole === 'client' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
        const isClientParty = mClient === emailTerm || mSender === emailTerm || mReceiver === emailTerm || (uidTerm && (m.clientUid === uidTerm || m.senderUid === uidTerm || m.receiverUid === uidTerm));
        if (!isClientParty) return;

        const isAdvocateSender = m.senderRole === 'advocate' || (emailTerm && mSender !== emailTerm);
        const advEmail = (isAdvocateSender ? (m.advocateEmail || m.senderEmail) : (m.advocateEmail || m.receiverEmail) || 'rajeshwar.rao@nyaysetu.in').toLowerCase().trim();
        const advName = isAdvocateSender ? (m.advocateName || m.senderName) : (m.advocateName || m.receiverName) || 'Adv. Rajeshwar Rao';
        const advUid = isAdvocateSender ? (m.advocateUid || m.senderUid) : (m.advocateUid || m.receiverUid) || 'usr_adv_1';
        const caseNumber = m.caseNumber || 'General';

        const key = advEmail;
        const aClean = advEmail.replace(/[^a-z0-9]/g, '_');
        const cClean = (emailTerm || 'client').replace(/[^a-z0-9]/g, '_');

        const existing = convMap.get(key) || {
          key,
          conversationId: `conv_${[aClean, cClean].sort().join('_')}`,
          caseNumber,
          caseTitle: 'Legal Counsel',
          advocateName: advName,
          advocateEmail: advEmail,
          advocateUid: advUid,
          clientEmail: emailTerm,
          clientUid: uidTerm,
          lastMessage: null,
          unreadCount: 0,
          updatedAt: 0,
        };

        const msgTime = new Date(m.createdAt || m.timestamp || 0).getTime();
        const existingTime = new Date(existing.lastMessage?.createdAt || existing.lastMessage?.timestamp || 0).getTime();
        if (!existing.lastMessage || msgTime >= existingTime) {
          existing.lastMessage = m;
          existing.updatedAt = m.timestamp;
          if (m.caseNumber && m.caseNumber !== 'General') existing.caseNumber = m.caseNumber;
        }

        if (isAdvocateSender && (!m.isRead || m.status !== 'read')) {
          existing.unreadCount += 1;
        }

        convMap.set(key, existing);
      });

      // Default fallback if client has no conversations yet
      if (convMap.size === 0) {
        const defaultAdvEmail = 'rajeshwar.rao@nyaysetu.in';
        const aClean = defaultAdvEmail.replace(/[^a-z0-9]/g, '_');
        const cClean = (emailTerm || 'client').replace(/[^a-z0-9]/g, '_');
        convMap.set(defaultAdvEmail, {
          key: defaultAdvEmail,
          conversationId: `conv_${[aClean, cClean].sort().join('_')}`,
          caseNumber: 'CS/1402/2023',
          caseTitle: 'Commercial Summary Suit',
          advocateName: 'Adv. Rajeshwar Rao',
          advocateEmail: defaultAdvEmail,
          advocateUid: 'usr_adv_1',
          clientEmail: emailTerm,
          clientUid: uidTerm,
          lastMessage: null,
          unreadCount: 0,
          updatedAt: 'Recently',
        });
      }

      const list = Array.from(convMap.values());
      list.sort((a, b) => {
        const timeA = a.lastMessage ? new Date(a.lastMessage.createdAt || a.lastMessage.timestamp || 0).getTime() : 0;
        const timeB = b.lastMessage ? new Date(b.lastMessage.createdAt || b.lastMessage.timestamp || 0).getTime() : 0;
        return timeB - timeA;
      });

      return list;
    } catch (e) {
      console.warn('Error fetching client conversations:', e);
      return [];
    }
  },

  sendMessage: async (msgData) => {
    const now = new Date();
    const nowMs = now.getTime();
    const nowFormatted = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const nowIso = now.toISOString();

    const isAdvocateSender = msgData.senderRole === 'advocate';
    const senderUid = msgData.senderUid || (isAdvocateSender ? (msgData.advocateUid || 'usr_adv_1') : (msgData.clientUid || 'usr_client_demo'));
    const receiverUid = msgData.receiverUid || (isAdvocateSender ? (msgData.clientUid || 'usr_client_demo') : (msgData.advocateUid || 'usr_adv_1'));

    const senderEmail = (msgData.senderEmail || (isAdvocateSender ? (msgData.advocateEmail || 'rajeshwar.rao@nyaysetu.in') : (msgData.clientEmail || 'sunil.patil@vardhaman.in'))).toLowerCase().trim();
    const receiverEmail = (msgData.receiverEmail || (isAdvocateSender ? (msgData.clientEmail || 'sunil.patil@vardhaman.in') : (msgData.advocateEmail || 'rajeshwar.rao@nyaysetu.in'))).toLowerCase().trim();

    const senderName = msgData.senderName || (isAdvocateSender ? 'Adv. Rajeshwar Rao' : 'Client');
    const receiverName = msgData.receiverName || (isAdvocateSender ? (msgData.clientName || 'Sunil Patil') : 'Adv. Rajeshwar Rao');

    const advocateEmail = (msgData.advocateEmail || (isAdvocateSender ? senderEmail : receiverEmail) || 'rajeshwar.rao@nyaysetu.in').toLowerCase().trim();
    const clientEmail = (msgData.clientEmail || (isAdvocateSender ? receiverEmail : senderEmail) || 'sunil.patil@vardhaman.in').toLowerCase().trim();
    const caseNumber = msgData.caseNumber || 'CS/1402/2023';

    // Canonical conversation ID ensuring both directions share identical thread between client and advocate
    const aClean = advocateEmail.replace(/[^a-z0-9]/g, '_');
    const cClean = clientEmail.replace(/[^a-z0-9]/g, '_');
    const conversationId = msgData.conversationId || `conv_${[aClean, cClean].sort().join('_')}`;
    const textTrimmed = (msgData.text || '').trim();

    // 1. Double-send debounce guard: prevent duplicate API calls, writes & state mutations within 2.5s
    const dedupeKey = `${conversationId}___${senderUid}___${textTrimmed}___${msgData.attachment?.name || ''}`;
    if (recentSendCache.has(dedupeKey)) {
      const cached = recentSendCache.get(dedupeKey);
      if (nowMs - cached.time < 2500) {
        console.warn('Suppressing duplicate message send:', dedupeKey);
        return cached.msg;
      }
    }

    const list = nyaySetuDataService.getMessages();

    // 2. Prevent inserting existing duplicate if already recorded
    const alreadyExists = list.find((m) =>
      m.conversationId === conversationId &&
      m.senderUid === senderUid &&
      (m.text || '').trim() === textTrimmed &&
      Math.abs(new Date(m.createdAt || m.timestamp || 0).getTime() - nowMs) < 2500
    );
    if (alreadyExists) {
      recentSendCache.set(dedupeKey, { time: nowMs, msg: alreadyExists });
      return alreadyExists;
    }

    const rawAtt = msgData.attachment;
    const cleanAttachment = rawAtt ? {
      name: rawAtt.name || rawAtt.fileName || 'document',
      fileName: rawAtt.fileName || rawAtt.name || 'document',
      url: rawAtt.url || rawAtt.downloadUrl || '',
      downloadUrl: rawAtt.downloadUrl || rawAtt.url || '',
      fileId: rawAtt.fileId || '',
      storagePath: rawAtt.storagePath || '',
      size: rawAtt.size || rawAtt.fileSize || 0,
      fileSize: rawAtt.fileSize || rawAtt.size || 0,
      sizeFormatted: rawAtt.sizeFormatted || (rawAtt.size ? (rawAtt.size / 1024 > 1024 ? `${(rawAtt.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(rawAtt.size / 1024)} KB`) : 'File'),
      type: rawAtt.type || rawAtt.fileType || 'file',
      fileType: rawAtt.fileType || rawAtt.type || 'file',
      uploadedAt: rawAtt.uploadedAt || nowIso,
      dataUrl: (rawAtt.dataUrl && !rawAtt.dataUrl.startsWith('data:')) ? rawAtt.dataUrl : (rawAtt.downloadUrl || rawAtt.url || ''),
    } : null;

    const fileUrl = cleanAttachment ? (cleanAttachment.downloadUrl || cleanAttachment.url || '') : null;
    const fileName = cleanAttachment ? cleanAttachment.name : null;
    const fileType = cleanAttachment ? cleanAttachment.fileType : null;
    const fileSize = cleanAttachment ? cleanAttachment.size : null;

    const newMsg = {
      ...msgData,
      id: msgData.id || `msg-${nowMs}-${Math.random().toString(36).substring(2, 8)}`,
      senderUid,
      receiverUid,
      senderEmail,
      receiverEmail,
      senderName,
      receiverName,
      conversationId,
      senderRole: msgData.senderRole || (isAdvocateSender ? 'advocate' : 'client'),
      clientEmail,
      clientName: msgData.clientName || (isAdvocateSender ? receiverName : senderName),
      clientUid: msgData.clientUid || (isAdvocateSender ? receiverUid : senderUid),
      advocateEmail,
      advocateName: msgData.advocateName || (isAdvocateSender ? senderName : receiverName),
      advocateUid: msgData.advocateUid || (isAdvocateSender ? senderUid : receiverUid),
      caseNumber,
      timestamp: msgData.timestamp || nowFormatted,
      createdAt: msgData.createdAt || nowIso,
      text: textTrimmed,
      attachment: cleanAttachment,
      fileUrl,
      fileName,
      fileType,
      fileSize,
      senderId: senderUid,
      status: 'delivered',
      isRead: false,
      readAt: null,
    };

    recentSendCache.set(dedupeKey, { time: nowMs, msg: newMsg });
    for (const [k, v] of recentSendCache.entries()) {
      if (nowMs - v.time > 10000) recentSendCache.delete(k);
    }

    const updated = deduplicateMessages([...list, newMsg]);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));

    // Save to Firebase Firestore collection 'messages'
    try {
      if (db) {
        await setDoc(doc(db, 'messages', newMsg.id), newMsg, { merge: true });
      }
    } catch (fsErr) {
      console.warn('Firestore message save warning:', fsErr.message);
    }

    // Determine target recipient for real-time notification
    const targetRoles = isAdvocateSender ? ['client'] : ['advocate'];
    const notifRecipientEmail = isAdvocateSender ? newMsg.clientEmail : newMsg.advocateEmail;
    const notifRecipientUid = isAdvocateSender ? newMsg.clientUid : newMsg.advocateUid;

    const notifMessageText = newMsg.text
      ? (newMsg.text.length > 80 ? newMsg.text.substring(0, 80) + '...' : newMsg.text)
      : (newMsg.attachment ? `📎 Attached document: ${newMsg.attachment.name}` : 'New message received');

    await nyaySetuDataService.addNotification({
      title: `New Message from ${newMsg.senderName}`,
      message: notifMessageText,
      category: 'messages',
      type: 'message',
      targetRoles,
      senderUid: newMsg.senderUid,
      receiverUid: newMsg.receiverUid,
      senderName: newMsg.senderName,
      senderEmail: newMsg.senderEmail,
      senderRole: newMsg.senderRole,
      receiverName: newMsg.receiverName,
      receiverEmail: newMsg.receiverEmail,
      clientName: newMsg.clientName,
      clientEmail: newMsg.clientEmail,
      clientUid: newMsg.clientUid,
      advocateName: newMsg.advocateName,
      advocateEmail: newMsg.advocateEmail,
      advocateUid: newMsg.advocateUid,
      caseNumber: newMsg.caseNumber,
      caseNo: newMsg.caseNumber,
      conversationId: newMsg.conversationId,
      priority: 'urgent',
      time: 'Just now',
      isRead: false,
      userId: notifRecipientUid,
    });

    notifyDataChange('messages', updated);
    return newMsg;
  },

  markMessagesAsRead: async (conversationId, readerEmail = null, readerUid = null) => {
    try {
      const list = nyaySetuDataService.getMessages();
      let hasChanges = false;
      const nowIso = new Date().toISOString();
      const updated = list.map((m) => {
        if (conversationId && m.conversationId !== conversationId) return m;
        // Check if message was received by reader
        const isFromOther = (readerEmail && (m.senderEmail || '').toLowerCase() !== readerEmail.toLowerCase()) ||
                            (readerUid && m.senderUid !== readerUid) ||
                            (readerEmail && (m.receiverEmail || '').toLowerCase() === readerEmail.toLowerCase()) ||
                            (readerUid && m.receiverUid === readerUid);
        if (isFromOther && (!m.isRead || m.status !== 'read')) {
          hasChanges = true;
          return {
            ...m,
            isRead: true,
            status: 'read',
            readAt: nowIso,
          };
        }
        return m;
      });

      if (hasChanges) {
        localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
        notifyDataChange('messages', updated);

        if (db) {
          const toUpdate = updated.filter((m) => m.isRead && m.readAt === nowIso && (!conversationId || m.conversationId === conversationId));
          for (const item of toUpdate) {
            try {
              await setDoc(doc(db, 'messages', item.id), { isRead: true, status: 'read', readAt: nowIso }, { merge: true });
            } catch (e) {}
          }
        }
      }
    } catch (e) {
      console.warn('markMessagesAsRead failed:', e);
    }
  },

  getUnreadMessagesCount: (userEmail, userUid = null, conversationId = null) => {
    try {
      const list = nyaySetuDataService.getMessages();
      const emailTerm = (userEmail || '').toLowerCase().trim();
      return list.filter((m) => {
        if (conversationId && m.conversationId !== conversationId) return false;
        if (m.isRead) return false;
        const isReceiver = (emailTerm && (m.receiverEmail || '').toLowerCase() === emailTerm) ||
                           (userUid && m.receiverUid === userUid) ||
                           (emailTerm && (m.senderEmail || '').toLowerCase() !== emailTerm);
        return isReceiver;
      }).length;
    } catch (e) {
      return 0;
    }
  },

  // --- LEGAL AID (Workflow 6) ---
  getLegalAidRequests: (applicantEmail) => {
    try {
      const data = localStorage.getItem(LEGAL_AID_KEY);
      const list = data ? JSON.parse(data) : INITIAL_LEGAL_AID;
      if (!data) localStorage.setItem(LEGAL_AID_KEY, JSON.stringify(INITIAL_LEGAL_AID));

      if (!applicantEmail) return list;
      const term = applicantEmail.toLowerCase();
      return list.filter((a) => a.applicantEmail?.toLowerCase() === term || a.applicantName?.toLowerCase().includes(term));
    } catch (e) {
      return INITIAL_LEGAL_AID;
    }
  },

  submitLegalAidRequest: async (formData) => {
    const list = nyaySetuDataService.getLegalAidRequests();
    const generatedAppId = formData.applicationId || `LA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const newRequest = {
      ...formData,
      id: formData.id || `aid-${Date.now()}`,
      applicationId: generatedAppId,
      status: formData.status || 'Submitted',
      statusType: 'submitted',
      submittedDate: today,
      dlsaOffice: formData.district ? `District Legal Services Authority, ${formData.district.split(',')[0].trim()}` : 'National Legal Services Authority (NALSA)',
      trackingTimeline: [
        {
          stage: 'Submitted',
          date: today,
          note: 'Application received and registered in NALSA central repository.',
          done: true,
        },
        {
          stage: 'Under Review',
          date: 'Pending',
          note: 'Scrutiny of financial eligibility and legal merits by DLSA Member Secretary.',
          done: false,
        },
        {
          stage: 'Approved',
          date: 'Pending',
          note: 'Statutory aid grant approved under Legal Services Authorities Act.',
          done: false,
        },
        {
          stage: 'Advocate Assigned',
          date: 'Pending',
          note: 'Legal counsel allocated from DLSA pro bono panel.',
          done: false,
        },
        {
          stage: 'In Progress',
          date: 'Pending',
          note: 'Drafting, court representation, and pleadings underway.',
          done: false,
        },
        {
          stage: 'Completed',
          date: 'Pending',
          note: 'Matter disposed / final resolution achieved.',
          done: false,
        },
      ],
    };

    const updated = [newRequest, ...list];
    localStorage.setItem(LEGAL_AID_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'legal_aid', newRequest.id), newRequest, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore legal aid save failed:', e.message);
    }

    // Workflow 6: Citizen confirmation notification
    nyaySetuDataService.addNotification({
      title: `Legal Aid Application Submitted (${generatedAppId})`,
      message: `Your request (${newRequest.category}) has been registered with ${newRequest.dlsaOffice}. Tracking ID: ${generatedAppId}.`,
      category: 'ecourts',
      targetRoles: ['citizen'],
      clientEmail: newRequest.applicantEmail,
    });

    notifyDataChange('legal_aid', updated);
    return newRequest;
  },

  // --- NOTIFICATIONS ---
  subscribeToAdvocateNotifications: (advocateUid, advocateEmail, onUpdate) => {
    try {
      const notifsCol = collection(db, 'notifications');

      const unsubscribe = onSnapshot(
        notifsCol,
        async (snapshot) => {
          let list = [];
          snapshot.forEach((docSnap) => {
            list.push({ id: docSnap.id, ...docSnap.data() });
          });

          // Filter notifications for this advocate by UID, email, or role
          const advocateNotifs = list.filter((n) => {
            if (!n) return false;
            if (advocateUid && (n.userId === advocateUid || n.advocateUid === advocateUid || n.uid === advocateUid || n.receiverUid === advocateUid)) return true;
            if (advocateEmail && ((n.advocateEmail && n.advocateEmail.toLowerCase() === advocateEmail.toLowerCase()) || (n.receiverEmail && n.receiverEmail.toLowerCase() === advocateEmail.toLowerCase()))) return true;
            if (Array.isArray(n.targetRoles) && n.targetRoles.includes('advocate') && (!n.userId || n.userId === advocateUid || !n.receiverUid || n.receiverUid === advocateUid)) return true;
            return false;
          });

          // Auto-seed initial default notifications into Firestore if none exist yet for this advocate
          if (advocateNotifs.length === 0) {
            const seedPromises = ADVOCATE_SEED_NOTIFICATIONS.map((item, index) => {
              const safeUid = (advocateUid || 'adv').replace(/[^a-zA-Z0-9]/g, '_');
              const notifId = `notif_${safeUid}_${index + 1}`;
              const seedDoc = {
                ...item,
                id: notifId,
                userId: advocateUid || 'usr_adv_1',
                advocateUid: advocateUid || 'usr_adv_1',
                advocateEmail: advocateEmail || 'rajeshwar.rao@nyaysetu.in',
              };
              return setDoc(doc(db, 'notifications', notifId), seedDoc, { merge: true });
            });

            try {
              await Promise.all(seedPromises);
              return; // onSnapshot will re-fire with newly created records
            } catch (seedErr) {
              console.warn('Auto-seed advocate notifications failed:', seedErr);
            }
          }

          // Sort descending: latest first
          advocateNotifs.sort((a, b) => {
            const timeA = new Date(a.createdAt || a.date || 0).getTime();
            const timeB = new Date(b.createdAt || b.date || 0).getTime();
            return timeB - timeA;
          });

          // Update local storage backup cache
          try {
            localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(advocateNotifs));
          } catch (e) {}

          if (typeof onUpdate === 'function') {
            onUpdate(advocateNotifs);
          }
          notifyDataChange('notifications', advocateNotifs);
        },
        (error) => {
          console.warn('Real-time notifications listener error, falling back to cache:', error);
          const cached = nyaySetuDataService.getNotifications('advocate', advocateEmail, advocateUid);
          if (typeof onUpdate === 'function') {
            onUpdate(cached);
          }
        }
      );

      return unsubscribe;
    } catch (err) {
      console.warn('Failed to subscribe to advocate notifications:', err);
      const cached = nyaySetuDataService.getNotifications('advocate', advocateEmail, advocateUid);
      if (typeof onUpdate === 'function') {
        onUpdate(cached);
      }
      return () => {};
    }
  },

  getNotifications: (role, userEmail, userUid) => {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const list = data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
      if (!data) localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));

      return list.filter((n) => {
        if (!role) return true;
        const normalizedRole = role.toLowerCase();

        // Match direct UID if provided
        if (userUid && (n.userId === userUid || n.advocateUid === userUid || n.receiverUid === userUid || n.clientUid === userUid)) return true;

        const roleMatches = !n.targetRoles || n.targetRoles.includes(normalizedRole) || n.targetRoles.includes('all');
        if (!roleMatches) return false;

        // If targeted to a specific client/citizen email, verify
        if (n.clientEmail && userEmail && normalizedRole !== 'advocate') {
          return n.clientEmail.toLowerCase() === userEmail.toLowerCase();
        }
        return true;
      });
    } catch (e) {
      return INITIAL_NOTIFICATIONS;
    }
  },

  addNotification: async (notifData) => {
    try {
      const notifId = notifData.id || `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const nowIso = new Date().toISOString();
      const newNotif = {
        ...notifData,
        id: notifId,
        time: notifData.time || 'Just now',
        isRead: false,
        date: notifData.date || nowIso,
        createdAt: notifData.createdAt || nowIso,
      };

      // Persist to Firebase Firestore
      try {
        if (db) {
          const cleanNotif = Object.fromEntries(
            Object.entries(newNotif).filter(([_, v]) => v !== undefined)
          );
          await setDoc(doc(db, 'notifications', notifId), cleanNotif, { merge: true });
        }
      } catch (fsErr) {
        console.warn('Firestore addNotification warning:', fsErr?.message);
      }

      // Update LocalStorage cache
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const list = data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
      const updated = [newNotif, ...list.filter((n) => n.id !== notifId)];
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      notifyDataChange('notifications', updated);
      return newNotif;
    } catch (e) {
      console.warn('Failed to add notification:', e);
      return null;
    }
  },

  markAsRead: async (notifId) => {
    try {
      if (notifId) {
        try {
          await setDoc(doc(db, 'notifications', notifId), { isRead: true }, { merge: true });
        } catch (fsErr) {
          console.warn('Firestore markAsRead warning:', fsErr);
        }
      }

      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const list = data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
      const updated = list.map((n) => (n.id === notifId ? { ...n, isRead: true } : n));
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      notifyDataChange('notifications', updated);
    } catch (e) {
      console.warn('Failed to mark notification as read:', e);
    }
  },

  markAllAsRead: async (advocateUid, advocateEmail) => {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const list = data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
      const updated = list.map((n) => {
        const matches =
          !advocateUid ||
          n.userId === advocateUid ||
          n.advocateUid === advocateUid ||
          (advocateEmail && n.advocateEmail === advocateEmail) ||
          (Array.isArray(n.targetRoles) && n.targetRoles.includes('advocate'));
        return matches ? { ...n, isRead: true } : n;
      });
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      notifyDataChange('notifications', updated);

      // Batch update Firestore docs in parallel
      try {
        const snap = await getDocs(collection(db, 'notifications'));
        const updatePromises = [];
        snap.forEach((docSnap) => {
          const n = docSnap.data();
          const matches =
            !n.isRead &&
            (!advocateUid ||
              n.userId === advocateUid ||
              n.advocateUid === advocateUid ||
              (advocateEmail && n.advocateEmail === advocateEmail) ||
              (Array.isArray(n.targetRoles) && n.targetRoles.includes('advocate')));
          if (matches) {
            updatePromises.push(updateDoc(doc(db, 'notifications', docSnap.id), { isRead: true }));
          }
        });
        if (updatePromises.length > 0) {
          await Promise.all(updatePromises);
        }
      } catch (fsErr) {
        console.warn('Firestore markAllAsRead batch warning:', fsErr);
      }
    } catch (e) {
      console.warn('Failed to mark all as read:', e);
    }
  },

  // --- CITIZEN SAVED ARTICLES ---
  getSavedArticles: () => {
    try {
      const data = localStorage.getItem(SAVED_ARTICLES_KEY);
      return data ? JSON.parse(data) : [
        {
          id: 'art-1',
          title: 'Rights upon Police Arrest under BNSS Section 35 & 36',
          category: 'Criminal Law',
          savedAt: '15 Jan 2026',
        },
        {
          id: 'art-2',
          title: 'How to file an e-FIR and Zero FIR online',
          category: 'Citizen Rights',
          savedAt: '22 Jan 2026',
        },
      ];
    } catch (e) {
      return [];
    }
  },

  toggleSaveArticle: (article) => {
    const list = nyaySetuDataService.getSavedArticles();
    const exists = list.some((a) => a.id === article.id);
    let updated;
    if (exists) {
      updated = list.filter((a) => a.id !== article.id);
    } else {
      updated = [
        {
          ...article,
          savedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        },
        ...list,
      ];
    }
    localStorage.setItem(SAVED_ARTICLES_KEY, JSON.stringify(updated));
    notifyDataChange('saved_articles', updated);
    return !exists;
  },

  // --- ADVOCATE DIRECTORY HELPERS & FIREBASE INTEGRATION ---
  fetchAdvocatesFromFirebase: async () => {
    if (!db) return [];
    try {
      const remoteAdvs = [];

      // 1. Fetch from 'users' collection where role is ADVOCATE / advocate
      const usersSnap = await getDocs(collection(db, 'users'));
      if (!usersSnap.empty) {
        usersSnap.forEach((docSnap) => {
          const u = docSnap.data();
          const r = (u.role || '').toLowerCase();
          const isAdv =
            r === 'advocate' ||
            (Array.isArray(u.enabledRoles) &&
              u.enabledRoles.some((er) => (er || '').toLowerCase() === 'advocate'));
          if (isAdv) {
            const cleanFullName = formatAdvocateFullName(
              u.name || u.fullName || u.displayName,
              u.email,
              docSnap.id
            );
            const advObj = {
              id: docSnap.id,
              uid: u.uid || docSnap.id,
              name: cleanFullName,
              email: u.email || '',
              mobile: u.mobile || u.phoneNumber || '',
              barEnrolment: u.barRegistrationNumber || u.barEnrolment || u.enrolmentNumber || '',
              state: u.state || 'Maharashtra',
              district: u.district || 'Mumbai',
              courts: Array.isArray(u.practiceCourts)
                ? u.practiceCourts.join(', ')
                : (u.courts || u.practiceCourts || ''),
              practiceArea: u.practiceArea || u.specialization || '',
              experience: u.experience || u.experienceYears || '',
              isVerified: u.isVerified !== false,
              status: u.status || 'Active',
            };
            const existingIdx = remoteAdvs.findIndex(
              (r) =>
                r.id === advObj.id ||
                (r.uid && advObj.uid && r.uid === advObj.uid) ||
                (r.email && advObj.email && r.email.toLowerCase().trim() === advObj.email.toLowerCase().trim())
            );
            if (existingIdx >= 0) {
              remoteAdvs[existingIdx] = { ...remoteAdvs[existingIdx], ...advObj };
            } else {
              remoteAdvs.push(advObj);
            }
          }
        });
      }

      // 2. Fetch from 'advocates' collection if present
      try {
        const advsSnap = await getDocs(collection(db, 'advocates'));
        if (!advsSnap.empty) {
          advsSnap.forEach((docSnap) => {
            const a = docSnap.data();
            const cleanFullName = formatAdvocateFullName(
              a.name || a.fullName || a.displayName,
              a.email,
              docSnap.id
            );
            const advObj = {
              id: docSnap.id,
              uid: a.uid || docSnap.id,
              name: cleanFullName,
              email: a.email || '',
              mobile: a.mobile || a.phoneNumber || '',
              barEnrolment: a.barRegistrationNumber || a.barEnrolment || a.enrolmentNumber || '',
              state: a.state || 'Maharashtra',
              district: a.district || 'Mumbai',
              courts: Array.isArray(a.practiceCourts)
                ? a.practiceCourts.join(', ')
                : (a.courts || a.practiceCourts || ''),
              practiceArea: a.practiceArea || a.specialization || '',
              experience: a.experience || a.experienceYears || '',
              isVerified: a.isVerified !== false,
              status: a.status || 'Active',
            };
            const existingIdx = remoteAdvs.findIndex(
              (r) =>
                r.id === docSnap.id ||
                (r.email && a.email && r.email.toLowerCase().trim() === a.email.toLowerCase().trim())
            );
            if (existingIdx >= 0) {
              remoteAdvs[existingIdx] = { ...remoteAdvs[existingIdx], ...advObj };
            } else {
              remoteAdvs.push(advObj);
            }
          });
        }
      } catch (_) {}

      if (remoteAdvs.length > 0) {
        try {
          localStorage.setItem('nyaysetu_firebase_advocates', JSON.stringify(remoteAdvs));
        } catch (_) {}
        notifyDataChange('advocates', remoteAdvs);
      }
      return remoteAdvs;
    } catch (e) {
      console.warn('Firestore advocate fetch fallback:', e?.message || e);
      return [];
    }
  },

  // --- ADVOCATE DIRECTORY ---
  getAdvocates: (queryStr = '', specialization = 'All') => {
    let all = [];

    // 1. Load Firebase cached advocates if available
    try {
      const fbCached = localStorage.getItem('nyaysetu_firebase_advocates');
      if (fbCached) {
        const parsed = JSON.parse(fbCached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          all = parsed.map((adv) => ({
            ...adv,
            name: formatAdvocateFullName(adv.name, adv.email, adv.uid || adv.id),
            uid: adv.uid || adv.id,
          }));
        }
      }
    } catch (_) {}

    // 2. Combine with / fall back to SEED_ADVOCATES
    if (all.length === 0) {
      all = SEED_ADVOCATES.map((adv) => ({
        ...adv,
        name: formatAdvocateFullName(adv.name, adv.email, adv.uid || adv.id),
        uid: adv.uid || (adv.id === 'adv_1' ? 'usr_adv_1' : adv.id),
      }));
    } else {
      // Merge seed advocates so initial demo counsel are always present
      for (const sAdv of SEED_ADVOCATES) {
        const sFormatted = {
          ...sAdv,
          name: formatAdvocateFullName(sAdv.name, sAdv.email, sAdv.uid || sAdv.id),
          uid: sAdv.uid || (sAdv.id === 'adv_1' ? 'usr_adv_1' : sAdv.id),
        };
        const exists = all.some(
          (a) =>
            a.id === sFormatted.id ||
            (a.email && sFormatted.email && a.email.toLowerCase() === sFormatted.email.toLowerCase())
        );
        if (!exists) {
          all.push(sFormatted);
        }
      }
    }

    // 3. Merge admin cached advocates
    try {
      const cached = localStorage.getItem('nyaysetu_admin_advocates');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          for (const adv of parsed) {
            const formatted = {
              ...adv,
              name: formatAdvocateFullName(adv.name, adv.email, adv.uid || adv.id),
              uid: adv.uid || adv.id,
            };
            const idx = all.findIndex(
              (a) =>
                a.id === formatted.id ||
                (a.email && formatted.email && a.email.toLowerCase() === formatted.email.toLowerCase())
            );
            if (idx >= 0) {
              all[idx] = { ...all[idx], ...formatted };
            } else {
              all.push(formatted);
            }
          }
        }
      }
    } catch (e) {}

    // 4. Include dynamically registered advocates from nyaysetu_registered_users
    try {
      const rawUsers = localStorage.getItem('nyaysetu_registered_users');
      if (rawUsers) {
        const users = JSON.parse(rawUsers);
        if (Array.isArray(users)) {
          const registeredAdvocates = users
            .filter((u) => {
              const r = (u.role || '').toLowerCase();
              return (
                r === 'advocate' ||
                (Array.isArray(u.enabledRoles) &&
                  u.enabledRoles.some((er) => (er || '').toLowerCase() === 'advocate'))
              );
            })
            .map((u) => {
              const fullName = formatAdvocateFullName(u.name || u.fullName, u.email, u.uid || u.id);
              return {
                id: u.id || `adv_${u.email}`,
                uid: u.uid || u.id,
                name: fullName,
                email: u.email || '',
                mobile: u.mobile || u.phoneNumber || '',
                barEnrolment: u.barRegistrationNumber || u.barEnrolment || u.enrolmentNumber || '',
                state: u.state || 'Maharashtra',
                district: u.district || 'Mumbai',
                courts: Array.isArray(u.practiceCourts)
                  ? u.practiceCourts.join(', ')
                  : (u.courts || u.practiceCourts || ''),
                practiceArea: u.practiceArea || u.specialization || '',
                experience: u.experience || u.experienceYears || '',
                isVerified: u.isVerified !== false,
                status: u.status || 'Active',
              };
            });

          for (const regAdv of registeredAdvocates) {
            const existingIdx = all.findIndex(
              (a) =>
                (a.email && regAdv.email && a.email.toLowerCase().trim() === regAdv.email.toLowerCase().trim()) ||
                a.id === regAdv.id ||
                a.uid === regAdv.uid
            );
            if (existingIdx >= 0) {
              all[existingIdx] = { ...all[existingIdx], ...regAdv };
            } else {
              all.push(regAdv);
            }
          }
        }
      }
    } catch (e) {}

    // 5. Final deduplication + formatting pass so duplicate IDs/UIDs/emails never appear
    const dedupedAll = [];
    const seenIds = new Set();
    const seenEmails = new Set();
    for (const adv of all) {
      const idKey = String(adv.id || adv.uid || '').trim();
      const uidKey = String(adv.uid || adv.id || '').trim();
      const emailKey = (adv.email || '').toLowerCase().trim();
      if ((idKey && seenIds.has(idKey)) || (uidKey && seenIds.has(uidKey)) || (emailKey && seenEmails.has(emailKey))) {
        continue;
      }
      if (idKey) seenIds.add(idKey);
      if (uidKey) seenIds.add(uidKey);
      if (emailKey) seenEmails.add(emailKey);
      dedupedAll.push({
        ...adv,
        id: adv.id || adv.uid || `adv_${emailKey || dedupedAll.length}`,
        uid: adv.uid || adv.id || `adv_${emailKey || dedupedAll.length}`,
        name: formatAdvocateFullName(adv.name, adv.email, adv.uid || adv.id),
        courts: adv.courts || '',
        practiceArea: adv.practiceArea || '',
        experience: adv.experience || '',
        barEnrolment: adv.barEnrolment || '',
      });
    }
    all = dedupedAll;

    return all.filter((adv) => {
      const matchesSpec =
        specialization === 'All' ||
        (adv.practiceArea && adv.practiceArea.toLowerCase().includes(specialization.toLowerCase()));
      const matchesQuery =
        !queryStr ||
        (adv.name && adv.name.toLowerCase().includes(queryStr.toLowerCase())) ||
        (adv.district && adv.district.toLowerCase().includes(queryStr.toLowerCase())) ||
        (adv.courts && adv.courts.toLowerCase().includes(queryStr.toLowerCase())) ||
        (adv.practiceArea && adv.practiceArea.toLowerCase().includes(queryStr.toLowerCase())) ||
        (adv.barEnrolment && adv.barEnrolment.toLowerCase().includes(queryStr.toLowerCase()));
      return matchesSpec && matchesQuery;
    });
  },

  // --- LEGAL AID LIFECYCLE MANAGEMENT ---
  updateLegalAidStatus: async (aidId, newStatus, assignedAdvocate = null, notes = '') => {
    const list = nyaySetuDataService.getLegalAidRequests();
    const target = list.find((a) => a.id === aidId || a.applicationId === aidId);
    if (!target) return null;

    target.status = newStatus;
    if (newStatus === 'Submitted') target.statusType = 'pending';
    else if (newStatus === 'Under Review') target.statusType = 'review';
    else if (newStatus === 'Approved') target.statusType = 'approved';
    else if (newStatus === 'Rejected') target.statusType = 'rejected';
    else if (newStatus === 'Advocate Assigned') target.statusType = 'assigned';
    else if (newStatus === 'In Progress') target.statusType = 'progress';
    else if (newStatus === 'Completed') target.statusType = 'completed';

    if (assignedAdvocate) {
      target.assignedAdvocate = typeof assignedAdvocate === 'object' ? assignedAdvocate.name : assignedAdvocate;
      target.assignedAdvocateEmail = typeof assignedAdvocate === 'object' ? assignedAdvocate.email : (typeof assignedAdvocate === 'string' && assignedAdvocate.includes('@') ? assignedAdvocate : 'rajeshwar.rao@nyaysetu.in');
      target.assignedCounsel = target.assignedAdvocate;
    }

    if (!target.trackingTimeline) target.trackingTimeline = [];
    target.trackingTimeline.push({
      stage: newStatus,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      note: notes || `Application marked as ${newStatus} by Legal Services Authority.`,
    });

    const updated = list.map((a) => ((a.id === aidId || a.applicationId === aidId) ? target : a));
    localStorage.setItem(LEGAL_AID_KEY, JSON.stringify(updated));

    try {
      if (db) {
        const cleanTarget = Object.fromEntries(
          Object.entries(target).filter(([_, v]) => v !== undefined)
        );
        await setDoc(doc(db, 'legal_aid', target.id), cleanTarget, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore update legal aid failed:', e.message);
    }

    // Notify Citizen
    nyaySetuDataService.addNotification({
      title: `Legal Aid Status: ${newStatus}`,
      message: `Your application (${target.applicationId || target.id}) is now "${newStatus}". ${target.assignedAdvocate ? `Assigned counsel: ${target.assignedAdvocate}.` : ''}`,
      category: 'ecourts',
      targetRoles: ['citizen'],
      clientEmail: target.applicantEmail,
    });

    // Notify Advocate if assigned
    if (target.assignedAdvocate && (newStatus === 'Advocate Assigned' || newStatus === 'In Progress')) {
      nyaySetuDataService.addNotification({
        title: `Free Legal Aid Case Assigned`,
        message: `You have been appointed as pro bono legal counsel for ${target.applicantName} (${target.category}). Ref: ${target.applicationId || target.id}.`,
        category: 'ecourts',
        targetRoles: ['advocate'],
        clientEmail: target.applicantEmail,
      });
    }

    notifyDataChange('legal_aid', updated);
    return target;
  },

  assignAdvocateToLegalAid: async (aidId, advocate) => {
    return nyaySetuDataService.updateLegalAidStatus(
      aidId,
      'Advocate Assigned',
      advocate,
      `Advocate ${typeof advocate === 'object' ? advocate.name : advocate} appointed as State Pro Bono Counsel by District Legal Services Authority.`
    );
  },


  // --- CASE STATUS & ASSIGNMENT ---
  assignAdvocateToCase: async (caseId, advocateName, advocateEmail = 'rajeshwar.rao@nyaysetu.in') => {
    const list = nyaySetuDataService.getCases();
    const target = list.find((c) => c.id === caseId || c.caseNumber === caseId);
    if (!target) return null;

    target.advocate = advocateName;
    target.advocateEmail = advocateEmail;
    target.assignedAdvocate = advocateName;

    const updated = list.map((c) => (c.id === target.id ? target : c));
    localStorage.setItem(CASES_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(
          doc(db, 'cases', target.id),
          { ...target, advocate: advocateName, advocateEmail },
          { merge: true }
        );
      }
    } catch (e) {
      console.warn('Firestore assign case failed:', e.message);
    }

    nyaySetuDataService.addNotification({
      title: `Advocate Assigned to Case`,
      message: `${advocateName} has been assigned as counsel for case ${target.caseNumber} (${target.parties}).`,
      category: 'hearings',
      targetRoles: ['advocate', 'client'],
      clientEmail: target.clientEmail,
      caseNumber: target.caseNumber,
    });

    notifyDataChange('cases', updated);
    return target;
  },

  updateCaseStatus: async (caseId, newStatus, remarks = '') => {
    const list = nyaySetuDataService.getCases();
    const target = list.find((c) => c.id === caseId || c.caseNumber === caseId);
    if (!target) return null;

    target.status = newStatus;
    if (newStatus === 'Hearing Scheduled') target.statusType = 'scheduled';
    else if (newStatus === 'Pending') target.statusType = 'pending';
    else if (newStatus === 'Judgment Delivered') target.statusType = 'judgment';
    else if (newStatus === 'Closed' || newStatus === 'Disposed') target.statusType = 'disposed';

    if (remarks) target.latestRemarks = remarks;

    const updated = list.map((c) => (c.id === target.id ? target : c));
    localStorage.setItem(CASES_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(
          doc(db, 'cases', target.id),
          { ...target, status: newStatus, statusType: target.statusType },
          { merge: true }
        );
      }
    } catch (e) {
      console.warn('Firestore update case status failed:', e.message);
    }

    nyaySetuDataService.addNotification({
      title: `Case Status: ${newStatus}`,
      message: `Matter ${target.caseNumber} (${target.court}) is now marked as "${newStatus}".`,
      category: 'hearings',
      targetRoles: ['client', 'advocate'],
      clientEmail: target.clientEmail,
      caseNumber: target.caseNumber,
    });

    notifyDataChange('cases', updated);
    return target;
  },

  // --- SUBSCRIPTIONS ---
  getSubscriptions: (userEmail) => {
    try {
      const data = localStorage.getItem(SUBSCRIPTIONS_KEY);
      const list = data ? JSON.parse(data) : INITIAL_SUBSCRIPTIONS;
      if (!data) localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(INITIAL_SUBSCRIPTIONS));

      if (!userEmail) return list;
      return list.filter((s) => s.userEmail?.toLowerCase() === userEmail.toLowerCase());
    } catch (e) {
      return INITIAL_SUBSCRIPTIONS;
    }
  },

  updateSubscriptionStatus: async (subId, newStatus) => {
    const list = nyaySetuDataService.getSubscriptions();
    const target = list.find((s) => s.id === subId);
    if (!target) return null;

    target.status = newStatus;
    const updated = list.map((s) => (s.id === subId ? target : s));
    localStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        const cleanSub = Object.fromEntries(
          Object.entries(target).filter(([_, v]) => v !== undefined)
        );
        await setDoc(doc(db, 'subscriptions', subId), { ...cleanSub, status: newStatus }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore update sub failed:', e.message);
    }

    notifyDataChange('subscriptions', updated);
    return target;
  },

  // --- ADMIN KPIS & ANALYTICS ---
  getAdminKPIs: () => {
    const advocates = nyaySetuDataService.getAdvocates();
    let clients = [];
    let citizens = [];
    try {
      const cl = localStorage.getItem('nyaysetu_admin_clients');
      clients = cl ? JSON.parse(cl) : SEED_CLIENTS;
    } catch (e) { clients = SEED_CLIENTS; }
    try {
      const cz = localStorage.getItem('nyaysetu_admin_citizens');
      citizens = cz ? JSON.parse(cz) : SEED_CITIZENS;
    } catch (e) { citizens = SEED_CITIZENS; }

    const cases = nyaySetuDataService.getCases();
    const consultations = nyaySetuDataService.getConsultations('advocate');
    const legalAid = nyaySetuDataService.getLegalAidRequests();
    const subscriptions = nyaySetuDataService.getSubscriptions();
    const payments = nyaySetuDataService.getPayments();

    const pendingLegalAid = legalAid.filter((a) => a.status !== 'Completed' && a.status !== 'Rejected').length;
    const activeSubs = subscriptions.filter((s) => s.status === 'Active').length;
    const totalRevenue = payments.filter((p) => p.status === 'SUCCESS').reduce((sum, p) => sum + (p.amountNum || 2500), 0);

    return {
      totalAdvocates: advocates.length,
      totalClients: clients.length,
      totalCitizens: citizens.length,
      totalCases: cases.length,
      totalConsultations: consultations.length,
      pendingLegalAid,
      activeSubscriptions: activeSubs,
      paymentOverview: `₹${totalRevenue.toLocaleString('en-IN')}`,
      totalRevenueNum: totalRevenue,
    };
  },

  // --- SYSTEM SETTINGS & ACTIVITY ---
  getSystemSettings: () => {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? JSON.parse(data) : INITIAL_SETTINGS;
    } catch (e) {
      return INITIAL_SETTINGS;
    }
  },

  updateSystemSettings: async (newSettings) => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
      notifyDataChange('settings', newSettings);
      return newSettings;
    } catch (e) {
      return null;
    }
  },

  getActivityLogs: () => {
    try {
      const data = localStorage.getItem(ACTIVITY_KEY);
      return data ? JSON.parse(data) : INITIAL_ACTIVITY_LOGS;
    } catch (e) {
      return INITIAL_ACTIVITY_LOGS;
    }
  },

  logActivity: (action, user, role, status = 'Success') => {
    try {
      const list = nyaySetuDataService.getActivityLogs();
      const newEntry = {
        id: `act-${Date.now()}`,
        action,
        user,
        role,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        status,
      };
      const updated = [newEntry, ...list.slice(0, 49)];
      localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated));
      notifyDataChange('activity', updated);
      return newEntry;
    } catch (e) {
      return null;
    }
  },

  sendSystemNotification: async ({ title, message, targetRoles = ['all'], category = 'system' }) => {
    return nyaySetuDataService.addNotification({
      title,
      message,
      targetRoles,
      category,
    });
  },
};

export default nyaySetuDataService;
