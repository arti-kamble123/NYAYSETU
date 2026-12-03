import {
  collection,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../firebase.js';

// Storage Keys
const ADVOCATES_KEY = 'nyaysetu_admin_advocates';
const CLIENTS_KEY = 'nyaysetu_admin_clients';
const CITIZENS_KEY = 'nyaysetu_admin_citizens';

// Initial Seeds
export const SEED_ADVOCATES = [
  {
    id: 'adv_1',
    name: 'Adv. Rajeshwar Rao',
    email: 'rajeshwar.rao@nyaysetu.in',
    mobile: '+91 98200 12345',
    barEnrolment: 'MAH/4829/2012',
    state: 'Maharashtra',
    district: 'Mumbai',
    courts: 'Bombay High Court, NCLT Mumbai',
    practiceArea: 'Commercial Litigation & Criminal Defense',
    experience: '14 Years',
    isVerified: true,
    status: 'Active',
    joinedDate: '12 Jan 2024',
  },
  {
    id: 'adv_2',
    name: 'Adv. Vikramaditya Shinde',
    email: 'vikram.shinde@nyaysetu.in',
    mobile: '+91 98201 67890',
    barEnrolment: 'MAH/1029/2015',
    state: 'Maharashtra',
    district: 'Pune',
    courts: 'Pune District & Sessions Court, Bombay HC',
    practiceArea: 'Civil Procedure & Property Law',
    experience: '11 Years',
    isVerified: true,
    status: 'Active',
    joinedDate: '04 Mar 2024',
  },
  {
    id: 'adv_3',
    name: 'Adv. Ananya Iyer',
    email: 'ananya.iyer@nyaysetu.in',
    mobile: '+91 98202 34567',
    barEnrolment: 'BCI/MH/2016/992',
    state: 'Maharashtra',
    district: 'Mumbai',
    courts: 'Bombay High Court, City Civil Court',
    practiceArea: 'Constitutional Law & Cyber Crime',
    experience: '10 Years',
    isVerified: true,
    status: 'Active',
    joinedDate: '18 Jun 2024',
  },
  {
    id: 'adv_4',
    name: 'Adv. Meenakshi Sundaram',
    email: 'meenakshi.s@nyaysetu.in',
    mobile: '+91 98203 45678',
    barEnrolment: 'KAR/1982/2018',
    state: 'Karnataka',
    district: 'Bengaluru',
    courts: 'Karnataka High Court',
    practiceArea: 'IPR & Tech Law',
    experience: '8 Years',
    isVerified: false,
    status: 'Inactive',
    joinedDate: '02 Sep 2024',
  },
];

export const SEED_CLIENTS = [
  {
    id: 'cli_1',
    name: 'Sunil Patil',
    email: 'sunil.patil@vardhaman.in',
    mobile: '+91 98200 12345',
    district: 'Pune, Maharashtra',
    clientType: 'Corporate Litigant',
    activeCases: 'CS/1402/2023, RERA/EXEC/449/2022',
    assignedAdvocate: 'Adv. Rajeshwar Rao',
    status: 'Active',
    joinedDate: '14 Aug 2023',
  },
  {
    id: 'cli_2',
    name: 'Prashant K. Sawant',
    email: 'prashant.sawant@gmail.com',
    mobile: '+91 98204 56789',
    district: 'Mumbai, Maharashtra',
    clientType: 'Individual Litigant',
    activeCases: 'CRA/892/2024',
    assignedAdvocate: 'Adv. Rajeshwar Rao',
    status: 'Active',
    joinedDate: '22 Mar 2024',
  },
  {
    id: 'cli_3',
    name: 'Kaveri Renewable Energy LLP',
    email: 'legal@kaverirenewable.com',
    mobile: '+91 98205 67890',
    district: 'Mumbai, Maharashtra',
    clientType: 'LLP / Business',
    activeCases: 'CC/318/2023',
    assignedAdvocate: 'Adv. Rajeshwar Rao',
    status: 'Active',
    joinedDate: '05 Nov 2023',
  },
  {
    id: 'cli_4',
    name: 'Deepak V. Mehta',
    email: 'deepak.mehta@infraprojects.co.in',
    mobile: '+91 98206 78901',
    district: 'Thane, Maharashtra',
    clientType: 'Individual Litigant',
    activeCases: 'ARB/901/2021',
    assignedAdvocate: 'Adv. Vikramaditya Shinde',
    status: 'Inactive',
    joinedDate: '10 Jan 2024',
  },
];

export const SEED_CITIZENS = [
  {
    id: 'cit_1',
    name: 'Aarav Deshmukh',
    email: 'aarav.deshmukh@gmail.com',
    mobile: '+91 98207 89012',
    state: 'Maharashtra',
    district: 'Nashik',
    category: 'General Legal Guidance',
    queryType: 'BNSS e-FIR & Police Complaint Rights',
    status: 'Active',
    registeredDate: '12 Jan 2026',
  },
  {
    id: 'cit_2',
    name: 'Rukmini Devi Shinde',
    email: 'rukmini.shinde@ruralaid.org',
    mobile: '+91 98208 90123',
    state: 'Maharashtra',
    district: 'Satara',
    category: 'Senior Citizen Welfare (Pro Bono)',
    queryType: 'Maintenance & Welfare of Parents Act',
    status: 'Active',
    registeredDate: '04 Feb 2026',
  },
  {
    id: 'cit_3',
    name: 'Devendra Kulkarni',
    email: 'devendra.kulkarni@yahoo.com',
    mobile: '+91 98201 54321',
    state: 'Maharashtra',
    district: 'Mumbai',
    category: 'Consumer Rights & Deficiency',
    queryType: 'Consumer Protection E-Filing',
    status: 'Active',
    registeredDate: '18 Mar 2026',
  },
  {
    id: 'cit_4',
    name: 'Shabana Qureshi',
    email: 'shabana.q@aidjustice.in',
    mobile: '+91 98209 01234',
    state: 'Maharashtra',
    district: 'Aurangabad',
    category: 'Women & Child Rights (Legal Aid)',
    queryType: 'Domestic Violence Protection & Custody',
    status: 'Inactive',
    registeredDate: '02 May 2026',
  },
];

// Helper: Read from LocalStorage or seed
function getLocal(key, defaultData) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn(`LocalStorage read error for ${key}:`, e);
  }
  setLocal(key, defaultData);
  return defaultData;
}

