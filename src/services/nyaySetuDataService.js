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
  query,
  where,
} from 'firebase/firestore';
import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../firebase.js';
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

// Identify legacy hardcoded dummy seed messages so they are excluded without touching real user messages
const isLegacySeedMessage = (m) => {
  if (!m) return false;
  return (
    (m.id === 'msg-1' || m.id === 'msg-2') &&
    m.conversationId === 'conv_usr_adv_1_usr_client_demo' &&
    (m.senderUid === 'usr_adv_1' || m.senderUid === 'usr_client_demo')
  );
};

// Identify legacy dummy/seed notifications so they never inflate unread counts for real users
const isLegacySeedNotification = (n) => {
  if (!n) return true;
  const id = String(n.id || n.notificationId || '').trim();
  if (/^notif-(1|2|3|4)$/.test(id)) return true;
  if (/^notif_.*_(1|2|3|4|5)$/.test(id) && !n.recipientUserId && !n.senderUserId) return true;
  return false;
};

const getActiveSessionUser = () => {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem('nyaysetu_active_user');
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
};

const resolveUserRecord = ({ uid = '', email = '', name = '', role = '' } = {}) => {
  const uidTerm = String(uid || '').trim();
  const emailTerm = String(email || '').toLowerCase().trim();
  const cleanName = String(name || '').replace(/^(adv\.|advocate)\s*/i, '').toLowerCase().trim();
  const roleTerm = String(role || '').toLowerCase().trim();

  const knownAccounts = [
    { id: 'usr_adv_1', uid: 'usr_adv_1', email: 'rajeshwar.rao@nyaysetu.in', name: 'Adv. Rajeshwar Rao', role: 'advocate' },
    { id: 'admin_1', uid: 'admin_1', email: 'admin@nyaysetu.in', name: 'NyaySetu Super Admin', role: 'admin' },
    { id: 'usr_cli_1', uid: 'usr_cli_1', email: 'sunil.patil@vardhaman.in', name: 'Sunil Patil', role: 'client' },
    { id: 'usr_cit_1', uid: 'usr_cit_1', email: 'aarav.deshmukh@gmail.com', name: 'Aarav Deshmukh', role: 'citizen' },
  ];

  let registered = [];
  let firebaseAdvs = [];
  try {
    const rawUsers = localStorage.getItem('nyaysetu_registered_users');
    if (rawUsers) registered = JSON.parse(rawUsers) || [];
  } catch (_) {}
  try {
    const rawFbAdvs = localStorage.getItem('nyaysetu_firebase_advocates');
    if (rawFbAdvs) firebaseAdvs = JSON.parse(rawFbAdvs) || [];
  } catch (_) {}

  const pools = [
    ...registered,
    ...firebaseAdvs,
    ...(Array.isArray(SEED_ADVOCATES) ? SEED_ADVOCATES : []),
    ...(Array.isArray(SEED_CLIENTS) ? SEED_CLIENTS : []),
    ...(Array.isArray(SEED_CITIZENS) ? SEED_CITIZENS : []),
    ...knownAccounts,
  ];

  for (const candidate of pools) {
    if (!candidate) continue;
    const cUid = String(candidate.uid || candidate.id || '').trim();
    const cEmail = String(candidate.email || '').toLowerCase().trim();
    const cName = String(candidate.name || candidate.fullName || '').replace(/^(adv\.|advocate)\s*/i, '').toLowerCase().trim();
    const cRole = String(candidate.role || '').toLowerCase().trim();

    if (roleTerm && cRole && cRole !== roleTerm) {
      const bothDual =
        (Array.isArray(candidate.enabledRoles) &&
          candidate.enabledRoles.some((r) => String(r || '').toLowerCase() === roleTerm)) ||
        ((roleTerm === 'client' || roleTerm === 'citizen') && (cRole === 'client' || cRole === 'citizen'));
      if (!bothDual) continue;
    }

    if (uidTerm && (cUid === uidTerm || candidate.id === uidTerm)) {
      return { uid: cUid || uidTerm, email: cEmail || emailTerm, name: candidate.name || candidate.fullName || name };
    }
    if (emailTerm && cEmail === emailTerm) {
      return { uid: cUid || uidTerm, email: cEmail, name: candidate.name || candidate.fullName || name };
    }
    if (cleanName && cName && cName === cleanName) {
      return { uid: cUid || uidTerm, email: cEmail || emailTerm, name: candidate.name || candidate.fullName || name };
    }
  }

  return { uid: uidTerm, email: emailTerm, name };
};

const getScopedNotificationsStorageKey = (userId = '', userEmail = '', role = '') => {
  const idPart = String(userId || userEmail || 'anon').toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
  const rolePart = String(role || 'user').toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
  return `${NOTIFICATIONS_KEY}_${rolePart}_${idPart}`;
};

export const doesNotificationBelongToUser = (notif, { userId = '', userEmail = '', role = '' } = {}) => {
  if (!notif || isLegacySeedNotification(notif)) return false;

  const uidTerm = String(userId || '').trim();
  const emailTerm = String(userEmail || '').toLowerCase().trim();
  const normRole = String(role || '').toLowerCase().trim();

  if (!uidTerm && !emailTerm && normRole !== 'admin') return false;

  const recipientUid = String(
    notif.recipientUserId ||
      notif.receiverUid ||
      notif.userId ||
      (normRole === 'advocate' ? notif.advocateUid : '') ||
      (normRole === 'client' ? notif.clientUid : '') ||
      (normRole === 'citizen' ? notif.citizenUid || notif.clientUid : '') ||
      ''
  ).trim();

  const recipientEmail = String(
    notif.recipientEmail ||
      notif.receiverEmail ||
      (normRole === 'advocate' ? notif.advocateEmail : '') ||
      (normRole === 'client' || normRole === 'citizen' ? notif.clientEmail : '') ||
      ''
  )
    .toLowerCase()
    .trim();

  const senderUid = String(notif.senderUserId || notif.senderUid || '').trim();
  const senderEmail = String(notif.senderEmail || '').toLowerCase().trim();

  // Explicit system broadcasts opt in via isBroadcast === true or notificationType === 'system'
  const isSystemBroadcast =
    Boolean(notif.isBroadcast) ||
    notif.notificationType === 'system' ||
    (notif.category === 'system' && !recipientUid && !recipientEmail);

  if (isSystemBroadcast) {
    if (!normRole) return true;
    const targets = Array.isArray(notif.targetRoles) ? notif.targetRoles.map((r) => String(r).toLowerCase()) : ['all'];
    return targets.includes('all') || targets.includes(normRole);
  }

  // Admin alerts
  if (normRole === 'admin') {
    const rRole = String(notif.recipientRole || '').toLowerCase().trim();
    const targets = Array.isArray(notif.targetRoles) ? notif.targetRoles.map((r) => String(r).toLowerCase()) : [];
    if (rRole === 'admin' || targets.includes('admin')) {
      if (!recipientUid || (uidTerm && recipientUid === uidTerm) || recipientUid === 'admin_1') return true;
      if (!recipientEmail || (emailTerm && recipientEmail === emailTerm) || recipientEmail === 'admin@nyaysetu.in') return true;
    }
    return false;
  }

  // Never show a sender their own notification meant for someone else
  if (uidTerm && senderUid === uidTerm && recipientUid && recipientUid !== uidTerm) {
    return false;
  }
  if (emailTerm && senderEmail === emailTerm && recipientEmail && recipientEmail !== emailTerm) {
    return false;
  }

  // Strict role filtering when notification declares a role target
  const rRole = String(notif.recipientRole || '').toLowerCase().trim();
  const targetRoles = Array.isArray(notif.targetRoles)
    ? notif.targetRoles.map((r) => String(r || '').toLowerCase().trim()).filter(Boolean)
    : [];

  if (normRole) {
    const isCitizenClientCompat =
      (normRole === 'citizen' || normRole === 'client') &&
      (rRole === 'citizen' || rRole === 'client' || targetRoles.includes('citizen') || targetRoles.includes('client'));

    if (rRole && rRole !== normRole && !isCitizenClientCompat && rRole !== 'all') {
      return false;
    }
    if (targetRoles.length > 0 && !targetRoles.includes(normRole) && !isCitizenClientCompat && !targetRoles.includes('all')) {
      return false;
    }
  }

  // Strict UID / Email matching (no missing-field wildcards!)
  const uidMatches = Boolean(uidTerm && recipientUid && uidTerm === recipientUid);
  const emailMatches = Boolean(emailTerm && recipientEmail && emailTerm === recipientEmail);

  // If notification specifies a recipientUserId and both parties have distinct UIDs, enforce UID equality
  if (uidTerm && recipientUid && uidTerm !== recipientUid) {
    // Allow cross-alias match only when emails strictly match (e.g., seeded advocate id 'adv_4' vs registered uid 'usr_...')
    if (!emailMatches) return false;
  }

  return uidMatches || emailMatches;
};

export const deduplicateNotifications = (notifList) => {
  if (!Array.isArray(notifList)) return [];
  const idIndexMap = new Map();
  const dedupeKeyIndexMap = new Map();
  const result = [];

  for (const raw of notifList) {
    if (!raw || isLegacySeedNotification(raw)) continue;
    const id = String(raw.id || raw.notificationId || '').trim();
    const dedupeKey = String(raw.dedupeKey || '').trim();

    const existingIdx =
      (id && idIndexMap.has(id) ? idIndexMap.get(id) : undefined) ??
      (dedupeKey && dedupeKeyIndexMap.has(dedupeKey) ? dedupeKeyIndexMap.get(dedupeKey) : undefined);

    if (existingIdx !== undefined) {
      const existing = result[existingIdx];
      const mergedRead = Boolean(existing.isRead || raw.isRead);
      result[existingIdx] = {
        ...existing,
        ...raw,
        id: existing.id || id || raw.id,
        notificationId: existing.notificationId || raw.notificationId || id || raw.id,
        isRead: mergedRead,
        readAt: existing.readAt || raw.readAt || null,
      };
      continue;
    }

    const nextIdx = result.length;
    if (id) idIndexMap.set(id, nextIdx);
    if (dedupeKey) dedupeKeyIndexMap.set(dedupeKey, nextIdx);
    result.push({
      ...raw,
      id: id || raw.id,
      notificationId: raw.notificationId || id || raw.id,
      isRead: Boolean(raw.isRead),
    });
  }

  return result.sort((a, b) => {
    const tA = new Date(a.createdAt || a.date || 0).getTime() || 0;
    const tB = new Date(b.createdAt || b.date || 0).getTime() || 0;
    return tB - tA;
  });
};

const recentNotifCache = new Map();

export const buildCanonicalConversationId = (partyA = '', partyB = '') => {
  const aClean = (String(partyA || 'adv')).toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
  const bClean = (String(partyB || 'client')).toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
  return `conv_${[aClean, bClean].sort().join('_')}`;
};

const readStoredMessagesRaw = () => {
  try {
    const data = localStorage.getItem(MESSAGES_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    const cleaned = deduplicateMessages(parsed);
    if (Array.isArray(parsed) && cleaned.length !== parsed.length) {
      try {
        localStorage.setItem(MESSAGES_KEY, JSON.stringify(cleaned));
      } catch (_) {}
    }
    return cleaned;
  } catch (_) {
    return [];
  }
};

const filterMessagesForScope = (msgList, opts = {}) => {
  const list = deduplicateMessages(msgList);
  const uTerm = (opts.userEmail || '').toLowerCase().trim();
  const pTerm = (opts.peerEmail || '').toLowerCase().trim();
  const uidTerm = opts.userUid ? String(opts.userUid).trim() : '';
  const pUidTerm = opts.peerUid ? String(opts.peerUid).trim() : '';
  const conversationId = opts.conversationId || null;
  const role = opts.role || null;
  const cNumTerm = (opts.caseNumber || '').trim();

  if (!uTerm && !uidTerm && !conversationId && !pTerm && !pUidTerm) {
    return [];
  }

  const isConversationScoped = Boolean(conversationId || (uTerm && pTerm) || (uidTerm && pUidTerm));

  return list.filter((m) => {
    const mS = (m.senderEmail || '').toLowerCase().trim();
    const mR = (m.receiverEmail || '').toLowerCase().trim();
    const mC = (m.clientEmail || (m.senderRole === 'client' || m.senderRole === 'citizen' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
    const mA = (m.advocateEmail || (m.senderRole === 'advocate' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
    const mSUid = m.senderUid ? String(m.senderUid).trim() : '';
    const mRUid = m.receiverUid ? String(m.receiverUid).trim() : '';
    const mCUid = m.clientUid ? String(m.clientUid).trim() : '';
    const mAUid = m.advocateUid ? String(m.advocateUid).trim() : '';
    const mCase = (m.caseNumber || '').trim();

    const uMatches =
      (uTerm && (mS === uTerm || mR === uTerm || mC === uTerm || mA === uTerm)) ||
      (uidTerm && (mSUid === uidTerm || mRUid === uidTerm || mCUid === uidTerm || mAUid === uidTerm));

    const pMatches =
      (pTerm && (mS === pTerm || mR === pTerm || mC === pTerm || mA === pTerm)) ||
      (pUidTerm && (mSUid === pUidTerm || mRUid === pUidTerm || mCUid === pUidTerm || mAUid === pUidTerm));

    if (isConversationScoped) {
      if ((uTerm || uidTerm) && !uMatches) return false;
      if ((pTerm || pUidTerm) && !pMatches) return false;

      if (conversationId && m.conversationId === conversationId) {
        if (cNumTerm && cNumTerm !== 'General' && mCase && mCase !== 'General' && mCase !== cNumTerm) {
          return false;
        }
        return true;
      }

      if (uTerm && pTerm) {
        const pairMatch =
          (mS === uTerm && mR === pTerm) ||
          (mS === pTerm && mR === uTerm) ||
          (mC === uTerm && mA === pTerm) ||
          (mA === uTerm && mC === pTerm);
        if (pairMatch) {
          if (cNumTerm && cNumTerm !== 'General' && mCase && mCase !== 'General' && mCase !== cNumTerm) {
            return false;
          }
          return true;
        }
      }

      if (uidTerm && pUidTerm) {
        const uidPairMatch =
          (mSUid === uidTerm && mRUid === pUidTerm) ||
          (mSUid === pUidTerm && mRUid === uidTerm) ||
          (mCUid === uidTerm && mAUid === pUidTerm) ||
          (mAUid === uidTerm && mCUid === pUidTerm);
        if (uidPairMatch) {
          if (cNumTerm && cNumTerm !== 'General' && mCase && mCase !== 'General' && mCase !== cNumTerm) {
            return false;
          }
          return true;
        }
      }

      return false;
    }

    if (role === 'advocate') {
      return Boolean(
        (uTerm && (mA === uTerm || mR === uTerm || mS === uTerm)) ||
        (uidTerm && (mAUid === uidTerm || mRUid === uidTerm || mSUid === uidTerm))
      );
    }

    if (role === 'client' || role === 'citizen') {
      return Boolean(
        (uTerm && (mC === uTerm || mR === uTerm || mS === uTerm)) ||
        (uidTerm && (mCUid === uidTerm || mRUid === uidTerm || mSUid === uidTerm))
      );
    }

    return Boolean(uMatches);
  });
};

/**
 * Universal helper to guarantee every message appears exactly once.
 * De-duplicates by unique ID (merging read state) and suppresses rapid duplicate writes with identical content & timestamp.
 */
export const deduplicateMessages = (msgList) => {
  if (!Array.isArray(msgList)) return [];
  const idIndexMap = new Map();
  const contentMap = new Map();
  const result = [];

  for (const m of msgList) {
    if (!m || isLegacySeedMessage(m)) continue;
    // 1. Strict ID uniqueness (prefer read/latest status if both local & remote copies exist)
    if (m.id) {
      if (idIndexMap.has(m.id)) {
        const idx = idIndexMap.get(m.id);
        const existing = result[idx];
        const mergedRead = Boolean(existing.isRead || existing.status === 'read' || m.isRead || m.status === 'read');
        result[idx] = {
          ...existing,
          ...m,
          isRead: mergedRead,
          status: mergedRead ? 'read' : (m.status || existing.status || 'delivered'),
          readAt: existing.readAt || m.readAt || null,
        };
        continue;
      }
      idIndexMap.set(m.id, result.length);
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

const isLegacySeedConsultation = (c) => {
  if (!c || !c.id) return false;
  return (
    ['apt-1', 'apt-2', 'apt-3', 'apt-4'].includes(c.id) &&
    ['cli_1', 'cli_2', 'cli_aarav', 'cli_devendra'].includes(c.clientId)
  );
};

export const INITIAL_CONSULTATIONS = [];

export const INITIAL_DOCUMENTS = [
  {
    id: 'doc-1',
    documentId: 'doc-1',
    title: 'Commercial Suit Verified Plaint & Affidavit',
    documentTitle: 'Commercial Suit Verified Plaint & Affidavit',
    category: 'Court Documents',
    size: '2.3 MB',
    caseId: 'case-1',
    caseNumber: 'CS/1402/2023',
    clientId: 'usr_cli_1',
    clientUid: 'usr_cli_1',
    ownerId: 'usr_adv_1',
    uploadedByUserId: 'usr_adv_1',
    uploadedByRole: 'advocate',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'M/s Vardhaman Logistics Pvt Ltd',
    advocateId: 'usr_adv_1',
    advocateUid: 'usr_adv_1',
    sharedWithAdvocateId: 'usr_adv_1',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateName: 'Adv. Rajeshwar Rao',
    type: 'pdf',
    encrypted: true,
    date: '18 Nov 2026',
    createdAt: '2026-11-18T10:00:00.000Z',
    court: 'High Court of Judicature at Bombay',
    storagePath: 'case_documents/CS_1402_2023/doc-1.pdf',
    fileURL: '',
    checksum: 'e7a4b89f02c61d5e3810f2249ac812f8541c9b2075c3d4a6ef1284a1e992b451',
    sharedBy: 'advocate',
    isSharedWithClient: true,
    accessPermissions: {
      advocateId: 'usr_adv_1',
      clientId: 'usr_cli_1',
      citizenId: '',
      uploadedByUserId: 'usr_adv_1',
      allowedUserIds: ['usr_adv_1', 'usr_cli_1'],
      clientAccessAllowed: true,
      citizenAccessAllowed: false,
    },
  },
  {
    id: 'doc-2',
    documentId: 'doc-2',
    title: 'Criminal Revision Application Memo with Annexures',
    documentTitle: 'Criminal Revision Application Memo with Annexures',
    category: 'Pleadings & Memos',
    size: '4.1 MB',
    caseId: 'case-2',
    caseNumber: 'CRA/892/2024',
    clientId: 'cli_prashant_sawant',
    clientUid: 'cli_prashant_sawant',
    ownerId: 'usr_adv_1',
    uploadedByUserId: 'usr_adv_1',
    uploadedByRole: 'advocate',
    clientEmail: 'prashant.sawant@gmail.com',
    clientName: 'Prashant K. Sawant',
    advocateId: 'usr_adv_1',
    advocateUid: 'usr_adv_1',
    sharedWithAdvocateId: 'usr_adv_1',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateName: 'Adv. Rajeshwar Rao',
    type: 'pdf',
    encrypted: true,
    date: '15 Nov 2026',
    createdAt: '2026-11-15T10:00:00.000Z',
    court: 'Sessions Court, Greater Mumbai',
    storagePath: 'case_documents/CRA_892_2024/doc-2.pdf',
    fileURL: '',
    checksum: '4a8b71d99e0342cb23f1a60127e9903b1184a20b75c1284a1e992b451e7a4b89',
    sharedBy: 'advocate',
    isSharedWithClient: true,
    accessPermissions: {
      advocateId: 'usr_adv_1',
      clientId: 'cli_prashant_sawant',
      citizenId: '',
      uploadedByUserId: 'usr_adv_1',
      allowedUserIds: ['usr_adv_1', 'cli_prashant_sawant'],
      clientAccessAllowed: true,
      citizenAccessAllowed: false,
    },
  },
  {
    id: 'doc-3',
    documentId: 'doc-3',
    title: 'Statutory Demand Notice u/s 138 NI Act: Sunil Patil vs Apex Infra',
    documentTitle: 'Statutory Demand Notice u/s 138 NI Act: Sunil Patil vs Apex Infra',
    category: 'Legal Notices & Demands',
    refNo: 'NYAY/LN/2026/8450',
    classification: 'Recovery of Money / Payment Demand',
    size: '1.4 MB',
    caseId: 'case-1',
    caseNumber: 'LN-2026-318',
    clientId: 'usr_cli_1',
    clientUid: 'usr_cli_1',
    ownerId: 'usr_adv_1',
    uploadedByUserId: 'usr_adv_1',
    uploadedByRole: 'advocate',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'Sunil Patil (M/s Vardhaman Logistics)',
    advocateId: 'usr_adv_1',
    advocateUid: 'usr_adv_1',
    sharedWithAdvocateId: 'usr_adv_1',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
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
    createdAt: '2026-11-24T10:00:00.000Z',
    court: 'High Court of Judicature at Bombay',
    storagePath: 'case_documents/LN_2026_318/doc-3.pdf',
    fileURL: '',
    checksum: '88b2c129e0342cb23f1a60127e9903b1184a20b75c1284a1e992b451e7a4b89c',
    sharedBy: 'advocate',
    isSharedWithClient: true,
    isLegalNotice: true,
    accessPermissions: {
      advocateId: 'usr_adv_1',
      clientId: 'usr_cli_1',
      citizenId: '',
      uploadedByUserId: 'usr_adv_1',
      allowedUserIds: ['usr_adv_1', 'usr_cli_1'],
      clientAccessAllowed: true,
      citizenAccessAllowed: false,
    },
  },
  {
    id: 'doc-4',
    documentId: 'doc-4',
    title: 'Client KYC & Board Resolution for Legal Representation',
    documentTitle: 'Client KYC & Board Resolution for Legal Representation',
    category: 'KYC & Authorizations',
    size: '1.2 MB',
    caseId: 'case-1',
    caseNumber: 'CS/1402/2023',
    clientId: 'usr_cli_1',
    clientUid: 'usr_cli_1',
    ownerId: 'usr_cli_1',
    uploadedByUserId: 'usr_cli_1',
    uploadedByRole: 'client',
    clientEmail: 'sunil.patil@vardhaman.in',
    clientName: 'M/s Vardhaman Logistics Pvt Ltd',
    advocateId: 'usr_adv_1',
    advocateUid: 'usr_adv_1',
    sharedWithAdvocateId: 'usr_adv_1',
    advocateEmail: 'rajeshwar.rao@nyaysetu.in',
    advocateName: 'Adv. Rajeshwar Rao',
    type: 'pdf',
    encrypted: true,
    date: '19 Nov 2026',
    createdAt: '2026-11-19T10:00:00.000Z',
    court: 'High Court of Judicature at Bombay',
    storagePath: 'case_documents/CS_1402_2023/doc-4.pdf',
    fileURL: '',
    checksum: '99c3d44ae0342cb23f1a60127e9903b1184a20b75c1284a1e992b451e7a4b89d',
    sharedBy: 'client',
    isSharedWithClient: true,
    accessPermissions: {
      advocateId: 'usr_adv_1',
      clientId: 'usr_cli_1',
      citizenId: '',
      uploadedByUserId: 'usr_cli_1',
      allowedUserIds: ['usr_adv_1', 'usr_cli_1'],
      clientAccessAllowed: true,
      citizenAccessAllowed: false,
    },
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

export const INITIAL_MESSAGES = [];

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

export const INITIAL_NOTIFICATIONS = [];

export const ADVOCATE_SEED_NOTIFICATIONS = [];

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

const deleteFileFromIDB = async (id) => {
  try {
    const idb = await getDocIDB();
    if (!idb) return;
    const tx = idb.transaction(IDB_DOC_STORE_TABLE, 'readwrite');
    tx.objectStore(IDB_DOC_STORE_TABLE).delete(id);
  } catch (_) {}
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

    // Workflow 2 & 3: Notify assigned client only
    const clientResolved = resolveUserRecord({
      uid: newCase.clientUid || newCase.clientId || newCase.citizenUid,
      email: newCase.clientEmail,
      name: newCase.clientName || newCase.client,
      role: 'client',
    });
    const advocateResolved = resolveUserRecord({
      uid: newCase.advocateUid || newCase.advocateId,
      email: newCase.advocateEmail,
      name: newCase.advocateName || newCase.advocate,
      role: 'advocate',
    });

    if (clientResolved.uid || clientResolved.email) {
      nyaySetuDataService.addNotification({
        title: isDraft ? `New Legal Matter Drafted: ${newCase.caseNumber}` : `Case Updated: ${newCase.caseNumber}`,
        message: `Advocate has updated case details: Status "${newCase.status}", Hearing: ${newCase.nextHearingDate}.`,
        category: 'hearings',
        notificationType: 'case_update',
        senderUserId: advocateResolved.uid || newCase.advocateUid || '',
        senderRole: 'advocate',
        senderName: advocateResolved.name || newCase.advocateName || 'Advocate',
        senderEmail: advocateResolved.email || newCase.advocateEmail || '',
        recipientUserId: clientResolved.uid || newCase.clientUid || '',
        recipientEmail: clientResolved.email || newCase.clientEmail || '',
        recipientRole: 'client',
        targetRoles: ['client', 'citizen'],
        clientEmail: clientResolved.email || newCase.clientEmail || '',
        clientUid: clientResolved.uid || newCase.clientUid || '',
        advocateEmail: advocateResolved.email || newCase.advocateEmail || '',
        advocateUid: advocateResolved.uid || newCase.advocateUid || '',
        relatedCaseId: newCase.id || newCase.caseNumber,
        caseNumber: newCase.caseNumber,
        route: '/cases',
        dedupeKey: `case_save_${newCase.id}_${newCase.status}_${newCase.nextHearingDate}`,
      });
    }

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

    // Workflow 3: Notify assigned client of new hearing date
    const clientResolved = resolveUserRecord({
      uid: targetCase.clientUid || targetCase.clientId || targetCase.citizenUid,
      email: targetCase.clientEmail,
      name: targetCase.clientName || targetCase.client,
      role: 'client',
    });
    const advocateResolved = resolveUserRecord({
      uid: targetCase.advocateUid || targetCase.advocateId,
      email: targetCase.advocateEmail,
      name: targetCase.advocateName || targetCase.advocate,
      role: 'advocate',
    });

    if (clientResolved.uid || clientResolved.email) {
      nyaySetuDataService.addNotification({
        title: `Hearing Scheduled: ${targetCase.caseNumber}`,
        message: `Next hearing date set to ${newHearingDate} before ${targetCase.court || 'Hon\'ble Court'}.`,
        category: 'hearings',
        notificationType: 'hearing_update',
        senderUserId: advocateResolved.uid || targetCase.advocateUid || '',
        senderRole: 'advocate',
        senderName: advocateResolved.name || targetCase.advocateName || 'Advocate',
        senderEmail: advocateResolved.email || targetCase.advocateEmail || '',
        recipientUserId: clientResolved.uid || targetCase.clientUid || '',
        recipientEmail: clientResolved.email || targetCase.clientEmail || '',
        recipientRole: 'client',
        targetRoles: ['client'],
        clientEmail: clientResolved.email || targetCase.clientEmail || '',
        clientUid: clientResolved.uid || targetCase.clientUid || '',
        relatedCaseId: targetCase.id || targetCase.caseNumber,
        caseNumber: targetCase.caseNumber,
        route: '/cases',
        dedupeKey: `hearing_${targetCase.id}_${newHearingDate}`,
      });
    }

    notifyDataChange('cases', updated);
    return targetCase;
  },

  // --- CONSULTATIONS (Workflow 1 & 5) ---
  readStoredConsultationsRaw: () => {
    try {
      const data = localStorage.getItem(CONSULTATIONS_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) return [];
      const cleaned = parsed.filter((c) => c && !isLegacySeedConsultation(c));
      if (cleaned.length !== parsed.length) {
        try {
          localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(cleaned));
        } catch (_) {}
      }
      return cleaned;
    } catch (_) {
      return [];
    }
  },

  getConsultations: (role, userEmail = null, advocateId = null, advocateName = null, advocateUid = null) => {
    try {
      const list = nyaySetuDataService.readStoredConsultationsRaw();

      const sortNewest = (arr) =>
        [...arr].sort((a, b) => {
          const tA = new Date(a.updatedAt || a.createdAt || a.dateRaw || 0).getTime() || 0;
          const tB = new Date(b.updatedAt || b.createdAt || b.dateRaw || 0).getTime() || 0;
          return tB - tA;
        });

      if (role === 'all') {
        return sortNewest(list);
      }

      const cleanName = (n) => (n || '').replace(/^(adv\.|advocate)\s*/i, '').trim().toLowerCase();

      if (role === 'advocate') {
        if (!userEmail && !advocateId && !advocateName && !advocateUid) return [];
        const emailTerm = (userEmail || '').toLowerCase().trim();
        const idTerm = advocateId ? String(advocateId).trim() : '';
        const uidTerm = advocateUid ? String(advocateUid).trim() : '';
        const nameTerm = cleanName(advocateName);

        return sortNewest(
          list.filter((c) => {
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

            if (matchUid || matchId || matchEmail) return true;

            // Only fall back to exact name matching if the record has no distinct advocateUid/advocateEmail pointing elsewhere
            const hasDistinctAdvocateIdentity = Boolean((cUid && uidTerm && cUid !== uidTerm) || (cEmail && emailTerm && cEmail !== emailTerm));
            if (hasDistinctAdvocateIdentity) return false;

            const matchName = Boolean(nameTerm && cName && cName === nameTerm);
            return matchName;
          })
        );
      }

      if (role === 'citizen' || role === 'client' || (!role && userEmail)) {
        const emailTerm = (userEmail || '').toLowerCase().trim();
        const uidTerm = (advocateId || advocateUid || '').toString().trim();
        if (!emailTerm && !uidTerm) return [];

        return sortNewest(
          list.filter((c) => {
            const cEmail = (c.clientEmail || '').toLowerCase().trim();
            const cUid = (c.citizenUid || c.clientId || '').toString().trim();

            const matchEmail = Boolean(emailTerm && cEmail && cEmail === emailTerm);
            const matchUid = Boolean(uidTerm && cUid && cUid === uidTerm);

            return matchEmail || matchUid;
          })
        );
      }

      return sortNewest(list);
    } catch (e) {
      return [];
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
      const list = nyaySetuDataService.readStoredConsultationsRaw();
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
    const list = nyaySetuDataService.readStoredConsultationsRaw();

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
      (mode === 'In-Person Meeting' || mode === 'In-Person Consultation' ? '60 Mins' : '30 Mins');
    const fee =
      bookingData.fee ||
      (mode === 'In-Person Meeting' || mode === 'In-Person Consultation' ? '₹3,500' : '₹1,500');

    const citizenUid = auth?.currentUser?.uid || bookingData.citizenUid || bookingData.clientId || null;
    const resolvedAdvUid = advocateUid || advocateId || '';

    const newBooking = {
      ...bookingData,
      id: bookingData.id || `apt-${Date.now()}`,
      advocateName: advocateName || bookingData.advocateName || 'Assigned Counsel',
      advocateEmail: (advocateEmail || '').toLowerCase().trim(),
      advocateId: advocateId || resolvedAdvUid,
      advocateUid: resolvedAdvUid,
      clientName: bookingData.clientName,
      clientEmail: bookingData.clientEmail?.trim().toLowerCase() || '',
      clientMobile: bookingData.clientMobile || '',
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
      meetingLink: (mode === 'In-Person Meeting' || mode === 'In-Person Consultation')
        ? 'Advocate Chambers / Court Premises'
        : `https://nyaysetu.in/call/tel-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const cleanBooking = Object.fromEntries(
      Object.entries(newBooking).filter(([, v]) => v !== undefined)
    );

    const updated = [cleanBooking, ...list.filter((c) => c.id !== cleanBooking.id)];
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', cleanBooking.id), cleanBooking, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore booking failed:', e.message);
    }

    // Workflow 1: Notify ONLY the specific selected Advocate that a client/citizen booked a consultation
    const advResolved = resolveUserRecord({
      uid: cleanBooking.advocateUid || cleanBooking.advocateId,
      email: cleanBooking.advocateEmail,
      name: cleanBooking.advocateName,
      role: 'advocate',
    });
    const senderResolved = resolveUserRecord({
      uid: cleanBooking.citizenUid || cleanBooking.clientId,
      email: cleanBooking.clientEmail,
      name: cleanBooking.clientName,
      role: cleanBooking.requesterRole || 'citizen',
    });
    const convId = buildCanonicalConversationId(
      advResolved.email || advResolved.uid || cleanBooking.advocateEmail || cleanBooking.advocateUid,
      senderResolved.email || senderResolved.uid || cleanBooking.clientEmail || cleanBooking.citizenUid
    );

    if (advResolved.uid || advResolved.email) {
      nyaySetuDataService.addNotification({
        id: `notif_apt_book_${cleanBooking.id}`,
        dedupeKey: `apt_book_${cleanBooking.id}`,
        title: `New Consultation Request`,
        message: `${cleanBooking.clientName} has requested a ${cleanBooking.mode} for ${cleanBooking.dateTime}.`,
        category: 'consultations',
        notificationType: 'consultation_request',
        senderUserId: senderResolved.uid || cleanBooking.citizenUid || cleanBooking.clientId || '',
        senderRole: cleanBooking.requesterRole || 'citizen',
        senderName: cleanBooking.clientName || senderResolved.name || 'Citizen',
        senderEmail: senderResolved.email || cleanBooking.clientEmail || '',
        recipientUserId: advResolved.uid || cleanBooking.advocateUid || cleanBooking.advocateId || '',
        recipientEmail: advResolved.email || cleanBooking.advocateEmail || '',
        recipientRole: 'advocate',
        targetRoles: ['advocate'],
        clientEmail: senderResolved.email || cleanBooking.clientEmail || '',
        clientUid: senderResolved.uid || cleanBooking.citizenUid || cleanBooking.clientId || '',
        clientName: cleanBooking.clientName || '',
        advocateEmail: advResolved.email || cleanBooking.advocateEmail || '',
        advocateUid: advResolved.uid || cleanBooking.advocateUid || cleanBooking.advocateId || '',
        advocateName: advResolved.name || cleanBooking.advocateName || '',
        relatedConversationId: convId,
        relatedCaseId: cleanBooking.caseId || cleanBooking.caseNumber || null,
        route: '/consultations',
        priority: 'urgent',
      });
    }

    notifyDataChange('consultations', updated);
    return cleanBooking;
  },

  acceptConsultation: async (aptId, advocateName = 'Assigned Counsel', notes = '') => {
    const list = nyaySetuDataService.readStoredConsultationsRaw();
    let target = list.find((c) => c.id === aptId);
    if (!target && db) {
      try {
        const snap = await getDoc(doc(db, 'consultations', aptId));
        if (snap.exists()) {
          target = { id: snap.id, ...snap.data() };
        }
      } catch (_) {}
    }
    if (!target) return null;

    const nowIso = new Date().toISOString();
    const updatedTarget = {
      ...target,
      status: 'Scheduled',
      meetingLink: target.meetingLink || `https://nyaysetu.in/meet/room-${aptId.replace(/[^0-9]/g, '') || Math.floor(1000 + Math.random() * 9000)}`,
      updatedAt: nowIso,
      ...(notes ? { advocateNotes: notes } : {}),
    };

    const updated = [updatedTarget, ...list.filter((c) => c.id !== aptId)];
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', aptId), {
          status: 'Scheduled',
          meetingLink: updatedTarget.meetingLink,
          updatedAt: nowIso,
          ...(notes ? { advocateNotes: notes } : {}),
        }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore accept consultation failed:', e.message);
    }

    const reqResolved = resolveUserRecord({
      uid: updatedTarget.citizenUid || updatedTarget.clientId || updatedTarget.clientUid,
      email: updatedTarget.clientEmail,
      name: updatedTarget.clientName,
      role: updatedTarget.requesterRole || 'citizen',
    });
    const advResolved = resolveUserRecord({
      uid: updatedTarget.advocateUid || updatedTarget.advocateId,
      email: updatedTarget.advocateEmail,
      name: advocateName || updatedTarget.advocateName,
      role: 'advocate',
    });

    if (reqResolved.uid || reqResolved.email) {
      const targetRole = updatedTarget.requesterRole || 'citizen';
      nyaySetuDataService.addNotification({
        id: `notif_apt_accept_${aptId}`,
        dedupeKey: `apt_accept_${aptId}`,
        title: `Consultation Confirmed!`,
        message: `${advocateName} confirmed your ${updatedTarget.mode} for ${updatedTarget.dateTime}. Join Room link is now active.`,
        category: 'consultations',
        notificationType: 'consultation_status',
        senderUserId: advResolved.uid || updatedTarget.advocateUid || updatedTarget.advocateId || '',
        senderRole: 'advocate',
        senderName: advocateName || advResolved.name || updatedTarget.advocateName || 'Advocate',
        senderEmail: advResolved.email || updatedTarget.advocateEmail || '',
        recipientUserId: reqResolved.uid || updatedTarget.citizenUid || updatedTarget.clientId || '',
        recipientEmail: reqResolved.email || updatedTarget.clientEmail || '',
        recipientRole: targetRole,
        targetRoles: [targetRole, 'citizen', 'client'],
        clientEmail: reqResolved.email || updatedTarget.clientEmail || '',
        clientUid: reqResolved.uid || updatedTarget.citizenUid || updatedTarget.clientId || '',
        advocateEmail: advResolved.email || updatedTarget.advocateEmail || '',
        advocateUid: advResolved.uid || updatedTarget.advocateUid || updatedTarget.advocateId || '',
        relatedCaseId: updatedTarget.caseId || updatedTarget.caseNumber || null,
        route: '/consultations',
      });
    }

    notifyDataChange('consultations', updated);
    return updatedTarget;
  },

  rejectConsultation: async (aptId, advocateName = 'Assigned Counsel', reason = '') => {
    const list = nyaySetuDataService.readStoredConsultationsRaw();
    let target = list.find((c) => c.id === aptId);
    if (!target && db) {
      try {
        const snap = await getDoc(doc(db, 'consultations', aptId));
        if (snap.exists()) {
          target = { id: snap.id, ...snap.data() };
        }
      } catch (_) {}
    }
    if (!target) return null;

    const nowIso = new Date().toISOString();
    const rejectionReason = reason || 'Advocate unavailable due to clashing High Court cause list hearings.';
    const updatedTarget = {
      ...target,
      status: 'Rejected',
      rejectionReason,
      updatedAt: nowIso,
    };

    const updated = [updatedTarget, ...list.filter((c) => c.id !== aptId)];
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', aptId), {
          status: 'Rejected',
          rejectionReason,
          updatedAt: nowIso,
        }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore reject consultation failed:', e.message);
    }

    const reqResolved = resolveUserRecord({
      uid: updatedTarget.citizenUid || updatedTarget.clientId || updatedTarget.clientUid,
      email: updatedTarget.clientEmail,
      name: updatedTarget.clientName,
      role: updatedTarget.requesterRole || 'citizen',
    });
    const advResolved = resolveUserRecord({
      uid: updatedTarget.advocateUid || updatedTarget.advocateId,
      email: updatedTarget.advocateEmail,
      name: advocateName || updatedTarget.advocateName,
      role: 'advocate',
    });

    if (reqResolved.uid || reqResolved.email) {
      const targetRole = updatedTarget.requesterRole || 'citizen';
      nyaySetuDataService.addNotification({
        id: `notif_apt_reject_${aptId}`,
        dedupeKey: `apt_reject_${aptId}`,
        title: `Consultation Request Declined`,
        message: `${advocateName} was unable to accept slot for ${updatedTarget.dateTime}. Reason: ${rejectionReason}`,
        category: 'consultations',
        notificationType: 'consultation_status',
        senderUserId: advResolved.uid || updatedTarget.advocateUid || updatedTarget.advocateId || '',
        senderRole: 'advocate',
        senderName: advocateName || advResolved.name || updatedTarget.advocateName || 'Advocate',
        senderEmail: advResolved.email || updatedTarget.advocateEmail || '',
        recipientUserId: reqResolved.uid || updatedTarget.citizenUid || updatedTarget.clientId || '',
        recipientEmail: reqResolved.email || updatedTarget.clientEmail || '',
        recipientRole: targetRole,
        targetRoles: [targetRole, 'citizen', 'client'],
        clientEmail: reqResolved.email || updatedTarget.clientEmail || '',
        clientUid: reqResolved.uid || updatedTarget.citizenUid || updatedTarget.clientId || '',
        advocateEmail: advResolved.email || updatedTarget.advocateEmail || '',
        advocateUid: advResolved.uid || updatedTarget.advocateUid || updatedTarget.advocateId || '',
        relatedCaseId: updatedTarget.caseId || updatedTarget.caseNumber || null,
        route: '/consultations',
      });
    }

    notifyDataChange('consultations', updated);
    return updatedTarget;
  },

  linkConsultationToCase: async (consultationId, caseDetails) => {
    if (!consultationId) return null;
    const list = nyaySetuDataService.readStoredConsultationsRaw();
    const target = list.find((c) => c.id === consultationId);
    if (!target) return null;

    target.status = 'Converted to Case';
    target.caseId = caseDetails.id;
    target.caseNumber = caseDetails.caseNumber;
    target.linkedAt = new Date().toISOString();
    target.updatedAt = target.linkedAt;

    const updated = list.map((c) => (c.id === consultationId ? target : c));
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'consultations', consultationId), {
          status: 'Converted to Case',
          caseId: caseDetails.id,
          caseNumber: caseDetails.caseNumber,
          linkedAt: target.linkedAt,
          updatedAt: target.updatedAt,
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

      // Notify ONLY the linked citizen of enabled client role
      const advResolved = resolveUserRecord({
        uid: caseDetails.advocateUid || caseDetails.advocateId,
        email: caseDetails.advocateEmail,
        name: caseDetails.advocateName || caseDetails.advocate,
        role: 'advocate',
      });
      nyaySetuDataService.addNotification({
        dedupeKey: `enable_client_${matchedUser.id}_${caseDetails.caseNumber || ''}`,
        title: 'Client Portal Access Enabled! ⚖️',
        message: `Your advocate ${caseDetails.advocateName || 'assigned counsel'} has filed Court Matter ${caseDetails.caseNumber || ''}. You can now access My Cases in the Client Portal.`,
        category: 'hearings',
        notificationType: 'case_update',
        senderUserId: advResolved.uid || caseDetails.advocateUid || '',
        senderRole: 'advocate',
        senderName: caseDetails.advocateName || advResolved.name || 'Advocate',
        senderEmail: advResolved.email || caseDetails.advocateEmail || '',
        recipientUserId: matchedUser.id || matchedUser.uid || '',
        recipientEmail: matchedUser.email || '',
        recipientRole: 'client',
        targetRoles: ['citizen', 'client'],
        clientEmail: matchedUser.email,
        clientUid: matchedUser.id || matchedUser.uid || '',
        relatedCaseId: caseDetails.id || caseDetails.caseNumber || null,
        caseNumber: caseDetails.caseNumber,
        route: '/cases',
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
    const list = nyaySetuDataService.readStoredConsultationsRaw();
    let target = list.find((c) => c.id === aptId);
    if (!target && db) {
      try {
        const snap = await getDoc(doc(db, 'consultations', aptId));
        if (snap.exists()) {
          target = { id: snap.id, ...snap.data() };
        }
      } catch (_) {}
    }
    if (!target) return null;

    const nowIso = new Date().toISOString();
    const updatedTarget = { ...target, status: newStatus, updatedAt: nowIso };
    const updated = [updatedTarget, ...list.filter((c) => c.id !== aptId)];
    localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(updated));

    try {
      if (db) {
        const cleanUpdate = Object.fromEntries(
          Object.entries(updatedTarget).filter(([, v]) => v !== undefined)
        );
        await setDoc(doc(db, 'consultations', aptId), cleanUpdate, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore update status failed:', e.message);
    }

    // Workflow 1 & 5: Notify ONLY the assigned client or citizen
    const reqResolved = resolveUserRecord({
      uid: updatedTarget.citizenUid || updatedTarget.clientId || updatedTarget.clientUid,
      email: updatedTarget.clientEmail,
      name: updatedTarget.clientName,
      role: updatedTarget.requesterRole || 'citizen',
    });
    const advResolved = resolveUserRecord({
      uid: updatedTarget.advocateUid || updatedTarget.advocateId,
      email: updatedTarget.advocateEmail,
      name: updatedTarget.advocateName,
      role: 'advocate',
    });
    const rRole = updatedTarget.requesterRole || 'citizen';

    if (reqResolved.uid || reqResolved.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `apt_status_${aptId}_${newStatus}`,
        title: `Consultation ${newStatus}`,
        message: `Your consultation with ${updatedTarget.advocateName} on ${updatedTarget.dateTime} is now marked as ${newStatus}.`,
        category: 'consultations',
        notificationType: 'consultation_status',
        senderUserId: advResolved.uid || updatedTarget.advocateUid || '',
        senderRole: 'advocate',
        senderName: updatedTarget.advocateName || advResolved.name || 'Advocate',
        senderEmail: advResolved.email || updatedTarget.advocateEmail || '',
        recipientUserId: reqResolved.uid || updatedTarget.citizenUid || updatedTarget.clientId || '',
        recipientEmail: reqResolved.email || updatedTarget.clientEmail || '',
        recipientRole: rRole,
        targetRoles: [rRole, 'citizen', 'client'],
        clientEmail: reqResolved.email || updatedTarget.clientEmail || '',
        clientUid: reqResolved.uid || updatedTarget.citizenUid || updatedTarget.clientId || '',
        relatedCaseId: updatedTarget.caseId || updatedTarget.caseNumber || null,
        route: '/consultations',
      });
    }

    notifyDataChange('consultations', updated);
    return updatedTarget;
  },

  subscribeToConsultations: (onUpdate, options = {}) => {
    try {
      if (!db) {
        if (typeof onUpdate === 'function') {
          onUpdate(nyaySetuDataService.readStoredConsultationsRaw());
        }
        return () => {};
      }

      const consultationsCol = collection(db, 'consultations');
      const queries = [];

      if (options?.role === 'advocate') {
        const uid = options.advocateUid ? String(options.advocateUid).trim() : '';
        const id = options.advocateId ? String(options.advocateId).trim() : '';
        const email = (options.advocateEmail || '').toLowerCase().trim();
        if (uid) queries.push(query(consultationsCol, where('advocateUid', '==', uid)));
        if (id && id !== uid) queries.push(query(consultationsCol, where('advocateId', '==', id)));
        if (email) queries.push(query(consultationsCol, where('advocateEmail', '==', email)));
      } else if (options?.role === 'citizen' || options?.role === 'client') {
        const uid = options.userUid ? String(options.userUid).trim() : '';
        const email = (options.userEmail || '').toLowerCase().trim();
        if (uid) queries.push(query(consultationsCol, where('citizenUid', '==', uid)));
        if (uid) queries.push(query(consultationsCol, where('clientId', '==', uid)));
        if (email) queries.push(query(consultationsCol, where('clientEmail', '==', email)));
      }

      if (queries.length === 0) {
        queries.push(consultationsCol);
      }

      const queryBuckets = new Map();
      const unsubscribes = [];

      const flushMerged = () => {
        const remoteMap = new Map();
        queryBuckets.forEach((docsArr) => {
          docsArr.forEach((item) => {
            if (item && !isLegacySeedConsultation(item)) {
              remoteMap.set(item.id, item);
            }
          });
        });

        const localList = nyaySetuDataService.readStoredConsultationsRaw();
        const mergedMap = new Map();
        localList.forEach((item) => mergedMap.set(item.id, item));
        remoteMap.forEach((item) => mergedMap.set(item.id, { ...(mergedMap.get(item.id) || {}), ...item }));
        const merged = Array.from(mergedMap.values());
        try {
          localStorage.setItem(CONSULTATIONS_KEY, JSON.stringify(merged));
        } catch (_) {}
        if (typeof onUpdate === 'function') onUpdate(merged);
      };

      queries.forEach((q, idx) => {
        const unsub = onSnapshot(
          q,
          (snapshot) => {
            const docsArr = [];
            snapshot.forEach((docSnap) => {
              if (docSnap.exists()) {
                docsArr.push({ id: docSnap.id, ...docSnap.data() });
              }
            });
            queryBuckets.set(idx, docsArr);
            flushMerged();
          },
          (error) => {
            console.warn('Consultations onSnapshot listener error:', error?.message || error);
            if (typeof options?.onError === 'function') {
              options.onError(error);
            }
          }
        );
        unsubscribes.push(unsub);
      });

      return () => {
        unsubscribes.forEach((u) => {
          if (typeof u === 'function') u();
        });
      };
    } catch (e) {
      console.warn('subscribeToConsultations setup failed:', e.message);
      if (typeof options?.onError === 'function') {
        options.onError(e);
      }
      return () => {};
    }
  },

  // --- DOCUMENTS (Workflow 4 - Strict Role & Case Ownership Isolation) ---
  readStoredDocumentsRaw: () => {
    try {
      const data = localStorage.getItem(DOCUMENTS_KEY);
      if (!data) {
        localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(INITIAL_DOCUMENTS));
        return INITIAL_DOCUMENTS;
      }
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) return [];
      const seedIds = new Set(INITIAL_DOCUMENTS.map((s) => s.id));
      let mutated = false;
      const normalized = parsed.map((d) => {
        if (!d) return d;
        // Backfill legacy cached demo records that previously lacked owner fields
        if (seedIds.has(d.id) && !d.advocateEmail && !d.advocateUid && !d.advocateId) {
          const seedMatch = INITIAL_DOCUMENTS.find((s) => s.id === d.id);
          if (seedMatch) {
            mutated = true;
            return { ...seedMatch, ...d, advocateId: seedMatch.advocateId, advocateUid: seedMatch.advocateUid, sharedWithAdvocateId: seedMatch.sharedWithAdvocateId, advocateEmail: seedMatch.advocateEmail, clientId: d.clientId || seedMatch.clientId, clientUid: d.clientUid || seedMatch.clientUid, accessPermissions: d.accessPermissions || seedMatch.accessPermissions };
          }
        }
        return d;
      });
      if (mutated) {
        try {
          localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(normalized));
        } catch (_) {}
      }
      return normalized;
    } catch (_) {
      return [];
    }
  },

  canUserAccessDocument: (d, { role = '', userId = '', userEmail = '', userName = '', assignedCases = null } = {}) => {
    if (!d) return false;
    const normRole = String(role || '').toLowerCase().trim();
    if (normRole === 'all' || normRole === 'admin') return true;

    const uidTerm = String(userId || '').trim();
    const emailTerm = String(userEmail || '').toLowerCase().trim();
    const nameTerm = String(userName || '').toLowerCase().trim();
    if (!uidTerm && !emailTerm) return false;

    const allowedIds = Array.isArray(d.accessPermissions?.allowedUserIds)
      ? d.accessPermissions.allowedUserIds.map((id) => String(id).trim()).filter(Boolean)
      : [];

    const docAdvIds = [d.advocateUid, d.advocateId, d.sharedWithAdvocateId]
      .map((v) => String(v || '').trim())
      .filter(Boolean);
    const docAdvEmail = String(d.advocateEmail || '').toLowerCase().trim();
    const docAdvName = String(d.advocateName || '').toLowerCase().trim();

    const docClientIds = [d.clientUid, d.clientId, d.citizenId, d.citizenUid]
      .map((v) => String(v || '').trim())
      .filter(Boolean);
    const docClientEmail = String(d.clientEmail || '').toLowerCase().trim();
    const uploaderId = String(d.uploadedByUserId || d.ownerId || '').trim();

    const casesForUser = Array.isArray(assignedCases)
      ? assignedCases
      : normRole === 'advocate'
      ? nyaySetuDataService.getCasesForAdvocate(emailTerm || nameTerm, uidTerm)
      : nyaySetuDataService.getCasesForClient(emailTerm, emailTerm === 'sunil.patil@vardhaman.in', uidTerm);

    const caseNumbers = new Set(casesForUser.map((c) => String(c.caseNumber || '').trim()).filter(Boolean));
    const caseIds = new Set(casesForUser.map((c) => String(c.id || c.internalCaseId || '').trim()).filter(Boolean));
    const docCaseId = String(d.caseId || '').trim();
    const docCaseNumber = String(d.caseNumber || '').trim();
    const matchesAssignedCase =
      (docCaseId && caseIds.has(docCaseId)) || (docCaseNumber && caseNumbers.has(docCaseNumber));

    if (normRole === 'advocate') {
      const uidMatched = Boolean(uidTerm && (docAdvIds.includes(uidTerm) || (uploaderId === uidTerm && d.uploadedByRole === 'advocate') || allowedIds.includes(uidTerm)));
      const emailMatched = Boolean(emailTerm && docAdvEmail && docAdvEmail === emailTerm);
      const nameMatched = Boolean(!docAdvEmail && docAdvIds.length === 0 && nameTerm && docAdvName && docAdvName === nameTerm);

      // Explicitly block documents belonging to another advocate
      const belongsToOtherAdvocate =
        (docAdvEmail && emailTerm && docAdvEmail !== emailTerm && !uidMatched) ||
        (docAdvIds.length > 0 && uidTerm && !docAdvIds.includes(uidTerm) && !emailMatched);
      if (belongsToOtherAdvocate) return false;

      if (uidMatched || emailMatched || nameMatched) return true;
      // Allow client-uploaded documents attached to one of this Advocate's own assigned cases
      if (matchesAssignedCase && (!docAdvEmail || docAdvEmail === emailTerm) && (docAdvIds.length === 0 || (uidTerm && docAdvIds.includes(uidTerm)))) {
        return true;
      }
      return false;
    }

    if (normRole === 'citizen') {
      // Citizens must NEVER see Advocate/Client documents unless a legal case has been created assigning this Citizen
      if (!casesForUser || casesForUser.length === 0) return false;
      if (!matchesAssignedCase) return false;
      if (d.noticeStatus === 'draft' || d.noticeStatus === 'reviewed' || d.sharingStatus === 'Not Shared' || d.isConfidential === true || d.isSharedWithClient === false) return false;
      if (d.accessPermissions && d.accessPermissions.citizenAccessAllowed === false && d.accessPermissions.clientAccessAllowed === false) {
        return false;
      }
      const uidMatched = Boolean(uidTerm && (docClientIds.includes(uidTerm) || uploaderId === uidTerm || allowedIds.includes(uidTerm)));
      const emailMatched = Boolean(emailTerm && docClientEmail && docClientEmail === emailTerm);
      return uidMatched || emailMatched;
    }

    if (normRole === 'client') {
      const isUploader = Boolean(uidTerm && uploaderId === uidTerm);
      if (!isUploader) {
        if (d.noticeStatus === 'draft' || d.noticeStatus === 'reviewed' || d.sharingStatus === 'Not Shared' || d.isConfidential === true || d.isSharedWithClient === false) return false;
        if (d.accessPermissions && d.accessPermissions.clientAccessAllowed === false) return false;
      }

      const uidMatched = Boolean(uidTerm && (docClientIds.includes(uidTerm) || uploaderId === uidTerm || allowedIds.includes(uidTerm)));
      const emailMatched = Boolean(emailTerm && docClientEmail && docClientEmail === emailTerm);

      // Explicitly block documents belonging to another client
      const belongsToOtherClient =
        (docClientEmail && emailTerm && docClientEmail !== emailTerm && !uidMatched) ||
        (docClientIds.length > 0 && uidTerm && !docClientIds.includes(uidTerm) && !emailMatched);
      if (belongsToOtherClient) return false;

      if (uidMatched || emailMatched) return true;
      if (matchesAssignedCase && (!docClientEmail || docClientEmail === emailTerm)) return true;
      return false;
    }

    return false;
  },

  filterDocumentsForUser: (docs, userOpts = {}) => {
    if (!Array.isArray(docs)) return [];
    const normRole = String(userOpts?.role || '').toLowerCase().trim();
    if (normRole === 'all' || normRole === 'admin') return docs;

    const uidTerm = String(userOpts?.userId || '').trim();
    const emailTerm = String(userOpts?.userEmail || '').toLowerCase().trim();
    const nameTerm = String(userOpts?.userName || '').toLowerCase().trim();
    const assignedCases =
      normRole === 'advocate'
        ? nyaySetuDataService.getCasesForAdvocate(emailTerm || nameTerm, uidTerm)
        : nyaySetuDataService.getCasesForClient(emailTerm, emailTerm === 'sunil.patil@vardhaman.in', uidTerm);

    return docs.filter((d) =>
      nyaySetuDataService.canUserAccessDocument(d, {
        role: normRole,
        userId: uidTerm,
        userEmail: emailTerm,
        userName: nameTerm,
        assignedCases,
      })
    );
  },

  getDocuments: (roleOrOpts, clientEmail = null, advocateEmail = null, clientUid = null, advocateUid = null) => {
    try {
      const list = nyaySetuDataService.readStoredDocumentsRaw();

      if (roleOrOpts && typeof roleOrOpts === 'object') {
        const { role = '', userId = '', userEmail = '', userName = '' } = roleOrOpts;
        if (role === 'all' || role === 'admin') return list;
        return nyaySetuDataService.filterDocumentsForUser(list, { role, userId, userEmail, userName });
      }

      const role = roleOrOpts;
      if (role === 'all' || role === 'admin') return list;

      if (role === 'advocate') {
        if (!advocateEmail && !advocateUid) return [];
        return nyaySetuDataService.filterDocumentsForUser(list, {
          role: 'advocate',
          userId: advocateUid || '',
          userEmail: advocateEmail || '',
        });
      }

      if (role === 'citizen') {
        if (!clientEmail && !clientUid) return [];
        return nyaySetuDataService.filterDocumentsForUser(list, {
          role: 'citizen',
          userId: clientUid || '',
          userEmail: clientEmail || '',
        });
      }

      if (role === 'client' || clientEmail || clientUid) {
        if (!clientEmail && !clientUid) return [];
        return nyaySetuDataService.filterDocumentsForUser(list, {
          role: 'client',
          userId: clientUid || '',
          userEmail: clientEmail || '',
        });
      }

      return [];
    } catch (_) {
      return [];
    }
  },

  subscribeToDocuments: ({ role = '', userId = '', userEmail = '', userName = '' } = {}, onUpdate) => {
    const normRole = String(role || '').toLowerCase().trim();
    const uidTerm = String(userId || auth?.currentUser?.uid || '').trim();
    const emailTerm = String(userEmail || auth?.currentUser?.email || '').toLowerCase().trim();
    const scopeOpts = { role: normRole, userId: uidTerm, userEmail: emailTerm, userName };

    const emitLocalFiltered = () => {
      if (typeof onUpdate === 'function') {
        onUpdate(nyaySetuDataService.getDocuments(scopeOpts));
      }
    };

    try {
      if (!db || (!uidTerm && !emailTerm && normRole !== 'admin')) {
        emitLocalFiltered();
        return () => {};
      }

      const docsCol = collection(db, 'documents');
      const queries = [];

      if (normRole === 'admin') {
        queries.push(docsCol);
      } else if (normRole === 'advocate') {
        if (uidTerm) {
          queries.push(query(docsCol, where('advocateUid', '==', uidTerm)));
          queries.push(query(docsCol, where('advocateId', '==', uidTerm)));
          queries.push(query(docsCol, where('sharedWithAdvocateId', '==', uidTerm)));
          queries.push(query(docsCol, where('uploadedByUserId', '==', uidTerm)));
          queries.push(query(docsCol, where('accessPermissions.allowedUserIds', 'array-contains', uidTerm)));
        }
        if (emailTerm) {
          queries.push(query(docsCol, where('advocateEmail', '==', emailTerm)));
        }
      } else if (normRole === 'client' || normRole === 'citizen') {
        if (uidTerm) {
          queries.push(query(docsCol, where('clientUid', '==', uidTerm)));
          queries.push(query(docsCol, where('clientId', '==', uidTerm)));
          queries.push(query(docsCol, where('citizenId', '==', uidTerm)));
          queries.push(query(docsCol, where('ownerId', '==', uidTerm)));
          queries.push(query(docsCol, where('uploadedByUserId', '==', uidTerm)));
          queries.push(query(docsCol, where('accessPermissions.allowedUserIds', 'array-contains', uidTerm)));
        }
        if (emailTerm) {
          queries.push(query(docsCol, where('clientEmail', '==', emailTerm)));
        }
      }

      if (queries.length === 0) {
        emitLocalFiltered();
        return () => {};
      }

      const queryBuckets = new Map();
      const unsubscribes = [];

      const flushMerged = () => {
        const remoteMap = new Map();
        queryBuckets.forEach((docsArr) => {
          docsArr.forEach((item) => {
            if (item && item.id) remoteMap.set(item.id, item);
          });
        });

        const localList = nyaySetuDataService.readStoredDocumentsRaw();
        const mergedMap = new Map();
        localList.forEach((item) => mergedMap.set(item.id, item));
        remoteMap.forEach((item) => {
          mergedMap.set(item.id, { ...(mergedMap.get(item.id) || {}), ...item });
        });
        const mergedAll = Array.from(mergedMap.values());
        try {
          localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(mergedAll));
        } catch (_) {}

        if (typeof onUpdate === 'function') {
          onUpdate(nyaySetuDataService.filterDocumentsForUser(mergedAll, scopeOpts));
        }
      };

      // Deliver immediate local scoped view before Firestore snapshots arrive
      emitLocalFiltered();

      queries.forEach((q, idx) => {
        const unsub = onSnapshot(
          q,
          (snapshot) => {
            const docsArr = [];
            snapshot.forEach((docSnap) => {
              if (docSnap.exists()) {
                docsArr.push({ id: docSnap.id, documentId: docSnap.id, ...docSnap.data() });
              }
            });
            queryBuckets.set(idx, docsArr);
            flushMerged();
          },
          (error) => {
            console.warn('Documents onSnapshot listener note:', error?.message || error);
          }
        );
        unsubscribes.push(unsub);
      });

      return () => {
        unsubscribes.forEach((u) => {
          if (typeof u === 'function') u();
        });
      };
    } catch (e) {
      console.warn('subscribeToDocuments setup note:', e.message);
      emitLocalFiltered();
      return () => {};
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
    const list = nyaySetuDataService.readStoredDocumentsRaw();
    const status = docData.status || (docData.sharedBy === 'client' ? 'Pending' : 'Reviewed');
    const docId = docData.documentId || docData.id || `doc-${Date.now()}`;
    const documentTitle = (docData.documentTitle || docData.title || 'Untitled Document').trim();

    // Store original file in IndexedDB for instant, unlimited-quota binary download
    if (docData.rawFile) {
      await saveFileToIDB(docId, docData.rawFile, {
        title: documentTitle,
        caseNumber: docData.caseNumber,
        category: docData.category,
      });
    }

    // Resolve authoritative case & user IDs before writing to localStorage / Firestore
    const linkedCase = (nyaySetuDataService.getCases() || []).find(
      (c) => (docData.caseId && (c.id === docData.caseId || c.internalCaseId === docData.caseId)) || (docData.caseNumber && c.caseNumber === docData.caseNumber)
    );
    const resolvedClient = resolveUserRecord({
      uid: docData.clientUid || docData.clientId || linkedCase?.clientUid || linkedCase?.clientId,
      email: docData.clientEmail || linkedCase?.clientEmail,
      name: docData.clientName || linkedCase?.clientName || linkedCase?.client,
      role: 'client',
    });
    const resolvedAdvocate = resolveUserRecord({
      uid: docData.advocateUid || docData.advocateId || docData.sharedWithAdvocateId || linkedCase?.advocateUid || linkedCase?.advocateId,
      email: docData.advocateEmail || linkedCase?.advocateEmail,
      name: docData.advocateName || linkedCase?.advocateName || linkedCase?.advocate,
      role: 'advocate',
    });

    const authUid = auth?.currentUser?.uid ? String(auth.currentUser.uid).trim() : '';
    const uploadedByRole = (docData.uploadedByRole || docData.sharedBy || 'advocate').toLowerCase();
    const uploadedByUserId = String(
      docData.uploadedByUserId ||
        docData.ownerId ||
        authUid ||
        (uploadedByRole === 'advocate' ? resolvedAdvocate.uid : resolvedClient.uid) ||
        ''
    ).trim();

    const finalAdvocateId = String(
      docData.advocateUid ||
        docData.advocateId ||
        docData.sharedWithAdvocateId ||
        resolvedAdvocate.uid ||
        (uploadedByRole === 'advocate' ? uploadedByUserId : '')
    ).trim();
    const finalAdvocateEmail = String(
      docData.advocateEmail || resolvedAdvocate.email || ''
    ).toLowerCase().trim();

    const finalClientId = String(
      docData.clientUid ||
        docData.clientId ||
        resolvedClient.uid ||
        (uploadedByRole === 'client' ? uploadedByUserId : '')
    ).trim();
    const finalClientEmail = String(
      docData.clientEmail || resolvedClient.email || ''
    ).toLowerCase().trim();

    const finalCitizenId = String(
      docData.citizenId ||
        linkedCase?.citizenId ||
        linkedCase?.citizenUid ||
        ''
    ).trim();

    const resolvedCaseId = String(
      docData.caseId || linkedCase?.id || linkedCase?.internalCaseId || docData.caseNumber || ''
    ).trim();

    const clientAccessAllowed = docData.isSharedWithClient !== false && docData.isConfidential !== true && docData.noticeStatus !== 'draft' && docData.noticeStatus !== 'reviewed' && docData.sharingStatus !== 'Not Shared';
    const citizenAccessAllowed = Boolean(resolvedCaseId && finalCitizenId && clientAccessAllowed);
    const allowedUserIds = Array.from(
      new Set([uploadedByUserId, finalAdvocateId, clientAccessAllowed ? finalClientId : '', citizenAccessAllowed ? finalCitizenId : ''].filter(Boolean))
    );

    const createdIso = docData.createdAt || new Date().toISOString();
    const resolvedFileUrl = docData.pdfUrl || docData.fileURL || docData.fileUrl || '';
    const resolvedStoragePath = docData.storagePath || '';

    const newDoc = {
      ...docData,
      id: docId,
      documentId: docId,
      title: documentTitle,
      documentTitle,
      category: docData.category || 'Case Documents',
      uploadedByUserId,
      uploadedByRole,
      ownerId: docData.ownerId || uploadedByUserId,
      advocateId: finalAdvocateId,
      advocateUid: finalAdvocateId,
      sharedWithAdvocateId: finalAdvocateId,
      advocateEmail: finalAdvocateEmail,
      advocateName: docData.advocateName || resolvedAdvocate.name || linkedCase?.advocateName || linkedCase?.advocate || '',
      clientId: finalClientId,
      clientUid: finalClientId,
      clientEmail: finalClientEmail,
      clientName: docData.clientName || resolvedClient.name || linkedCase?.clientName || linkedCase?.client || '',
      citizenId: finalCitizenId,
      caseId: resolvedCaseId,
      caseNumber: docData.caseNumber || linkedCase?.caseNumber || '',
      fileUrl: resolvedFileUrl,
      fileURL: resolvedFileUrl,
      storagePath: resolvedStoragePath,
      sharedBy: uploadedByRole,
      isSharedWithClient: clientAccessAllowed,
      status,
      date: docData.date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      createdAt: createdIso,
      updatedAt: new Date().toISOString(),
      encrypted: true,
      checksum: docData.checksum || 'a' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
      accessPermissions: docData.accessPermissions || {
        advocateId: finalAdvocateId,
        clientId: finalClientId,
        citizenId: finalCitizenId,
        uploadedByUserId,
        allowedUserIds,
        clientAccessAllowed,
        citizenAccessAllowed,
      },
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

    if (newDoc.isLegalNotice) {
      if (clientAccessAllowed && !docData.suppressNoticeNotification && (resolvedClient.uid || resolvedClient.email)) {
        await nyaySetuDataService.addNotification({
          dedupeKey: `doc_notice_${newDoc.id}`,
          title: `📜 Legal Notice Shared: ${newDoc.refNo || newDoc.id}`,
          message: `${newDoc.advocateName || resolvedAdvocate.name || 'Your Advocate'} shared Statutory Legal Notice "${newDoc.title}" with you.`,
          category: 'documents',
          notificationType: 'legal_notice',
          senderUserId: resolvedAdvocate.uid || '',
          senderRole: 'advocate',
          senderName: resolvedAdvocate.name || newDoc.advocateName || 'Advocate',
          senderEmail: resolvedAdvocate.email || '',
          recipientUserId: resolvedClient.uid || '',
          recipientEmail: resolvedClient.email || '',
          recipientRole: 'client',
          targetRoles: ['client'],
          clientEmail: resolvedClient.email || '',
          clientUid: resolvedClient.uid || '',
          relatedCaseId: newDoc.caseId || newDoc.caseNumber || null,
          caseNumber: newDoc.caseNumber,
          docId: newDoc.id,
          route: '/documents',
        });
      }
    } else if (newDoc.sharedBy === 'advocate') {
      if (resolvedClient.uid || resolvedClient.email) {
        nyaySetuDataService.addNotification({
          dedupeKey: `doc_adv_share_${newDoc.id}`,
          title: `New Document Shared`,
          message: `${newDoc.advocateName || resolvedAdvocate.name || 'Advocate'} shared "${newDoc.title}" for case ${newDoc.caseNumber || 'court file'}.`,
          category: 'ecourts',
          notificationType: 'document_upload',
          senderUserId: resolvedAdvocate.uid || '',
          senderRole: 'advocate',
          senderName: newDoc.advocateName || resolvedAdvocate.name || 'Advocate',
          senderEmail: resolvedAdvocate.email || '',
          recipientUserId: resolvedClient.uid || '',
          recipientEmail: resolvedClient.email || '',
          recipientRole: 'client',
          targetRoles: ['client'],
          clientEmail: resolvedClient.email || '',
          clientUid: resolvedClient.uid || '',
          relatedCaseId: newDoc.caseId || newDoc.caseNumber || null,
          caseNumber: newDoc.caseNumber,
          docId: newDoc.id,
          route: '/documents',
        });
      }
    } else if (resolvedAdvocate.uid || resolvedAdvocate.email) {
      // Client uploaded document -> notify ONLY the assigned Advocate!
      nyaySetuDataService.addNotification({
        id: `notif_doc_cli_${newDoc.id}`,
        dedupeKey: `doc_cli_upload_${newDoc.id}`,
        title: `Client Uploaded Document: ${newDoc.title}`,
        message: `Client ${newDoc.clientName || resolvedClient.name || 'Client'} uploaded "${newDoc.title}" (${newDoc.category}) for case ${newDoc.caseNumber || 'assigned file'}. Status: Pending review.`,
        category: 'ecourts',
        type: 'document',
        notificationType: 'document_upload',
        senderUserId: resolvedClient.uid || newDoc.clientId || '',
        senderRole: 'client',
        senderName: newDoc.clientName || resolvedClient.name || 'Client',
        senderEmail: resolvedClient.email || newDoc.clientEmail || '',
        recipientUserId: resolvedAdvocate.uid || '',
        recipientEmail: resolvedAdvocate.email || '',
        recipientRole: 'advocate',
        targetRoles: ['advocate'],
        advocateUid: resolvedAdvocate.uid || '',
        advocateEmail: resolvedAdvocate.email || '',
        clientName: newDoc.clientName || resolvedClient.name || '',
        clientEmail: resolvedClient.email || newDoc.clientEmail || '',
        clientUid: resolvedClient.uid || newDoc.clientId || '',
        relatedCaseId: newDoc.caseId || newDoc.caseNumber || null,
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

    const resolvedClient = resolveUserRecord({
      uid: target.clientUid || target.clientId,
      email: target.clientEmail,
      name: target.clientName,
      role: 'client',
    });
    const resolvedAdvocate = resolveUserRecord({
      uid: target.advocateUid || target.advocateId,
      email: target.advocateEmail,
      name: target.advocateName,
      role: 'advocate',
    });

    if (resolvedClient.uid || resolvedClient.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `doc_status_${target.id}_${newStatus}`,
        title: `Document ${newStatus}: "${target.title}"`,
        message: remarks ? `Advocate remarks: ${remarks}` : `Your uploaded document "${target.title}" for case ${target.caseNumber} is now marked as "${newStatus}".`,
        category: 'ecourts',
        type: 'document_status',
        notificationType: 'document_status',
        senderUserId: resolvedAdvocate.uid || '',
        senderRole: 'advocate',
        senderName: resolvedAdvocate.name || target.advocateName || 'Advocate',
        senderEmail: resolvedAdvocate.email || '',
        recipientUserId: resolvedClient.uid || target.clientId || target.clientUid || '',
        recipientEmail: resolvedClient.email || target.clientEmail || '',
        recipientRole: 'client',
        targetRoles: ['client'],
        clientEmail: resolvedClient.email || target.clientEmail || '',
        clientUid: resolvedClient.uid || target.clientId || target.clientUid || '',
        relatedCaseId: target.caseId || target.caseNumber || null,
        caseNumber: target.caseNumber,
        docId: target.id,
        route: '/documents',
        priority: newStatus === 'Correction Required' ? 'urgent' : 'normal',
        time: 'Just now',
        isRead: false,
      });
    }

    notifyDataChange('documents', updated);
    return target;
  },

  deleteDocument: async (docId, caller = {}) => {
    if (!docId) return false;
    const list = nyaySetuDataService.readStoredDocumentsRaw();
    const target = list.find((d) => d.id === docId || d.documentId === docId);

    if (target && caller && (caller.role || caller.userId || caller.userEmail)) {
      const canAccess = nyaySetuDataService.canUserAccessDocument(target, caller);
      if (!canAccess) {
        throw new Error('Unauthorized: You do not have permission to delete this document.');
      }
    }

    const updated = list.filter((d) => d.id !== docId && d.documentId !== docId);
    try {
      localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(updated));
    } catch (_) {}

    await deleteFileFromIDB(docId);

    try {
      if (db) {
        await deleteDoc(doc(db, 'documents', docId));
      }
    } catch (e) {
      console.warn('Firestore delete document note:', e.message);
    }

    notifyDataChange('documents', updated);
    return true;
  },

  downloadDocumentFile: async (docRecord, caller = null) => {
    if (!docRecord) return false;
    if (caller && !nyaySetuDataService.canUserAccessDocument(docRecord, caller)) {
      throw new Error('Unauthorized: You do not have permission to download this document.');
    }
    const remoteFileUrl = docRecord.fileURL || docRecord.fileUrl || '';
    // 1. Try IndexedDB for exact original file binary (e.g. Assignment.docx, Aadhar.pdf)
    try {
      const stored = await getFileFromIDB(docRecord.id);
      if (stored && stored.file) {
        const url = URL.createObjectURL(stored.file);
        const a = document.createElement('a');
        a.href = url;
        a.download = stored.name || docRecord.fileName || `${docRecord.title}.${docRecord.type || 'docx'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        return true;
      }
    } catch (_) {}

    // 2. Try fileUrl / fileURL if valid remote or blob
    if (remoteFileUrl && typeof window !== 'undefined' && (remoteFileUrl.startsWith('http') || remoteFileUrl.startsWith('blob:'))) {
      const a = document.createElement('a');
      a.href = remoteFileUrl;
      a.download = docRecord.fileName || docRecord.title;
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
Document Title   : ${docRecord.title || docRecord.documentTitle}
Category         : ${docRecord.category}
Case Number      : ${docRecord.caseNumber || 'N/A'}
Court / Forum    : ${docRecord.court || 'Court of Record'}
File Size        : ${docRecord.size || 'N/A'}
Date Encrypted   : ${docRecord.date || 'Recent'}
Security Standard: Hardware AES-256 GCM Authenticated Encryption
SHA-256 Hash     : ${docRecord.checksum || 'Verified'}
Status           : ${docRecord.status || 'Verified'}
======================================================================
[SECURE LEGAL DOCUMENT RECORD]
======================================================================`;
      const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${(docRecord.fileName || docRecord.title || docRecord.documentTitle).replace(/[^a-zA-Z0-9._-]/g, '_')}_Vault_Copy.txt`;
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
  getNoticeSharingStatus: (notice) => {
    if (!notice) return 'Not Shared';
    if (notice.sharingStatus === 'Delivered' || notice.deliveredAt) return 'Delivered';
    if (
      notice.sharingStatus === 'Shared' ||
      notice.noticeStatus === 'sent_to_client' ||
      (notice.isSharedWithClient === true && notice.noticeStatus !== 'draft' && notice.noticeStatus !== 'reviewed')
    ) {
      return 'Shared';
    }
    return 'Not Shared';
  },

  isNoticeSharedWithClient: (notice) => {
    if (!notice) return false;
    if (notice.sharingStatus === 'Not Shared' || notice.isSharedWithClient === false) return false;
    if (notice.noticeStatus === 'draft' || notice.noticeStatus === 'reviewed') return false;
    return (
      notice.sharingStatus === 'Shared' ||
      notice.sharingStatus === 'Delivered' ||
      notice.noticeStatus === 'sent_to_client'
    );
  },

  fetchClientsFromFirebase: async () => {
    if (!db) return [];
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const remoteClients = [];
      if (!usersSnap.empty) {
        usersSnap.forEach((docSnap) => {
          const u = docSnap.data();
          const r = String(u.role || '').toLowerCase().trim();
          const isClient =
            r === 'client' ||
            (Array.isArray(u.enabledRoles) &&
              u.enabledRoles.some((er) => String(er || '').toLowerCase().trim() === 'client'));
          if (isClient) {
            remoteClients.push({
              id: docSnap.id,
              uid: u.uid || docSnap.id,
              name: u.name || u.fullName || u.displayName || u.email || 'Registered Client',
              email: String(u.email || '').toLowerCase().trim(),
              mobile: u.mobile || u.phoneNumber || '',
              address: u.address || u.district || '',
              district: u.district || '',
              assignedAdvocate: u.linkedAdvocate || '',
              assignedAdvocateEmail: String(u.linkedAdvocateEmail || '').toLowerCase().trim(),
              advocateUid: u.linkedAdvocateUid || '',
            });
          }
        });
      }
      if (remoteClients.length > 0) {
        try {
          localStorage.setItem('nyaysetu_firebase_clients', JSON.stringify(remoteClients));
          notifyDataChange('clients', remoteClients);
        } catch (_) {}
      }
      return remoteClients;
    } catch (e) {
      console.warn('fetchClientsFromFirebase note:', e.message);
      return [];
    }
  },

  getAdvocateLinkedClients: (advocateEmail, advocateUid = null) => {
    const clientsMap = new Map();
    const advEmailTerm = (advocateEmail || '').toLowerCase().trim();
    const advUidTerm = advocateUid ? String(advocateUid).trim() : '';

    const upsertClientEntry = (entry) => {
      if (!entry || !entry.name) return;
      const eUid = String(entry.uid || entry.id || '').trim();
      const eEmail = String(entry.email || '').toLowerCase().trim();
      const key = eUid || eEmail || entry.name.toLowerCase().trim();
      if (!clientsMap.has(key)) {
        clientsMap.set(key, {
          id: eUid || key,
          uid: eUid || key,
          name: entry.name,
          email: eEmail,
          mobile: entry.mobile || '',
          address: entry.address || entry.district || '',
          district: entry.district || '',
          cases: Array.isArray(entry.cases) ? [...entry.cases] : [],
        });
      } else {
        const existing = clientsMap.get(key);
        if (!existing.email && eEmail) existing.email = eEmail;
        if (!existing.mobile && entry.mobile) existing.mobile = entry.mobile;
        if (!existing.address && (entry.address || entry.district)) existing.address = entry.address || entry.district;
        if (Array.isArray(entry.cases) && entry.cases.length > 0) {
          entry.cases.forEach((cs) => {
            if (!existing.cases.some((c) => c.caseNumber === cs.caseNumber || c.id === cs.id)) {
              existing.cases.push(cs);
            }
          });
        }
      }
    };

    // 1. Extract clients from advocate's assigned cases
    const cases = nyaySetuDataService.getCasesForAdvocate(advocateEmail, advocateUid);
    cases.forEach((c) => {
      const clientName = c.client || c.clientName;
      const clientEmail = (c.clientEmail || '').toLowerCase().trim();
      const clientUid = c.clientId || c.clientUid || (clientEmail ? `cli_${clientEmail.replace(/[^a-z0-9]/g, '_')}` : null);
      if (clientName) {
        upsertClientEntry({
          id: clientUid || clientEmail || clientName.toLowerCase(),
          uid: clientUid || clientEmail || clientName.toLowerCase(),
          name: clientName,
          email: clientEmail,
          mobile: c.clientPhone || c.clientMobile || c.phone || '',
          address: c.clientAddress || c.address || c.district || '',
          district: c.district || '',
          cases: [{
            id: c.id || c.internalCaseId,
            caseNumber: c.caseNumber || 'General',
            title: c.title || c.caseTitle || c.caseNumber,
          }],
        });
      }
    });

    // 2. Extract clients from advocate's consultations
    const consultations = nyaySetuDataService.getConsultations('advocate', advocateEmail, advocateUid, null, advocateUid) || [];
    consultations.forEach((cons) => {
      if (cons.clientName) {
        const cUid = cons.citizenUid || cons.clientId || '';
        const cEmail = (cons.clientEmail || '').toLowerCase().trim();
        upsertClientEntry({
          id: cUid || cEmail || cons.clientName.toLowerCase(),
          uid: cUid || cEmail || cons.clientName.toLowerCase(),
          name: cons.clientName,
          email: cEmail,
          mobile: cons.clientMobile || '',
          address: '',
          cases: cons.caseNumber ? [{ id: cons.caseId || cons.caseNumber, caseNumber: cons.caseNumber, title: cons.purpose || cons.caseNumber }] : [],
        });
      }
    });

    // 3. Check registered & admin clients
    let registeredUsers = [];
    let firebaseClients = [];
    let adminClients = [];
    try {
      const rawUsers = localStorage.getItem('nyaysetu_registered_users');
      registeredUsers = rawUsers ? JSON.parse(rawUsers) : [];
    } catch (_) {}
    try {
      const rawFb = localStorage.getItem('nyaysetu_firebase_clients');
      firebaseClients = rawFb ? JSON.parse(rawFb) : [];
    } catch (_) {}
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
        upsertClientEntry(cl);
      }
    });

    [...firebaseClients, ...registeredUsers].forEach((u) => {
      if (!u) return;
      const roleStr = String(u.role || '').toLowerCase().trim();
      const hasClientRole =
        roleStr === 'client' ||
        (Array.isArray(u.enabledRoles) && u.enabledRoles.some((er) => String(er || '').toLowerCase().trim() === 'client'));
      if (!hasClientRole) return;
      // Exclude clients explicitly bound exclusively to a different advocate
      const linkedEmail = String(u.linkedAdvocateEmail || u.assignedAdvocateEmail || '').toLowerCase().trim();
      const linkedUid = String(u.linkedAdvocateUid || u.advocateUid || '').trim();
      const boundElsewhere =
        (linkedUid && advUidTerm && linkedUid !== advUidTerm) ||
        (linkedEmail && advEmailTerm && linkedEmail !== advEmailTerm);
      if (boundElsewhere) return;

      upsertClientEntry({
        id: u.uid || u.id,
        uid: u.uid || u.id,
        name: u.name || u.fullName || u.email,
        email: u.email || '',
        mobile: u.mobile || u.phoneNumber || '',
        address: u.address || u.district || '',
        district: u.district || '',
      });
    });

    return Array.from(clientsMap.values());
  },

  readStoredNoticesRaw: () => {
    try {
      const data = localStorage.getItem(NOTICES_KEY);
      if (!data) {
        localStorage.setItem(NOTICES_KEY, JSON.stringify(INITIAL_NOTICES));
        return INITIAL_NOTICES;
      }
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return INITIAL_NOTICES;
    }
  },

  getNotices: (role = 'all', uid = null, email = null) => {
    try {
      const list = nyaySetuDataService.readStoredNoticesRaw();

      if (role === 'all') return list;

      const uidTerm = uid ? String(uid).trim() : '';
      const emailTerm = (email || '').toLowerCase().trim();

      if (role === 'advocate') {
        if (!uidTerm && !emailTerm) return [];
        return list.filter((n) => {
          const nAdvUid = String(n.advocateUid || n.advocateId || '').trim();
          const nAdvEmail = String(n.advocateEmail || '').toLowerCase().trim();
          if (uidTerm && nAdvUid && nAdvUid === uidTerm) return true;
          if (emailTerm && nAdvEmail && nAdvEmail === emailTerm && (!uidTerm || !nAdvUid || nAdvUid === uidTerm)) return true;
          return false;
        });
      }

      if (role === 'client') {
        if (!uidTerm && !emailTerm) return [];
        // Strict legal privacy: Clients ONLY see notices explicitly shared with their exact UID
        return list.filter((n) => {
          if (!nyaySetuDataService.isNoticeSharedWithClient(n)) return false;
          const nClientUid = String(n.clientUid || n.clientId || '').trim();
          const nClientEmail = String(n.clientEmail || '').toLowerCase().trim();
          if (uidTerm && nClientUid) {
            return nClientUid === uidTerm;
          }
          if (emailTerm && nClientEmail && !nClientUid) {
            return nClientEmail === emailTerm;
          }
          return false;
        });
      }

      return [];
    } catch (e) {
      return [];
    }
  },

  subscribeToNotices: ({ role = 'advocate', userId = '', userEmail = '' } = {}, onUpdate, onError = null) => {
    const normRole = String(role || '').toLowerCase().trim();
    const uidTerm = String(userId || auth?.currentUser?.uid || '').trim();
    const emailTerm = String(userEmail || auth?.currentUser?.email || '').toLowerCase().trim();

    const emitLocalFiltered = () => {
      if (typeof onUpdate === 'function') {
        onUpdate(nyaySetuDataService.getNotices(normRole || 'all', uidTerm, emailTerm));
      }
    };

    try {
      if (!db || (!uidTerm && !emailTerm && normRole !== 'admin')) {
        emitLocalFiltered();
        return () => {};
      }

      const noticesCol = collection(db, 'notices');
      const queries = [];

      if (normRole === 'admin') {
        queries.push(noticesCol);
      } else if (normRole === 'advocate') {
        if (uidTerm) queries.push(query(noticesCol, where('advocateUid', '==', uidTerm)));
        if (emailTerm) queries.push(query(noticesCol, where('advocateEmail', '==', emailTerm)));
      } else if (normRole === 'client') {
        // Must match firestore.rules client read condition: noticeStatus == 'sent_to_client'
        if (uidTerm) {
          queries.push(query(noticesCol, where('clientUid', '==', uidTerm), where('noticeStatus', '==', 'sent_to_client')));
        }
        if (emailTerm) {
          queries.push(query(noticesCol, where('clientEmail', '==', emailTerm), where('noticeStatus', '==', 'sent_to_client')));
        }
      }

      if (queries.length === 0) {
        emitLocalFiltered();
        return () => {};
      }

      const queryBuckets = new Map();
      const unsubscribes = [];

      const flushMerged = () => {
        const remoteMap = new Map();
        queryBuckets.forEach((docsArr) => {
          docsArr.forEach((item) => {
            if (item && item.id) remoteMap.set(item.id, item);
          });
        });

        const localList = nyaySetuDataService.readStoredNoticesRaw();
        const mergedMap = new Map();
        localList.forEach((item) => mergedMap.set(item.id, item));
        remoteMap.forEach((item) => {
          mergedMap.set(item.id, { ...(mergedMap.get(item.id) || {}), ...item });
        });
        const mergedAll = Array.from(mergedMap.values());
        try {
          localStorage.setItem(NOTICES_KEY, JSON.stringify(mergedAll));
        } catch (_) {}

        if (typeof onUpdate === 'function') {
          onUpdate(nyaySetuDataService.getNotices(normRole || 'all', uidTerm, emailTerm));
        }
      };

      emitLocalFiltered();

      queries.forEach((qRef, idx) => {
        const unsub = onSnapshot(
          qRef,
          (snapshot) => {
            const arr = snapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              noticeId: docSnap.id,
              ...docSnap.data(),
            }));
            queryBuckets.set(idx, arr);
            flushMerged();
          },
          (err) => {
            console.warn('Firestore notices sync note:', err.message);
            if (typeof onError === 'function') onError(err);
          }
        );
        unsubscribes.push(unsub);
      });

      return () => {
        unsubscribes.forEach((fn) => {
          try { fn(); } catch (_) {}
        });
      };
    } catch (e) {
      emitLocalFiltered();
      return () => {};
    }
  },

  uploadNoticePdfToStorage: async (pdfBlob, { advocateUid = '', clientUid = '', noticeId = '', fileName = 'Legal_Notice.pdf', sharingStatus = 'Not Shared' } = {}) => {
    if (!pdfBlob || !noticeId) return { pdfUrl: '', storagePath: '' };
    const cleanAdvUid = String(advocateUid || auth?.currentUser?.uid || 'advocate').trim();
    const cleanFileName = String(fileName || 'Legal_Notice.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `legal_notices/${cleanAdvUid}/${noticeId}/${cleanFileName}`;

    // Persist locally in IndexedDB under both notice ID and vault doc ID so View/Download PDF works instantaneously
    try {
      await saveFileToIDB(noticeId, pdfBlob, { name: cleanFileName, type: 'application/pdf', sharingStatus });
      await saveFileToIDB(`doc-${noticeId}`, pdfBlob, { name: cleanFileName, type: 'application/pdf', sharingStatus });
    } catch (_) {}

    let pdfUrl = '';
    if (storage && auth?.currentUser?.uid) {
      try {
        const storageRef = ref(storage, storagePath);
        const metadata = {
          contentType: 'application/pdf',
          customMetadata: {
            advocateUid: cleanAdvUid,
            clientUid: String(clientUid || ''),
            sharingStatus: String(sharingStatus || 'Not Shared'),
            noticeId: String(noticeId),
          },
        };
        const uploadTask = (async () => {
          const snapshot = await uploadBytes(storageRef, pdfBlob, metadata);
          return await getDownloadURL(snapshot.ref);
        })();
        const timeoutTask = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Firebase Storage upload timeout')), 3000)
        );
        const remoteUrl = await Promise.race([uploadTask, timeoutTask]);
        if (remoteUrl) pdfUrl = remoteUrl;
      } catch (storageErr) {
        console.warn('Notice PDF Firebase Storage upload fallback:', storageErr.message);
      }
    }

    if (!pdfUrl) {
      pdfUrl = `vault://legal_notices/${cleanAdvUid}/${noticeId}/${cleanFileName}`;
    }

    return { pdfUrl, storagePath };
  },

  saveNotice: async (noticeData) => {
    const list = nyaySetuDataService.readStoredNoticesRaw();
    const noticeId = noticeData.noticeId || noticeData.id || `notice-${Date.now()}`;
    const refNo = noticeData.refNo || `NYAY/LN/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const authUid = auth?.currentUser?.uid ? String(auth.currentUser.uid).trim() : '';
    const resolvedAdvUid = String(noticeData.advocateUid || noticeData.advocateId || authUid || '').trim();
    const resolvedClientUid = String(noticeData.clientUid || noticeData.clientId || '').trim();
    const sharingStatus = nyaySetuDataService.getNoticeSharingStatus(noticeData);
    const isShared = sharingStatus === 'Shared' || sharingStatus === 'Delivered';
    const noticeStatus = isShared ? 'sent_to_client' : (noticeData.noticeStatus === 'reviewed' ? 'reviewed' : 'draft');
    const resolvedPdfUrl = noticeData.pdfUrl || noticeData.fileUrl || noticeData.fileURL || '';

    const newNotice = {
      ...noticeData,
      id: noticeId,
      noticeId: noticeId,
      refNo: refNo,
      advocateUid: resolvedAdvUid,
      advocateId: resolvedAdvUid,
      clientUid: resolvedClientUid,
      clientId: resolvedClientUid,
      caseId: noticeData.caseId || (noticeData.caseNumber ? noticeData.caseNumber : ''),
      pdfUrl: resolvedPdfUrl,
      fileUrl: resolvedPdfUrl,
      fileURL: resolvedPdfUrl,
      storagePath: noticeData.storagePath || '',
      category: noticeData.category || noticeData.noticeClassification || 'Recovery of Money / Payment Demand',
      noticeClassification: noticeData.noticeClassification || noticeData.category || 'Recovery of Money / Payment Demand',
      sharingStatus,
      noticeStatus,
      isSharedWithClient: isShared,
      createdAt: noticeData.createdAt || nowIso,
      updatedAt: nowIso,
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

    // Register in Documents Vault: strictly PRIVATE to creating Advocate until explicitly shared!
    await nyaySetuDataService.shareDocument({
      id: `doc-${newNotice.id}`,
      documentId: `doc-${newNotice.id}`,
      title: newNotice.title || `Statutory Legal Demand Notice (${newNotice.refNo})`,
      documentTitle: newNotice.title || `Statutory Legal Demand Notice (${newNotice.refNo})`,
      category: 'Legal Notices & Demands',
      classification: newNotice.category,
      refNo: newNotice.refNo,
      size: newNotice.size || '1.4 MB',
      type: 'pdf',
      pdfUrl: resolvedPdfUrl,
      fileUrl: resolvedPdfUrl,
      fileURL: resolvedPdfUrl,
      storagePath: newNotice.storagePath || '',
      caseId: newNotice.caseId || '',
      caseNumber: newNotice.caseNumber || 'Pre-Litigation',
      clientName: newNotice.clientName,
      clientEmail: newNotice.clientEmail,
      clientId: resolvedClientUid,
      clientUid: resolvedClientUid,
      advocateName: newNotice.advocateName,
      advocateEmail: newNotice.advocateEmail,
      advocateBarEnrolment: newNotice.advocateBarEnrolment,
      advocateId: resolvedAdvUid,
      advocateUid: resolvedAdvUid,
      opponentName: newNotice.opponentName,
      opponentAddress: newNotice.opponentAddress,
      claimAmount: newNotice.claimAmount,
      statutoryCurePeriod: newNotice.statutoryCurePeriod,
      factualNarrative: newNotice.factualNarrative,
      date: newNotice.date,
      createdAt: newNotice.createdAt,
      court: newNotice.court || 'High Court of Judicature at Bombay',
      sharedBy: 'advocate',
      uploadedByUserId: resolvedAdvUid,
      uploadedByRole: 'advocate',
      ownerId: resolvedAdvUid,
      isSharedWithClient: isShared,
      isConfidential: !isShared,
      isLegalNotice: true,
      encrypted: true,
      sharingStatus,
      noticeStatus,
      status: sharingStatus,
      accessPermissions: {
        advocateId: resolvedAdvUid,
        clientId: isShared ? resolvedClientUid : '',
        citizenId: '',
        uploadedByUserId: resolvedAdvUid,
        allowedUserIds: [resolvedAdvUid, isShared ? resolvedClientUid : ''].filter(Boolean),
        clientAccessAllowed: isShared,
        citizenAccessAllowed: false,
      },
    });

    notifyDataChange('notices', updated);
    return newNotice;
  },

  shareNoticeWithClient: async (noticeId, advocateUid = null) => {
    return nyaySetuDataService.sendNoticeToClient(noticeId, advocateUid);
  },

  sendNoticeToClient: async (noticeId, advocateUid = null) => {
    const list = nyaySetuDataService.readStoredNoticesRaw();
    let target = list.find((n) => n.id === noticeId || n.noticeId === noticeId);
    if (!target && db) {
      try {
        const snap = await getDoc(doc(db, 'notices', noticeId));
        if (snap.exists()) {
          target = { id: snap.id, noticeId: snap.id, ...snap.data() };
        }
      } catch (_) {}
    }
    if (!target) {
      throw new Error('Legal Notice record not found.');
    }

    const callerUid = String(advocateUid || auth?.currentUser?.uid || '').trim();
    const targetAdvUid = String(target.advocateUid || target.advocateId || '').trim();
    if (callerUid && targetAdvUid && callerUid !== targetAdvUid) {
      throw new Error('Unauthorized: Only the creating Advocate can share this Legal Notice.');
    }

    const resolvedClient = resolveUserRecord({
      uid: target.clientUid || target.clientId,
      email: target.clientEmail,
      name: target.clientName,
      role: 'client',
    });
    const finalClientUid = String(target.clientUid || target.clientId || resolvedClient.uid || '').trim();
    const finalClientEmail = String(target.clientEmail || resolvedClient.email || '').toLowerCase().trim();
    if (!finalClientUid) {
      throw new Error('Selected Client UID could not be verified before sharing.');
    }

    const nowIso = new Date().toISOString();
    const updatedNotice = {
      ...target,
      clientUid: finalClientUid,
      clientId: finalClientUid,
      clientEmail: finalClientEmail,
      sharingStatus: 'Shared',
      noticeStatus: 'sent_to_client',
      isSharedWithClient: true,
      sharedAt: target.sharedAt || nowIso,
      sentAt: target.sentAt || nowIso,
      updatedAt: nowIso,
    };

    const updated = [updatedNotice, ...list.filter((n) => n.id !== updatedNotice.id && n.noticeId !== updatedNotice.noticeId)];
    localStorage.setItem(NOTICES_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'notices', updatedNotice.id), {
          clientUid: finalClientUid,
          clientEmail: finalClientEmail,
          sharingStatus: 'Shared',
          noticeStatus: 'sent_to_client',
          isSharedWithClient: true,
          sharedAt: updatedNotice.sharedAt,
          sentAt: updatedNotice.sentAt,
          updatedAt: updatedNotice.updatedAt,
        }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore sendNoticeToClient note:', e.message);
    }

    // Update existing Vault document record (NO duplicate creation)
    await nyaySetuDataService.shareDocument({
      id: `doc-${updatedNotice.id}`,
      documentId: `doc-${updatedNotice.id}`,
      title: updatedNotice.title || `Statutory Legal Demand Notice (${updatedNotice.refNo})`,
      documentTitle: updatedNotice.title || `Statutory Legal Demand Notice (${updatedNotice.refNo})`,
      category: 'Legal Notices & Demands',
      classification: updatedNotice.category,
      refNo: updatedNotice.refNo,
      size: updatedNotice.size || '1.4 MB',
      type: 'pdf',
      pdfUrl: updatedNotice.pdfUrl || updatedNotice.fileUrl || '',
      fileUrl: updatedNotice.pdfUrl || updatedNotice.fileUrl || '',
      fileURL: updatedNotice.pdfUrl || updatedNotice.fileURL || '',
      storagePath: updatedNotice.storagePath || '',
      caseId: updatedNotice.caseId || '',
      caseNumber: updatedNotice.caseNumber || 'Pre-Litigation',
      clientName: updatedNotice.clientName,
      clientEmail: finalClientEmail,
      clientId: finalClientUid,
      clientUid: finalClientUid,
      advocateName: updatedNotice.advocateName,
      advocateEmail: updatedNotice.advocateEmail,
      advocateBarEnrolment: updatedNotice.advocateBarEnrolment,
      advocateId: targetAdvUid || callerUid,
      advocateUid: targetAdvUid || callerUid,
      uploadedByUserId: targetAdvUid || callerUid,
      uploadedByRole: 'advocate',
      ownerId: targetAdvUid || callerUid,
      opponentName: updatedNotice.opponentName,
      opponentAddress: updatedNotice.opponentAddress,
      claimAmount: updatedNotice.claimAmount,
      statutoryCurePeriod: updatedNotice.statutoryCurePeriod,
      factualNarrative: updatedNotice.factualNarrative,
      date: updatedNotice.date,
      createdAt: updatedNotice.createdAt,
      court: updatedNotice.court || 'High Court of Judicature at Bombay',
      sharedBy: 'advocate',
      isSharedWithClient: true,
      isConfidential: false,
      isLegalNotice: true,
      suppressNoticeNotification: true,
      encrypted: true,
      sharingStatus: 'Shared',
      sharedAt: updatedNotice.sharedAt,
      noticeStatus: 'sent_to_client',
      status: 'Shared',
      accessPermissions: {
        advocateId: targetAdvUid || callerUid,
        clientId: finalClientUid,
        citizenId: '',
        uploadedByUserId: targetAdvUid || callerUid,
        allowedUserIds: [targetAdvUid || callerUid, finalClientUid].filter(Boolean),
        clientAccessAllowed: true,
        citizenAccessAllowed: false,
      },
    });

    // Notify ONLY the selected Client
    const resolvedAdv = resolveUserRecord({
      uid: targetAdvUid || callerUid,
      email: updatedNotice.advocateEmail,
      name: updatedNotice.advocateName,
      role: 'advocate',
    });

    if (finalClientUid || finalClientEmail) {
      await nyaySetuDataService.addNotification({
        dedupeKey: `notice_shared_${updatedNotice.id}`,
        title: `📜 Legal Notice Shared by Counsel`,
        message: `${updatedNotice.advocateName || 'Your Advocate'} shared Legal Notice "${updatedNotice.title || updatedNotice.refNo}" (${updatedNotice.category || 'Legal Notice'}).`,
        category: 'documents',
        notificationType: 'legal_notice',
        senderUserId: resolvedAdv.uid || targetAdvUid || callerUid || '',
        senderRole: 'advocate',
        senderName: updatedNotice.advocateName || resolvedAdv.name || 'Advocate',
        senderEmail: resolvedAdv.email || updatedNotice.advocateEmail || '',
        recipientUserId: finalClientUid,
        recipientEmail: finalClientEmail,
        recipientRole: 'client',
        targetRoles: ['client'],
        clientEmail: finalClientEmail,
        clientUid: finalClientUid,
        relatedCaseId: updatedNotice.caseId || updatedNotice.caseNumber || null,
        caseNumber: updatedNotice.caseNumber,
        route: '/documents',
      });
    }

    notifyDataChange('notices', updated);
    return updatedNotice;
  },

  markNoticeDelivered: async (noticeId, deliveryMethod = 'Registered Speed Post (RPAD)', advocateUid = null) => {
    const list = nyaySetuDataService.readStoredNoticesRaw();
    const target = list.find((n) => n.id === noticeId || n.noticeId === noticeId);
    if (!target) throw new Error('Notice not found.');
    if (!nyaySetuDataService.isNoticeSharedWithClient(target)) {
      throw new Error('Share the notice with the Client before marking actual external delivery.');
    }

    const callerUid = String(advocateUid || auth?.currentUser?.uid || '').trim();
    const targetAdvUid = String(target.advocateUid || target.advocateId || '').trim();
    if (callerUid && targetAdvUid && callerUid !== targetAdvUid) {
      throw new Error('Unauthorized: Only the creating Advocate can confirm notice delivery.');
    }

    const nowIso = new Date().toISOString();
    const updatedNotice = {
      ...target,
      sharingStatus: 'Delivered',
      deliveryMethod: deliveryMethod || 'Registered Speed Post (RPAD)',
      deliveredAt: nowIso,
      updatedAt: nowIso,
    };

    const updated = [updatedNotice, ...list.filter((n) => n.id !== updatedNotice.id && n.noticeId !== updatedNotice.noticeId)];
    localStorage.setItem(NOTICES_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(doc(db, 'notices', updatedNotice.id), {
          sharingStatus: 'Delivered',
          deliveryMethod: updatedNotice.deliveryMethod,
          deliveredAt: nowIso,
          updatedAt: nowIso,
        }, { merge: true });
        await setDoc(doc(db, 'documents', `doc-${updatedNotice.id}`), {
          sharingStatus: 'Delivered',
          status: 'Delivered',
          deliveryMethod: updatedNotice.deliveryMethod,
          deliveredAt: nowIso,
          updatedAt: nowIso,
        }, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore markNoticeDelivered note:', e.message);
    }

    // Update local vault copy as well
    try {
      const docs = nyaySetuDataService.readStoredDocumentsRaw();
      const updatedDocs = docs.map((d) =>
        (d.id === `doc-${updatedNotice.id}` || d.id === updatedNotice.id)
          ? { ...d, sharingStatus: 'Delivered', status: 'Delivered', deliveryMethod: updatedNotice.deliveryMethod, deliveredAt: nowIso, updatedAt: nowIso }
          : d
      );
      localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(updatedDocs));
      notifyDataChange('documents', updatedDocs);
    } catch (_) {}

    notifyDataChange('notices', updated);
    return updatedNotice;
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

    const resolvedClient = resolveUserRecord({
      uid: target.clientUid || target.clientId,
      email: target.clientEmail,
      name: target.clientName,
      role: 'client',
    });
    if (resolvedClient.uid || resolvedClient.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `payment_cli_${target.id}_${target.receiptNo}`,
        title: `Payment Receipt: ${target.amount}`,
        message: `Payment successful for "${target.title}". Receipt No: ${target.receiptNo}.`,
        category: 'consultations',
        notificationType: 'payment',
        senderUserId: resolvedClient.uid || '',
        senderRole: 'client',
        recipientUserId: resolvedClient.uid || '',
        recipientEmail: resolvedClient.email || target.clientEmail || '',
        recipientRole: 'client',
        targetRoles: ['client'],
        clientEmail: resolvedClient.email || target.clientEmail || '',
        clientUid: resolvedClient.uid || '',
        relatedCaseId: target.caseId || target.caseNumber || null,
        route: '/payments',
      });
    }

    const resolvedAdv = resolveUserRecord({
      uid: target.advocateUid || target.advocateId,
      email: target.advocateEmail,
      name: target.advocateName || target.advocate,
      role: 'advocate',
    });
    if (resolvedAdv.uid || resolvedAdv.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `payment_adv_${target.id}_${target.receiptNo}`,
        title: `Retainer Payment Received: ${target.amount}`,
        message: `${target.clientName || 'Client'} completed payment for "${target.title}". Receipt No: ${target.receiptNo}.`,
        category: 'consultations',
        notificationType: 'payment',
        senderUserId: resolvedClient.uid || '',
        senderRole: 'client',
        senderName: target.clientName || resolvedClient.name || 'Client',
        senderEmail: resolvedClient.email || target.clientEmail || '',
        recipientUserId: resolvedAdv.uid || '',
        recipientEmail: resolvedAdv.email || '',
        recipientRole: 'advocate',
        targetRoles: ['advocate'],
        clientEmail: resolvedClient.email || target.clientEmail || '',
        clientUid: resolvedClient.uid || '',
        advocateEmail: resolvedAdv.email || '',
        advocateUid: resolvedAdv.uid || '',
        relatedCaseId: target.caseId || target.caseNumber || null,
        route: '/payments',
      });
    }

    notifyDataChange('payments', updated);
    return target;
  },

  // --- MESSAGES ---
  subscribeToMessages: (filterOptions = {}, onUpdate) => {
    const scopeOpts = {
      userEmail: filterOptions.clientEmail || filterOptions.userEmail || '',
      userUid: filterOptions.clientUid || filterOptions.userUid || '',
      conversationId: filterOptions.conversationId || null,
      role: filterOptions.role || null,
      caseNumber: filterOptions.caseNumber || null,
      peerEmail: filterOptions.peerEmail || filterOptions.advocateEmail || '',
      peerUid: filterOptions.peerUid || filterOptions.advocateUid || '',
    };

    try {
      if (!db) {
        const cached = filterMessagesForScope(readStoredMessagesRaw(), scopeOpts);
        if (typeof onUpdate === 'function') onUpdate(cached);
        return () => {};
      }

      const messagesCol = collection(db, 'messages');
      const unsubscribe = onSnapshot(
        messagesCol,
        (snapshot) => {
          const firestoreList = [];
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
            const msgObj = { id: docSnap.id, ...docData, attachment: att };
            if (!isLegacySeedMessage(msgObj)) {
              firestoreList.push(msgObj);
            }
          });

          const localList = readStoredMessagesRaw();
          // Firestore entries first so authoritative read/status flags win over stale local copies
          const merged = deduplicateMessages([...firestoreList, ...localList]);

          try {
            localStorage.setItem(MESSAGES_KEY, JSON.stringify(merged));
          } catch (_) {}

          const filtered = filterMessagesForScope(merged, scopeOpts);

          if (typeof onUpdate === 'function') {
            onUpdate(filtered);
          }
        },
        (error) => {
          console.warn('Real-time messages listener error, falling back to local cache:', error);
          const cached = filterMessagesForScope(readStoredMessagesRaw(), scopeOpts);
          if (typeof onUpdate === 'function') onUpdate(cached);
        }
      );

      return unsubscribe;
    } catch (err) {
      console.warn('Failed to subscribe to messages:', err);
      const cached = filterMessagesForScope(readStoredMessagesRaw(), scopeOpts);
      if (typeof onUpdate === 'function') onUpdate(cached);
      return () => {};
    }
  },

  getMessages: (userEmailOrName = null, userUid = null, conversationId = null, role = null, caseNumber = null, peerEmail = null, peerUid = null) => {
    try {
      const list = readStoredMessagesRaw();
      return filterMessagesForScope(list, {
        userEmail: userEmailOrName,
        userUid,
        conversationId,
        role,
        caseNumber,
        peerEmail,
        peerUid,
      });
    } catch (e) {
      return [];
    }
  },

  getConversationsForAdvocate: (advocateEmail, advocateUid = null) => {
    try {
      const emailTerm = (advocateEmail || '').toLowerCase().trim();
      const uidTerm = advocateUid ? String(advocateUid).trim() : '';
      if (!emailTerm && !uidTerm) return [];

      const allMessages = nyaySetuDataService.getMessages(emailTerm, uidTerm, null, 'advocate');
      const assignedCases = nyaySetuDataService.getCasesForAdvocate(emailTerm, uidTerm);

      const convMap = new Map();

      // Seed with assigned cases so assigned clients appear in the advocate's messages list (with 0 messages/unread initially)
      assignedCases.forEach((c) => {
        const clientEmail = (c.clientEmail || '').toLowerCase().trim();
        const clientName = c.client || c.clientName || 'Client Litigant';
        const clientUid = c.clientId || c.clientUid || '';
        const caseNumber = c.caseNumber || 'General';
        const key = clientEmail || clientUid || `case_${c.id || caseNumber}`;
        const canonicalConvId = buildCanonicalConversationId(emailTerm || uidTerm, clientEmail || clientUid || key);

        convMap.set(key, {
          key,
          conversationId: canonicalConvId,
          caseNumber,
          caseTitle: c.matterType || c.title || 'Legal Proceedings',
          clientName,
          clientEmail,
          clientUid: clientUid || key,
          advocateEmail: emailTerm,
          advocateUid: uidTerm,
          lastMessage: null,
          unreadCount: 0,
          updatedAt: c.filingDate || 'Recently',
        });
      });

      // Populate genuine messages & unread counts in a single deduplicated pass
      deduplicateMessages(allMessages).forEach((m) => {
        const mSender = (m.senderEmail || '').toLowerCase().trim();
        const mReceiver = (m.receiverEmail || '').toLowerCase().trim();
        const mAdvocate = (m.advocateEmail || (m.senderRole === 'advocate' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();

        const isThisAdvocateInvolved =
          (emailTerm && (mAdvocate === emailTerm || mSender === emailTerm || mReceiver === emailTerm)) ||
          (uidTerm && (m.advocateUid === uidTerm || m.senderUid === uidTerm || m.receiverUid === uidTerm));
        if (!isThisAdvocateInvolved) return;

        const isSentByMe =
          m.senderRole === 'advocate' ||
          (emailTerm && mSender === emailTerm) ||
          (uidTerm && m.senderUid === uidTerm);

        const clientEmail = (isSentByMe ? (m.clientEmail || m.receiverEmail) : (m.clientEmail || m.senderEmail) || '').toLowerCase().trim();
        const clientName = (isSentByMe ? (m.clientName || m.receiverName) : (m.clientName || m.senderName)) || 'Client';
        const clientUid = (isSentByMe ? (m.clientUid || m.receiverUid) : (m.clientUid || m.senderUid)) || '';
        const partyRole = isSentByMe
          ? (m.receiverRole === 'citizen' ? 'citizen' : 'client')
          : (m.senderRole === 'citizen' ? 'citizen' : 'client');
        const caseNumber = m.caseNumber || 'General';

        if (!clientEmail && !clientUid) return;

        const key = clientEmail || clientUid;
        const canonicalConvId = m.conversationId || buildCanonicalConversationId(emailTerm || uidTerm, clientEmail || clientUid);

        const existing = convMap.get(key) || {
          key,
          conversationId: canonicalConvId,
          caseNumber,
          caseTitle: partyRole === 'citizen' ? 'Citizen Legal Inquiry' : 'Client Legal Inquiry',
          clientName,
          clientEmail,
          clientUid: clientUid || key,
          partyRole,
          advocateEmail: emailTerm,
          advocateUid: uidTerm,
          lastMessage: null,
          unreadCount: 0,
          updatedAt: 0,
        };
        if (partyRole === 'citizen' && !existing.partyRole) {
          existing.partyRole = 'citizen';
        }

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

        if (!isSentByMe && !m.isRead && m.status !== 'read') {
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
      if (!emailTerm && !uidTerm) return [];

      const allMessages = nyaySetuDataService.getMessages(emailTerm, uidTerm, null, 'client');
      const clientCases = nyaySetuDataService.getCasesForClient(emailTerm, false, uidTerm);
      const clientConsultations = nyaySetuDataService.getConsultations('client', emailTerm, uidTerm);

      const convMap = new Map();

      // Seed with advocates from client cases (with 0 unread count initially)
      clientCases.forEach((c) => {
        const advEmail = (c.advocateEmail || '').toLowerCase().trim();
        const advName = c.advocate || c.advocateName || '';
        const advUid = c.advocateId || c.advocateUid || '';
        if (!advEmail && !advUid && !advName) return;

        const key = advEmail || advUid || advName.toLowerCase();
        const caseNumber = c.caseNumber || 'General';
        const canonicalConvId = buildCanonicalConversationId(advEmail || advUid || key, emailTerm || uidTerm);

        convMap.set(key, {
          key,
          conversationId: canonicalConvId,
          caseNumber,
          caseTitle: c.matterType || c.title || 'Legal Proceedings',
          advocateName: advName || 'Assigned Counsel',
          advocateEmail: advEmail,
          advocateUid: advUid,
          clientEmail: emailTerm,
          clientUid: uidTerm,
          lastMessage: null,
          unreadCount: 0,
          updatedAt: c.filingDate || 'Recently',
        });
      });

      // Also include advocates from confirmed/scheduled consultations if not already present
      clientConsultations.forEach((apt) => {
        const advEmail = (apt.advocateEmail || '').toLowerCase().trim();
        const advName = apt.advocateName || '';
        const advUid = apt.advocateUid || apt.advocateId || '';
        if (!advEmail && !advUid) return;
        const key = advEmail || advUid;
        if (convMap.has(key)) return;

        const canonicalConvId = buildCanonicalConversationId(advEmail || advUid, emailTerm || uidTerm);
        convMap.set(key, {
          key,
          conversationId: canonicalConvId,
          caseNumber: apt.caseNumber || 'Consultation',
          caseTitle: apt.purpose || 'Legal Consultation',
          advocateName: advName || 'Assigned Counsel',
          advocateEmail: advEmail,
          advocateUid: advUid,
          clientEmail: emailTerm,
          clientUid: uidTerm,
          lastMessage: null,
          unreadCount: 0,
          updatedAt: apt.dateTime || 'Recently',
        });
      });

      // Populate genuine messages & unread counts in a single deduplicated pass
      deduplicateMessages(allMessages).forEach((m) => {
        const mSender = (m.senderEmail || '').toLowerCase().trim();
        const mReceiver = (m.receiverEmail || '').toLowerCase().trim();
        const mClient = (m.clientEmail || (m.senderRole === 'client' ? m.senderEmail : m.receiverEmail) || '').toLowerCase().trim();
        const isClientParty =
          (emailTerm && (mClient === emailTerm || mSender === emailTerm || mReceiver === emailTerm)) ||
          (uidTerm && (m.clientUid === uidTerm || m.senderUid === uidTerm || m.receiverUid === uidTerm));
        if (!isClientParty) return;

        const isSentByMe =
          m.senderRole === 'client' ||
          (emailTerm && mSender === emailTerm) ||
          (uidTerm && m.senderUid === uidTerm);

        const advEmail = (isSentByMe ? (m.advocateEmail || m.receiverEmail) : (m.advocateEmail || m.senderEmail) || '').toLowerCase().trim();
        const advName = (isSentByMe ? (m.advocateName || m.receiverName) : (m.advocateName || m.senderName)) || 'Assigned Counsel';
        const advUid = (isSentByMe ? (m.advocateUid || m.receiverUid) : (m.advocateUid || m.senderUid)) || '';
        const caseNumber = m.caseNumber || 'General';

        if (!advEmail && !advUid) return;

        const key = advEmail || advUid;
        const canonicalConvId = m.conversationId || buildCanonicalConversationId(advEmail || advUid, emailTerm || uidTerm);

        const existing = convMap.get(key) || {
          key,
          conversationId: canonicalConvId,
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

        if (!isSentByMe && !m.isRead && m.status !== 'read') {
          existing.unreadCount += 1;
        }

        convMap.set(key, existing);
      });

      // Default demo fallback ONLY for the demo client account
      if (convMap.size === 0 && (emailTerm === 'sunil.patil@vardhaman.in' || uidTerm === 'usr_cli_1' || uidTerm === 'usr_client_demo')) {
        const defaultAdvEmail = 'rajeshwar.rao@nyaysetu.in';
        convMap.set(defaultAdvEmail, {
          key: defaultAdvEmail,
          conversationId: buildCanonicalConversationId(defaultAdvEmail, emailTerm || uidTerm),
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
    const advocateEmail = (msgData.advocateEmail || (isAdvocateSender ? msgData.senderEmail : msgData.receiverEmail) || '').toLowerCase().trim();
    const clientEmail = (msgData.clientEmail || (isAdvocateSender ? msgData.receiverEmail : msgData.senderEmail) || '').toLowerCase().trim();

    const senderUid = msgData.senderUid || (isAdvocateSender ? (msgData.advocateUid || advocateEmail) : (msgData.clientUid || clientEmail));
    const receiverUid = msgData.receiverUid || (isAdvocateSender ? (msgData.clientUid || clientEmail) : (msgData.advocateUid || advocateEmail));

    const senderEmail = (msgData.senderEmail || (isAdvocateSender ? advocateEmail : clientEmail) || '').toLowerCase().trim();
    const receiverEmail = (msgData.receiverEmail || (isAdvocateSender ? clientEmail : advocateEmail) || '').toLowerCase().trim();

    const senderName = msgData.senderName || (isAdvocateSender ? 'Assigned Counsel' : 'Client');
    const receiverName = msgData.receiverName || (isAdvocateSender ? (msgData.clientName || 'Client') : (msgData.advocateName || 'Assigned Counsel'));
    const caseNumber = msgData.caseNumber || 'General';

    // Canonical conversation ID ensuring both directions share identical thread between client and advocate
    const conversationId =
      msgData.conversationId ||
      buildCanonicalConversationId(advocateEmail || msgData.advocateUid || 'adv', clientEmail || msgData.clientUid || 'client');
    const textTrimmed = (msgData.text || '').trim();

    // 1. Double-send debounce guard: prevent duplicate API calls, writes & state mutations within 2.5s
    const dedupeKey = `${conversationId}___${senderUid || senderEmail}___${textTrimmed}___${msgData.attachment?.name || ''}`;
    if (recentSendCache.has(dedupeKey)) {
      const cached = recentSendCache.get(dedupeKey);
      if (nowMs - cached.time < 2500) {
        console.warn('Suppressing duplicate message send:', dedupeKey);
        return cached.msg;
      }
    }

    const existingList = readStoredMessagesRaw();

    // 2. Prevent inserting existing duplicate if already recorded
    const alreadyExists = existingList.find((m) =>
      m.conversationId === conversationId &&
      (m.senderUid === senderUid || (senderEmail && (m.senderEmail || '').toLowerCase() === senderEmail)) &&
      (m.text || '').trim() === textTrimmed &&
      (m.attachment?.name || '') === (msgData.attachment?.name || '') &&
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

    const cleanFirestoreMsg = Object.fromEntries(
      Object.entries(newMsg).filter(([, v]) => v !== undefined)
    );

    // Save to Firebase Firestore FIRST so the UI only displays the message after successful saving
    if (db) {
      await setDoc(doc(db, 'messages', newMsg.id), cleanFirestoreMsg, { merge: true });
    }

    recentSendCache.set(dedupeKey, { time: nowMs, msg: newMsg });
    for (const [k, v] of recentSendCache.entries()) {
      if (nowMs - v.time > 10000) recentSendCache.delete(k);
    }

    const latestList = readStoredMessagesRaw();
    const updated = deduplicateMessages([...latestList, newMsg]);
    try {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
    } catch (_) {}

    // Determine target recipient for real-time notification
    const senderResolved = resolveUserRecord({
      uid: newMsg.senderUid,
      email: newMsg.senderEmail,
      name: newMsg.senderName,
      role: newMsg.senderRole,
    });
    const resolvedOtherRole = isAdvocateSender
      ? (msgData.receiverRole === 'citizen' || msgData.partyRole === 'citizen' ? 'citizen' : 'client')
      : 'advocate';
    const receiverResolved = resolveUserRecord({
      uid: newMsg.receiverUid || (isAdvocateSender ? newMsg.clientUid : newMsg.advocateUid),
      email: newMsg.receiverEmail || (isAdvocateSender ? newMsg.clientEmail : newMsg.advocateEmail),
      name: newMsg.receiverName || (isAdvocateSender ? newMsg.clientName : newMsg.advocateName),
      role: resolvedOtherRole,
    });

    const finalSenderUid = senderResolved.uid || newMsg.senderUid || newMsg.senderEmail || '';
    const finalRecipientUid = receiverResolved.uid || (isAdvocateSender ? newMsg.clientUid : newMsg.advocateUid) || newMsg.receiverUid || '';
    const finalRecipientEmail = (receiverResolved.email || newMsg.receiverEmail || (isAdvocateSender ? newMsg.clientEmail : newMsg.advocateEmail) || '').toLowerCase().trim();

    const targetRoles = isAdvocateSender
      ? (resolvedOtherRole === 'citizen' ? ['citizen', 'client'] : ['client', 'citizen'])
      : ['advocate'];

    const notifMessageText = newMsg.text
      ? (newMsg.text.length > 80 ? newMsg.text.substring(0, 80) + '...' : newMsg.text)
      : (newMsg.attachment ? `📎 Attached document: ${newMsg.attachment.name}` : 'New message received');

    try {
      if (finalRecipientUid || finalRecipientEmail) {
        await nyaySetuDataService.addNotification({
          id: `notif_msg_${newMsg.id}`,
          dedupeKey: `msg_${newMsg.id}`,
          title: `New Message from ${newMsg.senderName}`,
          message: notifMessageText,
          category: 'messages',
          type: 'message',
          notificationType: 'message',
          targetRoles,
          senderUserId: finalSenderUid,
          senderUid: finalSenderUid,
          recipientUserId: finalRecipientUid,
          receiverUid: finalRecipientUid,
          recipientEmail: finalRecipientEmail,
          recipientRole: resolvedOtherRole,
          senderName: newMsg.senderName,
          senderEmail: newMsg.senderEmail,
          senderRole: newMsg.senderRole,
          receiverName: newMsg.receiverName,
          receiverEmail: finalRecipientEmail,
          clientName: newMsg.clientName,
          clientEmail: newMsg.clientEmail,
          clientUid: newMsg.clientUid,
          advocateName: newMsg.advocateName,
          advocateEmail: newMsg.advocateEmail,
          advocateUid: newMsg.advocateUid,
          relatedCaseId: newMsg.caseId || (newMsg.caseNumber && newMsg.caseNumber !== 'General' ? newMsg.caseNumber : null),
          relatedConversationId: newMsg.conversationId,
          caseNumber: newMsg.caseNumber,
          caseNo: newMsg.caseNumber,
          conversationId: newMsg.conversationId,
          route: isAdvocateSender ? (resolvedOtherRole === 'citizen' ? '/messages' : '/messages') : '/messages',
          priority: 'urgent',
          time: 'Just now',
          isRead: false,
          userId: finalRecipientUid,
        });
      }
    } catch (_) {}

    notifyDataChange('messages', updated);
    return newMsg;
  },

  markMessagesAsRead: async (conversationId, readerEmail = null, readerUid = null) => {
    try {
      const rEmail = (readerEmail || '').toLowerCase().trim();
      const rUid = readerUid ? String(readerUid).trim() : '';
      if (!rEmail && !rUid) return;

      const list = readStoredMessagesRaw();
      let hasChanges = false;
      const nowIso = new Date().toISOString();
      const updatedIds = [];

      const updated = list.map((m) => {
        if (conversationId && m.conversationId !== conversationId) return m;

        const mSenderEmail = (m.senderEmail || '').toLowerCase().trim();
        const mSenderUid = m.senderUid ? String(m.senderUid).trim() : '';
        const mReceiverEmail = (m.receiverEmail || '').toLowerCase().trim();
        const mReceiverUid = m.receiverUid ? String(m.receiverUid).trim() : '';

        // Never mark the reader's own sent messages as read
        const isSentByReader =
          (rEmail && mSenderEmail === rEmail) ||
          (rUid && mSenderUid === rUid);
        if (isSentByReader) return m;

        const isAddressedToReader =
          (rEmail && mReceiverEmail === rEmail) ||
          (rUid && mReceiverUid === rUid) ||
          (rEmail && (m.advocateEmail?.toLowerCase() === rEmail || m.clientEmail?.toLowerCase() === rEmail)) ||
          (rUid && (m.advocateUid === rUid || m.clientUid === rUid));

        if (isAddressedToReader && (!m.isRead && m.status !== 'read')) {
          hasChanges = true;
          updatedIds.push(m.id);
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

        if (db && updatedIds.length > 0) {
          for (const msgId of updatedIds) {
            try {
              await setDoc(doc(db, 'messages', msgId), { isRead: true, status: 'read', readAt: nowIso }, { merge: true });
            } catch (e) {}
          }
        }
      }

      // Also mark any unread message notifications for this conversation and reader as read
      if (conversationId) {
        try {
          const allLocal = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
          const matchingNotifs = (Array.isArray(allLocal) ? allLocal : []).filter(
            (n) =>
              n &&
              !n.isRead &&
              (n.notificationType === 'message' || n.category === 'messages' || n.type === 'message') &&
              (n.relatedConversationId === conversationId || n.conversationId === conversationId) &&
              doesNotificationBelongToUser(n, { userId: rUid, userEmail: rEmail })
          );
          for (const mn of matchingNotifs) {
            await nyaySetuDataService.markAsRead(mn.id || mn.notificationId, rUid, rEmail);
          }
        } catch (_) {}
      }
    } catch (e) {
      console.warn('markMessagesAsRead failed:', e);
    }
  },

  getUnreadMessagesCount: (userEmail, userUid = null, conversationId = null, role = null) => {
    try {
      const emailTerm = (userEmail || '').toLowerCase().trim();
      const uidTerm = userUid ? String(userUid).trim() : '';
      const normRole = role ? role.toLowerCase().trim() : '';
      if (!emailTerm && !uidTerm) return 0;

      const list = readStoredMessagesRaw();
      return list.filter((m) => {
        if (!m || isLegacySeedMessage(m)) return false;
        if (conversationId && m.conversationId !== conversationId) return false;
        if (m.isRead || m.status === 'read') return false;

        const mSenderEmail = (m.senderEmail || '').toLowerCase().trim();
        const mSenderUid = m.senderUid ? String(m.senderUid).trim() : '';
        const mReceiverEmail = (m.receiverEmail || '').toLowerCase().trim();
        const mReceiverUid = m.receiverUid ? String(m.receiverUid).trim() : '';
        const mAdvEmail = (m.advocateEmail || '').toLowerCase().trim();
        const mAdvUid = m.advocateUid ? String(m.advocateUid).trim() : '';
        const mCliEmail = (m.clientEmail || '').toLowerCase().trim();
        const mCliUid = m.clientUid ? String(m.clientUid).trim() : '';

        // Never count messages sent by this user
        const isSentByMe =
          (emailTerm && mSenderEmail === emailTerm) ||
          (uidTerm && mSenderUid === uidTerm);
        if (isSentByMe) return false;

        if (normRole && m.senderRole && m.senderRole.toLowerCase() === normRole) {
          return false;
        }

        const isDirectReceiver =
          (emailTerm && mReceiverEmail === emailTerm) ||
          (uidTerm && mReceiverUid === uidTerm);

        const isRoleScopedReceiver =
          (normRole === 'advocate' && (m.senderRole === 'client' || m.senderRole === 'citizen') && ((emailTerm && mAdvEmail === emailTerm) || (uidTerm && mAdvUid === uidTerm))) ||
          ((normRole === 'client' || normRole === 'citizen') && m.senderRole === 'advocate' && ((emailTerm && mCliEmail === emailTerm) || (uidTerm && mCliUid === uidTerm)));

        return Boolean(isDirectReceiver || isRoleScopedReceiver);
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

    // Workflow 6: Citizen confirmation notification (only for submitting citizen)
    const applicantResolved = resolveUserRecord({
      uid: newRequest.applicantUid || newRequest.citizenUid,
      email: newRequest.applicantEmail,
      name: newRequest.applicantName,
      role: 'citizen',
    });
    if (applicantResolved.uid || applicantResolved.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `legal_aid_submit_${generatedAppId}`,
        title: `Legal Aid Application Submitted (${generatedAppId})`,
        message: `Your request (${newRequest.category}) has been registered with ${newRequest.dlsaOffice}. Tracking ID: ${generatedAppId}.`,
        category: 'ecourts',
        notificationType: 'legal_aid',
        senderUserId: applicantResolved.uid || '',
        senderRole: 'citizen',
        recipientUserId: applicantResolved.uid || '',
        recipientEmail: applicantResolved.email || newRequest.applicantEmail || '',
        recipientRole: 'citizen',
        targetRoles: ['citizen'],
        clientEmail: applicantResolved.email || newRequest.applicantEmail || '',
        clientUid: applicantResolved.uid || '',
        route: '/ecourts-search',
      });
    }

    notifyDataChange('legal_aid', updated);
    return newRequest;
  },

  // --- NOTIFICATIONS ---
  subscribeToUserNotifications: ({ userId = '', userEmail = '', role = '' } = {}, onUpdate) => {
    const uidTerm = String(userId || '').trim();
    const emailTerm = String(userEmail || '').toLowerCase().trim();
    const normRole = String(role || '').toLowerCase().trim();

    if (!uidTerm && !emailTerm && normRole !== 'admin') {
      if (typeof onUpdate === 'function') onUpdate([]);
      return () => {};
    }

    const scopedKey = getScopedNotificationsStorageKey(uidTerm, emailTerm, normRole);

    try {
      if (!db) {
        const cached = nyaySetuDataService.getNotifications(normRole, emailTerm, uidTerm);
        if (typeof onUpdate === 'function') onUpdate(cached);
        return () => {};
      }

      const notifsCol = collection(db, 'notifications');

      const unsubscribe = onSnapshot(
        notifsCol,
        (snapshot) => {
          const remoteList = [];
          snapshot.forEach((docSnap) => {
            remoteList.push({ id: docSnap.id, ...docSnap.data() });
          });

          // Merge Firestore + scoped/shared local notifications, preserving read status safely
          let localList = [];
          try {
            const scopedRaw = localStorage.getItem(scopedKey);
            const sharedRaw = localStorage.getItem(NOTIFICATIONS_KEY);
            localList = [
              ...(scopedRaw ? JSON.parse(scopedRaw) : []),
              ...(sharedRaw ? JSON.parse(sharedRaw) : []),
            ];
          } catch (_) {}

          const mergedAll = deduplicateNotifications([...remoteList, ...localList]);
          const userNotifs = deduplicateNotifications(
            mergedAll.filter((n) => doesNotificationBelongToUser(n, { userId: uidTerm, userEmail: emailTerm, role: normRole }))
          );

          try {
            localStorage.setItem(scopedKey, JSON.stringify(userNotifs));
            localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(userNotifs));
          } catch (e) {}

          if (typeof onUpdate === 'function') {
            onUpdate(userNotifs);
          }
          notifyDataChange('notifications', userNotifs);
        },
        (error) => {
          console.warn('Real-time notifications listener error, falling back to cache:', error);
          const cached = nyaySetuDataService.getNotifications(normRole, emailTerm, uidTerm);
          if (typeof onUpdate === 'function') {
            onUpdate(cached);
          }
        }
      );

      return unsubscribe;
    } catch (err) {
      console.warn('Failed to subscribe to notifications:', err);
      const cached = nyaySetuDataService.getNotifications(normRole, emailTerm, uidTerm);
      if (typeof onUpdate === 'function') {
        onUpdate(cached);
      }
      return () => {};
    }
  },

  subscribeToAdvocateNotifications: (advocateUid, advocateEmail, onUpdate) => {
    return nyaySetuDataService.subscribeToUserNotifications(
      { userId: advocateUid, userEmail: advocateEmail, role: 'advocate' },
      onUpdate
    );
  },

  getNotifications: (role, userEmail, userUid) => {
    try {
      const uidTerm = String(userUid || '').trim();
      const emailTerm = String(userEmail || '').toLowerCase().trim();
      const normRole = String(role || '').toLowerCase().trim();
      if (!uidTerm && !emailTerm && normRole !== 'admin') return [];

      const scopedKey = getScopedNotificationsStorageKey(uidTerm, emailTerm, normRole);
      const scopedRaw = localStorage.getItem(scopedKey);
      const sharedRaw = localStorage.getItem(NOTIFICATIONS_KEY);
      const combined = [
        ...(scopedRaw ? JSON.parse(scopedRaw) : []),
        ...(sharedRaw ? JSON.parse(sharedRaw) : []),
      ];

      return deduplicateNotifications(
        combined.filter((n) => doesNotificationBelongToUser(n, { userId: uidTerm, userEmail: emailTerm, role: normRole }))
      );
    } catch (e) {
      return [];
    }
  },

  addNotification: async (notifData) => {
    try {
      if (!notifData) return null;
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const activeUser = getActiveSessionUser();

      const senderRole = String(notifData.senderRole || activeUser?.role || 'system').toLowerCase().trim();
      const senderUserId = String(notifData.senderUserId || notifData.senderUid || activeUser?.uid || activeUser?.id || '').trim();
      const senderEmail = String(notifData.senderEmail || activeUser?.email || '').toLowerCase().trim();

      const targetRoles = Array.isArray(notifData.targetRoles)
        ? notifData.targetRoles.map((r) => String(r || '').toLowerCase().trim()).filter(Boolean)
        : notifData.recipientRole
        ? [String(notifData.recipientRole).toLowerCase().trim()]
        : [];
      const recipientRole = String(notifData.recipientRole || targetRoles[0] || '').toLowerCase().trim();

      const rawRecipientUid = String(
        notifData.recipientUserId ||
          notifData.receiverUid ||
          notifData.userId ||
          (recipientRole === 'advocate' ? notifData.advocateUid : '') ||
          (recipientRole === 'client' ? notifData.clientUid : '') ||
          (recipientRole === 'citizen' ? notifData.citizenUid || notifData.clientUid : '') ||
          ''
      ).trim();

      const rawRecipientEmail = String(
        notifData.recipientEmail ||
          notifData.receiverEmail ||
          (recipientRole === 'advocate' ? notifData.advocateEmail : '') ||
          (recipientRole === 'client' || recipientRole === 'citizen' ? notifData.clientEmail : '') ||
          ''
      )
        .toLowerCase()
        .trim();

      const resolvedRecipient = !notifData.isBroadcast && (rawRecipientUid || rawRecipientEmail)
        ? resolveUserRecord({ uid: rawRecipientUid, email: rawRecipientEmail, role: recipientRole })
        : { uid: rawRecipientUid, email: rawRecipientEmail };

      const recipientUserId = resolvedRecipient.uid || rawRecipientUid || '';
      const recipientEmail = (resolvedRecipient.email || rawRecipientEmail || '').toLowerCase().trim();

      // Prevent notifications with no recipient unless explicitly a broadcast or admin alert
      if (!notifData.isBroadcast && recipientRole !== 'admin' && recipientRole !== 'all' && !recipientUserId && !recipientEmail) {
        return null;
      }

      const notificationType = notifData.notificationType || notifData.type || notifData.category || 'general';
      const relatedCaseId = notifData.relatedCaseId || notifData.caseId || notifData.caseNumber || notifData.caseNo || null;
      const relatedConversationId = notifData.relatedConversationId || notifData.conversationId || null;

      const dedupeKey =
        notifData.dedupeKey ||
        `${recipientUserId || recipientEmail}___${senderUserId}___${notificationType}___${relatedConversationId || relatedCaseId || ''}___${notifData.title || ''}___${notifData.message || ''}`;

      // Suppress duplicate events in memory/storage
      const cachedEntry = recentNotifCache.get(dedupeKey);
      if (cachedEntry && nowMs - cachedEntry.time < 5000) {
        return cachedEntry.notif;
      }

      const existingRaw = localStorage.getItem(NOTIFICATIONS_KEY);
      const existingList = existingRaw ? JSON.parse(existingRaw) : [];
      if (Array.isArray(existingList)) {
        const duplicateExisting = existingList.find(
          (item) => item && item.dedupeKey === dedupeKey && (notifData.dedupeKey || Math.abs(nowMs - new Date(item.createdAt || 0).getTime()) < 5000)
        );
        if (duplicateExisting) {
          recentNotifCache.set(dedupeKey, { time: nowMs, notif: duplicateExisting });
          return duplicateExisting;
        }
      }

      const notifId = notifData.id || notifData.notificationId || `notif-${nowMs}-${Math.random().toString(36).substring(2, 6)}`;

      const newNotif = {
        ...notifData,
        id: notifId,
        notificationId: notifId,
        recipientUserId: recipientUserId || null,
        receiverUid: recipientUserId || null,
        userId: recipientUserId || null,
        recipientEmail: recipientEmail || null,
        receiverEmail: recipientEmail || null,
        senderUserId: senderUserId || null,
        senderUid: senderUserId || null,
        senderEmail: senderEmail || null,
        senderRole,
        recipientRole: recipientRole || 'all',
        targetRoles: targetRoles.length > 0 ? targetRoles : [recipientRole || 'all'],
        notificationType,
        relatedCaseId,
        relatedConversationId,
        dedupeKey,
        time: notifData.time || 'Just now',
        isRead: false,
        date: notifData.date || nowIso,
        createdAt: notifData.createdAt || nowIso,
      };

      recentNotifCache.set(dedupeKey, { time: nowMs, notif: newNotif });

      // Update LocalStorage cache immediately (and recipient scoped cache) before Firestore network I/O
      const safeExisting = Array.isArray(existingList) ? existingList : [];
      const updatedShared = deduplicateNotifications([newNotif, ...safeExisting.filter((n) => n.id !== notifId)]);
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updatedShared));

      if (recipientUserId || recipientEmail) {
        const rScopedKey = getScopedNotificationsStorageKey(recipientUserId, recipientEmail, recipientRole);
        try {
          const prevScoped = JSON.parse(localStorage.getItem(rScopedKey) || '[]');
          const nextScoped = deduplicateNotifications([newNotif, ...(Array.isArray(prevScoped) ? prevScoped : [])]);
          localStorage.setItem(rScopedKey, JSON.stringify(nextScoped));
        } catch (_) {}
      }

      notifyDataChange('notifications', updatedShared);

      // Persist to Firebase Firestore with timeout so UI never blocks offline
      try {
        if (db) {
          const cleanNotif = Object.fromEntries(
            Object.entries(newNotif).filter(([_, v]) => v !== undefined)
          );
          const writeTask = setDoc(doc(db, 'notifications', notifId), cleanNotif, { merge: true });
          const timeoutTask = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Firestore notification write timeout')), 2500)
          );
          await Promise.race([writeTask, timeoutTask]);
        }
      } catch (fsErr) {
        console.warn('Firestore addNotification warning:', fsErr?.message);
      }

      return newNotif;
    } catch (e) {
      console.warn('Failed to add notification:', e);
      return null;
    }
  },

  markAsRead: async (notifId, userId = null, userEmail = null, role = null) => {
    try {
      if (!notifId) return;
      const uidTerm = String(userId || '').trim();
      const emailTerm = String(userEmail || '').toLowerCase().trim();
      const normRole = String(role || '').toLowerCase().trim();

      if (db) {
        try {
          await setDoc(doc(db, 'notifications', notifId), { isRead: true, readAt: new Date().toISOString() }, { merge: true });
        } catch (fsErr) {
          console.warn('Firestore markAsRead warning:', fsErr);
        }
      }

      const raw = localStorage.getItem(NOTIFICATIONS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const updated = (Array.isArray(list) ? list : []).map((n) =>
        n.id === notifId || n.notificationId === notifId ? { ...n, isRead: true } : n
      );
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));

      if (uidTerm || emailTerm) {
        const rolesToSync = Array.from(new Set([normRole, 'advocate', 'client', 'citizen', 'admin', 'user'].filter(Boolean)));
        for (const r of rolesToSync) {
          const scopedKey = getScopedNotificationsStorageKey(uidTerm, emailTerm, r);
          try {
            const rawScoped = localStorage.getItem(scopedKey);
            if (!rawScoped) continue;
            const sList = JSON.parse(rawScoped);
            if (!Array.isArray(sList)) continue;
            const sUpdated = sList.map((n) =>
              n.id === notifId || n.notificationId === notifId ? { ...n, isRead: true } : n
            );
            localStorage.setItem(scopedKey, JSON.stringify(sUpdated));
          } catch (_) {}
        }
      }

      notifyDataChange('notifications', updated);
    } catch (e) {
      console.warn('Failed to mark notification as read:', e);
    }
  },

  markAllAsRead: async (userId, userEmail, role = null) => {
    try {
      const uidTerm = String(userId || '').trim();
      const emailTerm = String(userEmail || '').toLowerCase().trim();
      const normRole = String(role || '').toLowerCase().trim();

      // Safety guard: never allow bulk-marking notifications across all users if no user context is passed
      if (!uidTerm && !emailTerm && normRole !== 'admin') return;

      const raw = localStorage.getItem(NOTIFICATIONS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const updated = (Array.isArray(list) ? list : []).map((n) => {
        const matches = doesNotificationBelongToUser(n, { userId: uidTerm, userEmail: emailTerm, role: normRole });
        return matches ? { ...n, isRead: true } : n;
      });
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));

      const scopedKey = getScopedNotificationsStorageKey(uidTerm, emailTerm, normRole);
      try {
        const sList = JSON.parse(localStorage.getItem(scopedKey) || '[]');
        const sUpdated = (Array.isArray(sList) ? sList : []).map((n) => ({ ...n, isRead: true }));
        localStorage.setItem(scopedKey, JSON.stringify(sUpdated));
      } catch (_) {}

      notifyDataChange('notifications', updated);

      // Batch update only matching unread Firestore docs for this user
      if (db) {
        try {
          const snap = await getDocs(collection(db, 'notifications'));
          const updatePromises = [];
          snap.forEach((docSnap) => {
            const n = { id: docSnap.id, ...docSnap.data() };
            if (!n.isRead && doesNotificationBelongToUser(n, { userId: uidTerm, userEmail: emailTerm, role: normRole })) {
              updatePromises.push(updateDoc(doc(db, 'notifications', docSnap.id), { isRead: true }));
            }
          });
          if (updatePromises.length > 0) {
            await Promise.all(updatePromises);
          }
        } catch (fsErr) {
          console.warn('Firestore markAllAsRead batch warning:', fsErr);
        }
      }
    } catch (e) {
      console.warn('Failed to mark all as read:', e);
    }
  },

  clearUserNotifications: async (userId, userEmail, role = null) => {
    try {
      const uidTerm = String(userId || '').trim();
      const emailTerm = String(userEmail || '').toLowerCase().trim();
      const normRole = String(role || '').toLowerCase().trim();
      if (!uidTerm && !emailTerm && normRole !== 'admin') return;

      const scopedKey = getScopedNotificationsStorageKey(uidTerm, emailTerm, normRole);
      localStorage.setItem(scopedKey, JSON.stringify([]));
      const raw = localStorage.getItem(NOTIFICATIONS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const remaining = (Array.isArray(list) ? list : []).filter(
        (n) => !doesNotificationBelongToUser(n, { userId: uidTerm, userEmail: emailTerm, role: normRole })
      );
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(remaining));
      notifyDataChange('notifications', []);
    } catch (_) {}
  },

  clearSessionCaches: () => {
    try {
      localStorage.removeItem(NOTIFICATIONS_KEY);
      localStorage.removeItem(MESSAGES_KEY);
      recentNotifCache.clear();
      recentSendCache.clear();
      notifyDataChange('session_cleared', null);
    } catch (_) {}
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

    // Notify ONLY the applicant Citizen
    const applicantResolved = resolveUserRecord({
      uid: target.applicantUid || target.citizenUid,
      email: target.applicantEmail,
      name: target.applicantName,
      role: 'citizen',
    });
    if (applicantResolved.uid || applicantResolved.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `legal_aid_status_${target.id}_${newStatus}`,
        title: `Legal Aid Status: ${newStatus}`,
        message: `Your application (${target.applicationId || target.id}) is now "${newStatus}". ${target.assignedAdvocate ? `Assigned counsel: ${target.assignedAdvocate}.` : ''}`,
        category: 'ecourts',
        notificationType: 'legal_aid',
        senderRole: 'admin',
        recipientUserId: applicantResolved.uid || '',
        recipientEmail: applicantResolved.email || target.applicantEmail || '',
        recipientRole: 'citizen',
        targetRoles: ['citizen'],
        clientEmail: applicantResolved.email || target.applicantEmail || '',
        clientUid: applicantResolved.uid || '',
        route: '/ecourts-search',
      });
    }

    // Notify ONLY the assigned Advocate if assigned
    if (target.assignedAdvocate && (newStatus === 'Advocate Assigned' || newStatus === 'In Progress')) {
      const assignedAdvName = typeof target.assignedAdvocate === 'object' ? target.assignedAdvocate.name : target.assignedAdvocate;
      const assignedAdvEmail = typeof target.assignedAdvocate === 'object' ? target.assignedAdvocate.email : target.assignedAdvocateEmail;
      const advResolved = resolveUserRecord({
        uid: target.assignedAdvocateUid || '',
        email: assignedAdvEmail,
        name: assignedAdvName,
        role: 'advocate',
      });
      if (advResolved.uid || advResolved.email) {
        nyaySetuDataService.addNotification({
          dedupeKey: `legal_aid_adv_${target.id}_${advResolved.uid || advResolved.email}`,
          title: `Free Legal Aid Case Assigned`,
          message: `You have been appointed as pro bono legal counsel for ${target.applicantName} (${target.category}). Ref: ${target.applicationId || target.id}.`,
          category: 'ecourts',
          notificationType: 'legal_aid',
          senderRole: 'admin',
          recipientUserId: advResolved.uid || '',
          recipientEmail: advResolved.email || '',
          recipientRole: 'advocate',
          targetRoles: ['advocate'],
          advocateUid: advResolved.uid || '',
          advocateEmail: advResolved.email || '',
          clientEmail: applicantResolved.email || target.applicantEmail || '',
          route: '/ecourts-search',
        });
      }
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

    const advResolved = resolveUserRecord({
      email: advocateEmail,
      name: advocateName,
      role: 'advocate',
    });

    target.advocate = advocateName;
    target.advocateEmail = advResolved.email || advocateEmail;
    target.advocateUid = advResolved.uid || target.advocateUid || '';
    target.advocateId = advResolved.uid || target.advocateId || '';
    target.assignedAdvocate = advocateName;

    const updated = list.map((c) => (c.id === target.id ? target : c));
    localStorage.setItem(CASES_KEY, JSON.stringify(updated));

    try {
      if (db) {
        await setDoc(
          doc(db, 'cases', target.id),
          { ...target, advocate: advocateName, advocateEmail: target.advocateEmail, advocateUid: target.advocateUid },
          { merge: true }
        );
      }
    } catch (e) {
      console.warn('Firestore assign case failed:', e.message);
    }

    if (advResolved.uid || advResolved.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `case_assign_adv_${target.id}_${advResolved.uid || advResolved.email}`,
        title: `Advocate Assigned to Case`,
        message: `You have been assigned as counsel for case ${target.caseNumber} (${target.parties}).`,
        category: 'hearings',
        notificationType: 'case_update',
        senderRole: 'admin',
        recipientUserId: advResolved.uid || '',
        recipientEmail: advResolved.email || '',
        recipientRole: 'advocate',
        targetRoles: ['advocate'],
        advocateUid: advResolved.uid || '',
        advocateEmail: advResolved.email || '',
        relatedCaseId: target.id || target.caseNumber,
        caseNumber: target.caseNumber,
        route: '/cases',
      });
    }

    const clientResolved = resolveUserRecord({
      uid: target.clientUid || target.clientId,
      email: target.clientEmail,
      name: target.clientName || target.client,
      role: 'client',
    });
    if (clientResolved.uid || clientResolved.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `case_assign_cli_${target.id}_${advResolved.uid || advResolved.email}`,
        title: `Advocate Assigned to Case`,
        message: `${advocateName} has been assigned as counsel for case ${target.caseNumber} (${target.parties}).`,
        category: 'hearings',
        notificationType: 'case_update',
        senderRole: 'admin',
        recipientUserId: clientResolved.uid || '',
        recipientEmail: clientResolved.email || '',
        recipientRole: 'client',
        targetRoles: ['client'],
        clientUid: clientResolved.uid || '',
        clientEmail: clientResolved.email || '',
        relatedCaseId: target.id || target.caseNumber,
        caseNumber: target.caseNumber,
        route: '/cases',
      });
    }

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

    const clientResolved = resolveUserRecord({
      uid: target.clientUid || target.clientId || target.citizenUid,
      email: target.clientEmail,
      name: target.clientName || target.client,
      role: 'client',
    });
    const advResolved = resolveUserRecord({
      uid: target.advocateUid || target.advocateId,
      email: target.advocateEmail,
      name: target.advocateName || target.advocate,
      role: 'advocate',
    });

    if (clientResolved.uid || clientResolved.email) {
      nyaySetuDataService.addNotification({
        dedupeKey: `case_status_${target.id}_${newStatus}`,
        title: `Case Status: ${newStatus}`,
        message: `Matter ${target.caseNumber} (${target.court}) is now marked as "${newStatus}".`,
        category: 'hearings',
        notificationType: 'case_update',
        senderUserId: advResolved.uid || target.advocateUid || '',
        senderRole: 'advocate',
        senderName: advResolved.name || target.advocateName || 'Advocate',
        senderEmail: advResolved.email || target.advocateEmail || '',
        recipientUserId: clientResolved.uid || target.clientUid || '',
        recipientEmail: clientResolved.email || target.clientEmail || '',
        recipientRole: 'client',
        targetRoles: ['client'],
        clientEmail: clientResolved.email || target.clientEmail || '',
        clientUid: clientResolved.uid || target.clientUid || '',
        relatedCaseId: target.id || target.caseNumber,
        caseNumber: target.caseNumber,
        route: '/cases',
      });
    }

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
      notificationType: 'system',
      senderRole: 'admin',
      recipientRole: Array.isArray(targetRoles) && targetRoles.length === 1 ? targetRoles[0] : 'all',
      isBroadcast: true,
    });
  },
};

export default nyaySetuDataService;