function setLocal(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`LocalStorage write error for ${key}:`, e);
  }
}

// -------------------------------------------------------------
// 1. Advocate Management Operations
// -------------------------------------------------------------
export async function fetchAdvocates() {
  const localList = getLocal(ADVOCATES_KEY, SEED_ADVOCATES);
  try {
    const colRef = collection(db, 'advocates');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setLocal(ADVOCATES_KEY, remote);
      return remote;
    }
  } catch (e) {
    // Firestore offline / not configured, gracefully use local
    console.info('Firestore fetch fallback to local for advocates:', e?.message || e);
  }
  return localList;
}

export async function saveAdvocate(advocateData) {
  const list = await fetchAdvocates();

  // Avoid duplicates: check email or mobile or enrolment
  const existingIndex = list.findIndex(
    (item) =>
      item.id === advocateData.id ||
      (advocateData.email && item.email.toLowerCase() === advocateData.email.toLowerCase()) ||
      (advocateData.barEnrolment && item.barEnrolment.toLowerCase() === advocateData.barEnrolment.toLowerCase())
  );

  let updatedList;
  const isEdit = advocateData.id && list.some((i) => i.id === advocateData.id);

  if (isEdit || existingIndex !== -1) {
    updatedList = list.map((item, idx) =>
      idx === existingIndex || item.id === advocateData.id ? { ...item, ...advocateData } : item
    );
  } else {
    const newEntry = {
      ...advocateData,
      id: advocateData.id || `adv_${Date.now()}`,
      joinedDate: advocateData.joinedDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: advocateData.status || 'Active',
      isVerified: advocateData.isVerified ?? true,
    };
    updatedList = [newEntry, ...list];
    advocateData = newEntry;
  }

  setLocal(ADVOCATES_KEY, updatedList);

  // Sync to Firestore
  try {
    const docRef = doc(db, 'advocates', advocateData.id);
    await setDoc(docRef, advocateData, { merge: true });
  } catch (e) {
    console.info('Firestore save fallback to local:', e?.message || e);
  }

  return updatedList;
}

export async function toggleAdvocateStatus(id) {
  const list = await fetchAdvocates();
  const target = list.find((i) => i.id === id);
  if (!target) return list;

  const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
  const updatedList = list.map((item) =>
    item.id === id ? { ...item, status: nextStatus } : item
  );
  setLocal(ADVOCATES_KEY, updatedList);

  try {
    const docRef = doc(db, 'advocates', id);
    await setDoc(docRef, { ...target, status: nextStatus }, { merge: true });
  } catch (e) {
    console.info('Firestore toggle fallback to local:', e?.message || e);
  }

  return updatedList;
}

// -------------------------------------------------------------
// 2. Client Management Operations
// -------------------------------------------------------------
export async function fetchClients() {
  const localList = getLocal(CLIENTS_KEY, SEED_CLIENTS);
  try {
    const colRef = collection(db, 'clients');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setLocal(CLIENTS_KEY, remote);
      return remote;
    }
  } catch (e) {
    console.info('Firestore fetch fallback to local for clients:', e?.message || e);
  }
  return localList;
}

export async function saveClient(clientData) {
  const list = await fetchClients();
  const existingIndex = list.findIndex(
    (i) =>
      i.id === clientData.id ||
      (clientData.email && i.email?.toLowerCase() === clientData.email?.toLowerCase())
  );

  let updatedList;
  if (existingIndex !== -1) {
    updatedList = list.map((item, idx) =>
      idx === existingIndex || item.id === clientData.id ? { ...item, ...clientData } : item
    );
  } else {
    const newEntry = {
      ...clientData,
      id: clientData.id || `cli_${Date.now()}`,
      joinedDate: clientData.joinedDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: clientData.status || 'Active',
    };
    updatedList = [newEntry, ...list];
    clientData = newEntry;
  }

  setLocal(CLIENTS_KEY, updatedList);

  try {
    const docRef = doc(db, 'clients', clientData.id);
    await setDoc(docRef, clientData, { merge: true });
  } catch (e) {
    console.info('Firestore save fallback to local for clients:', e?.message || e);
  }

  return updatedList;
}

export async function toggleClientStatus(id) {
  const list = await fetchClients();
  const target = list.find((i) => i.id === id);
  if (!target) return list;

  const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
  const updatedList = list.map((item) =>
    item.id === id ? { ...item, status: nextStatus } : item
  );
  setLocal(CLIENTS_KEY, updatedList);

  try {
    const docRef = doc(db, 'clients', id);
    await setDoc(docRef, { ...target, status: nextStatus }, { merge: true });
  } catch (e) {
    console.info('Firestore toggle fallback to local for clients:', e?.message || e);
  }

  return updatedList;
}

// -------------------------------------------------------------
// 3. Citizen Management Operations
// -------------------------------------------------------------
export async function fetchCitizens() {
  const localList = getLocal(CITIZENS_KEY, SEED_CITIZENS);
  try {
    const colRef = collection(db, 'citizens');
    const snap = await getDocs(colRef);
    if (!snap.empty) {
      const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setLocal(CITIZENS_KEY, remote);
      return remote;
    }
  } catch (e) {
    console.info('Firestore fetch fallback to local for citizens:', e?.message || e);
  }
  return localList;
}

export async function saveCitizen(citizenData) {
  const list = await fetchCitizens();
  const existingIndex = list.findIndex(
    (i) =>
      i.id === citizenData.id ||
      (citizenData.email && i.email?.toLowerCase() === citizenData.email?.toLowerCase())
  );

  let updatedList;
  if (existingIndex !== -1) {
    updatedList = list.map((item, idx) =>
      idx === existingIndex || item.id === citizenData.id ? { ...item, ...citizenData } : item
    );
  } else {
    const newEntry = {
      ...citizenData,
      id: citizenData.id || `cit_${Date.now()}`,
      registeredDate: citizenData.registeredDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: citizenData.status || 'Active',
    };
    updatedList = [newEntry, ...list];
    citizenData = newEntry;
  }

  setLocal(CITIZENS_KEY, updatedList);

  try {
    const docRef = doc(db, 'citizens', citizenData.id);
    await setDoc(docRef, citizenData, { merge: true });
  } catch (e) {
    console.info('Firestore save fallback to local for citizens:', e?.message || e);
  }

  return updatedList;
}

export async function toggleCitizenStatus(id) {
  const list = await fetchCitizens();
  const target = list.find((i) => i.id === id);
  if (!target) return list;

  const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
  const updatedList = list.map((item) =>
    item.id === id ? { ...item, status: nextStatus } : item
  );
  setLocal(CITIZENS_KEY, updatedList);

  try {
    const docRef = doc(db, 'citizens', id);
    await setDoc(docRef, { ...target, status: nextStatus }, { merge: true });
  } catch (e) {
    console.info('Firestore toggle fallback to local for citizens:', e?.message || e);
  }

  return updatedList;
}
