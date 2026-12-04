import React, { useState, useEffect, useRef } from 'react';
import '../../styles/CitizenDashboard.css';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../localization/LanguageContext';
import nyaySetuDataService, { DATA_CHANGE_EVENT, deduplicateMessages, buildCanonicalConversationId } from '../../services/nyaySetuDataService';
import ProfileRedesignedView from '../profile/ProfileRedesignedView';
import {
  sanitizeMobileInput,
  isValidMobileNumber,
  blockNonNumericKeys,
} from '../../utils/validation';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Lock,
  Users,
  BookOpen,
  Bot,
  HelpCircle,
  Phone,
  Mail,
  FileText,
  ExternalLink,
  Search,
  CheckCircle2,
  AlertTriangle,
  User,
  Bookmark,
  Send,
  Calendar,
  Gavel,
  Scale,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Globe,
  Clock,
  ArrowRight,
  Info,
  Briefcase,
  Plus,
  PlusCircle,
  Award,
  Upload,
  X,
  Menu,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react';

const CITIZEN_FAQS = [
  {
    id: 'faq-1',
    category: 'Criminal & Police',
    q: 'How to file an e-FIR and Zero FIR under BNSS 2023?',
    a: 'Under Section 173(1) BNSS, you can submit an electronic complaint (e-FIR) through the state police portal; it must be signed within 3 days. A Zero FIR can be lodged at any police station in India regardless of territorial jurisdiction, and must be forwarded immediately to the jurisdictional station.',
    statute: 'BNSS 2023 Sec 173(1) & Supreme Court in Lalita Kumari (2014)',
  },
  {
    id: 'faq-2',
    category: 'Banking & Cheque',
    q: 'What should I do if a cheque given to me bounces?',
    a: 'Within 30 days of receiving the bank dishonour memo, send a formal Section 138 Statutory Demand Notice through an advocate giving 15 days to pay. If unpaid, file a criminal complaint before the Magistrate within 30 days after the 15-day cure period.',
    statute: 'Negotiable Instruments Act 1881 Sec 138 & 142',
  },
  {
    id: 'faq-3',
    category: 'Arrest & Bail',
    q: 'Can police arrest anyone without a warrant?',
    a: 'For cognizable offences punishable over 7 years, police can arrest without warrant. However, for offences with punishment up to 7 years, Section 35(3) BNSS mandates issuing a Notice of Appearance instead of mechanical arrest, unless specific written reasons exist.',
    statute: 'BNSS 2023 Sec 35, 36, 41 (Arnesh Kumar v. State of Bihar)',
  },
  {
    id: 'faq-4',
    category: 'Legal Aid & NALSA',
    q: 'Who is entitled to free legal aid in India?',
    a: 'Under Section 12 of Legal Services Authorities Act: Women, children, SC/ST citizens, custody under-trials, industrial workmen, and persons earning below ₹3 Lakhs/year in Maharashtra are entitled to 100% free government legal counsel.',
    statute: 'Legal Services Authorities Act, 1987 Sec 12 & Constitution Art 39A',
  },
  {
    id: 'faq-5',
    category: 'Cybercrime & Fraud',
    q: 'What is the golden hour for reporting online financial fraud?',
    a: 'If money was stolen via UPI or Netbanking, dial 1930 within the first 2 hours. The National Cyber Crime Portal alerts the recipient bank nodal officer to immediately freeze the account before cash withdrawal.',
    statute: 'Cyber Crime Reporting Portal & IT Act 2000',
  },
  {
    id: 'faq-6',
    category: 'Women & Family',
    q: 'What remedies are available for domestic violence?',
    a: 'Under the Protection of Women from Domestic Violence Act 2005, an aggrieved woman can seek immediate Protection Orders, Right to Reside in the Shared Household, Monetary Relief, and free Protection Officer assistance through the Magistrate court.',
    statute: 'DV Act 2005 Sections 12, 17, 18, 19 & 20',
  },
  {
    id: 'faq-7',
    category: 'Consumer Rights',
    q: 'How to file a consumer complaint against a fraudulent seller or service?',
    a: 'Under Consumer Protection Act 2019, citizens can file complaints online via the e-Daakhil portal (edaakhil.nic.in) or call 1915 without needing a lawyer for defective products, deficient services, or unfair trade practices.',
    statute: 'Consumer Protection Act 2019 & e-Daakhil Rules',
  },
  {
    id: 'faq-8',
    category: 'Senior Citizens',
    q: 'How can senior citizens claim maintenance from children or reclaim property?',
    a: 'Under the Maintenance and Welfare of Parents and Senior Citizens Act 2007, parents can apply to the Maintenance Tribunal for monthly support, and gift deeds transferring property to neglectful children can be declared void under Section 23.',
    statute: 'Maintenance of Parents and Senior Citizens Act 2007 Sec 5 & 23',
  },
];

export default function CitizenDashboardView({
  selectedMenu = 'citizen-dashboard',
  onNavigate,
  showToast = () => {},
  currentUser = null,
  onOpenMobileMenu = null,
}) {
  const { user, updateUserProfile } = useAuth();
  const { t, currentLocale } = useLanguage();

  const activeUser = currentUser || user;
  const isDefaultDemoCitizen = !activeUser?.email || activeUser.email === 'aarav.deshmukh@gmail.com';
  const citizenEmail = activeUser?.email || 'aarav.deshmukh@gmail.com';
  const citizenName = activeUser?.name || 'Aarav Deshmukh';

  // Advocate Search & Consultation States
  const [advocateSearchQuery, setAdvocateSearchQuery] = useState('');
  const [advocateSpecialization, setAdvocateSpecialization] = useState('All');
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState(null);
  const [advocatesList, setAdvocatesList] = useState(() => nyaySetuDataService.getAdvocates());
  const [selectedAdvocateForBooking, setSelectedAdvocateForBooking] = useState(() => {
    const list = nyaySetuDataService.getAdvocates();
    return list?.[0]?.name || '';
  });
  const [advocateDropdownOpen, setAdvocateDropdownOpen] = useState(false);
  const [advocateFilterQuery, setAdvocateFilterQuery] = useState('');
  const advocateSelectRef = useRef(null);
  const [showAdvocateProfileModal, setShowAdvocateProfileModal] = useState(null);

  // Direct Citizen -> Advocate Messaging Modal State (real-time Firestore sync)
  const [chatAdvocatePartner, setChatAdvocatePartner] = useState(null);
  const [citizenChatMessages, setCitizenChatMessages] = useState([]);
  const [citizenChatInput, setCitizenChatInput] = useState('');
  const [isSendingCitizenMsg, setIsSendingCitizenMsg] = useState(false);
  const citizenChatScrollRef = useRef(null);

  const citizenUid = activeUser?.uid || activeUser?.id || (isDefaultDemoCitizen ? 'usr_cit_1' : '');

  const openCitizenAdvocateChat = (partnerInput) => {
    if (!partnerInput) return;
    const rawEmail = (partnerInput.advocateEmail || partnerInput.email || '').toLowerCase().trim();
    const rawUid = partnerInput.advocateUid || partnerInput.uid || partnerInput.advocateId || partnerInput.id || '';
    const rawName = partnerInput.advocateName || partnerInput.name || 'Advocate';
    const advocates = nyaySetuDataService.getAdvocates() || [];
    const matchedAdv = advocates.find(
      (a) =>
        (rawEmail && (a.email || '').toLowerCase().trim() === rawEmail) ||
        (rawUid && (a.uid === rawUid || a.id === rawUid)) ||
        (rawName && (a.name || '').toLowerCase().trim() === rawName.toLowerCase().trim())
    );
    const advEmail = (matchedAdv?.email || rawEmail).toLowerCase().trim();
    const advUid = matchedAdv?.uid || matchedAdv?.id || rawUid || advEmail;
    const advName = matchedAdv?.name || rawName;
    const caseNum = partnerInput.caseNumber || 'Consultation';
    const convId =
      partnerInput.conversationId ||
      buildCanonicalConversationId(advEmail || advUid, (citizenEmail || citizenUid || 'citizen').toLowerCase().trim());

    setChatAdvocatePartner({
      advocateName: advName,
      advocateEmail: advEmail,
      advocateUid: advUid,
      caseNumber: caseNum,
      conversationId: convId,
    });
    const existing = nyaySetuDataService.getMessages(citizenEmail, citizenUid, convId, 'citizen', caseNum, advEmail, advUid);
    setCitizenChatMessages(deduplicateMessages(existing));
    nyaySetuDataService.markMessagesAsRead(convId, citizenEmail, citizenUid);
  };

  useEffect(() => {
    // Clear modal state when citizen account changes
    setChatAdvocatePartner(null);
    setCitizenChatMessages([]);
    setCitizenChatInput('');
  }, [citizenEmail, citizenUid]);

  useEffect(() => {
    const handleOpenFromBell = (e) => {
      if (e?.detail) {
        openCitizenAdvocateChat(e.detail);
      }
    };
    window.addEventListener('nyaysetu_open_citizen_chat', handleOpenFromBell);
    return () => window.removeEventListener('nyaysetu_open_citizen_chat', handleOpenFromBell);
  }, [citizenEmail, citizenUid]);

  useEffect(() => {
    if (!chatAdvocatePartner) return;
    const convId = chatAdvocatePartner.conversationId;
    const advEmail = chatAdvocatePartner.advocateEmail;
    const advUid = chatAdvocatePartner.advocateUid;
    const unsubscribe = nyaySetuDataService.subscribeToMessages(
      {
        role: 'citizen',
        conversationId: convId,
        userEmail: citizenEmail,
        userUid: citizenUid,
        peerEmail: advEmail,
        peerUid: advUid,
        caseNumber: chatAdvocatePartner.caseNumber,
      },
      (updated) => {
        const deduped = deduplicateMessages(updated);
        setCitizenChatMessages(deduped);
        const hasUnread = deduped.some((m) => {
          const mSender = (m.senderEmail || '').toLowerCase().trim();
          const isOther =
            m.senderRole === 'advocate' ||
            (citizenEmail && mSender && mSender !== citizenEmail.toLowerCase().trim());
          return isOther && !m.isRead && m.status !== 'read';
        });
        if (hasUnread) {
          nyaySetuDataService.markMessagesAsRead(convId, citizenEmail, citizenUid);
        }
      }
    );
    nyaySetuDataService.markMessagesAsRead(convId, citizenEmail, citizenUid);
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [chatAdvocatePartner?.conversationId, chatAdvocatePartner?.advocateEmail, chatAdvocatePartner?.advocateUid, citizenEmail, citizenUid]);

  useEffect(() => {
    if (chatAdvocatePartner && citizenChatScrollRef.current) {
      citizenChatScrollRef.current.scrollTop = citizenChatScrollRef.current.scrollHeight;
    }
  }, [citizenChatMessages, chatAdvocatePartner]);

  const handleSendCitizenAdvocateMessage = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const text = citizenChatInput.trim();
    if (!text || !chatAdvocatePartner || isSendingCitizenMsg) return;
    setIsSendingCitizenMsg(true);
    setCitizenChatInput('');
    try {
      const sent = await nyaySetuDataService.sendMessage({
        senderRole: 'citizen',
        senderName: citizenName,
        senderEmail: citizenEmail,
        senderUid: citizenUid,
        receiverRole: 'advocate',
        receiverName: chatAdvocatePartner.advocateName,
        receiverEmail: chatAdvocatePartner.advocateEmail,
        receiverUid: chatAdvocatePartner.advocateUid,
        advocateName: chatAdvocatePartner.advocateName,
        advocateEmail: chatAdvocatePartner.advocateEmail,
        advocateUid: chatAdvocatePartner.advocateUid,
        clientName: citizenName,
        clientEmail: citizenEmail,
        clientUid: citizenUid,
        caseNumber: chatAdvocatePartner.caseNumber || 'Consultation',
        conversationId: chatAdvocatePartner.conversationId,
        text,
      });
      setCitizenChatMessages((prev) => deduplicateMessages([...prev, sent]));
      showToast(`💬 Message sent to ${chatAdvocatePartner.advocateName}`);
    } catch (err) {
      setCitizenChatInput(text);
      showToast(`❌ Failed to send message: ${err?.message || 'Retry'}`);
    } finally {
      setIsSendingCitizenMsg(false);
    }
  };

  // Dynamic Consultation Booking States
  const [bookingDate, setBookingDate] = useState('2026-11-28');
  const [bookingMode, setBookingMode] = useState('Audio Call');
  const [availableSlots, setAvailableSlots] = useState(() => {
    const list = nyaySetuDataService.getAdvocates();
    const firstAdv = list?.[0]?.name || '';
    return firstAdv ? nyaySetuDataService.getAdvocateAvailableSlots(firstAdv, '2026-11-28') : [];
  });
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(() => {
    const list = nyaySetuDataService.getAdvocates();
    const firstAdv = list?.[0]?.name || '';
    const slots = firstAdv ? nyaySetuDataService.getAdvocateAvailableSlots(firstAdv, '2026-11-28') : [];
    return slots?.[0]?.time || '';
  });
  const [attachedDoc, setAttachedDoc] = useState(null);

  // Real-time state
  const [legalAidRequests, setLegalAidRequests] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [savedArticles, setSavedArticles] = useState([]);
  const [faqSearch, setFaqSearch] = useState('');
  const [activeFaq, setActiveFaq] = useState(null);
  const [faqCategoryFilter, setFaqCategoryFilter] = useState('All');
  const [aiViewMode, setAiViewMode] = useState('chat'); // 'chat' | 'faqs'
  const [libraryFilter, setLibraryFilter] = useState('All');
  const [librarySearch, setLibrarySearch] = useState('');
  const [selectedRightModal, setSelectedRightModal] = useState(null);

  // AI Assistant State
  const [aiInput, setAiInput] = useState('');
  const [aiChat, setAiChat] = useState([
    {
      sender: 'ai',
      text: 'Namaste! I am NyaySetu AI, your verified Indian legal information assistant. I retrieve verified statutory answers directly from the authoritative repository of the Constitution of India, Central Acts (BNS 2023, BNSS 2023, BSA 2023), State Acts, and landmark e-SCR rulings.',
      time: '05:03 PM',
      source: 'Constitution & Central Statutes\nOfficial Statutory Knowledge Base (India Code Database & Legislative Department)',
    },
  ]);

  // Legal Aid Form State (Preserves inputs during language toggling)
  const [showAidFormModal, setShowAidFormModal] = useState(false);
  const [legalAidForm, setLegalAidForm] = useState({
    applicantName: citizenName || '',
    applicantMobile: sanitizeMobileInput(user?.mobile) || '9820789012',
    district: 'Nashik, Maharashtra',
    category: 'Victim Legal Assistance',
    annualIncome: 'Below ₹1.5 Lakhs',
    caseSummary: 'Seeking legal aid counsel for advice regarding online financial scam recovery and representation.',
  });

  // Keep defaults updated if profile loads asynchronously
  useEffect(() => {
    if (citizenName && !legalAidForm.applicantName) {
      setLegalAidForm((prev) => ({ ...prev, applicantName: citizenName }));
    }
    if (user?.mobile && !legalAidForm.applicantMobile) {
      setLegalAidForm((prev) => ({ ...prev, applicantMobile: sanitizeMobileInput(user.mobile) }));
    }
  }, [citizenName, user?.mobile]);

  const handleLegalAidInputChange = (field, val) => {
    setLegalAidForm((prev) => ({ ...prev, [field]: val }));
  };

  // Sync data
  const reloadData = () => {
    const citizenUid = activeUser?.uid || activeUser?.id || null;
    setLegalAidRequests(nyaySetuDataService.getLegalAidRequests(citizenEmail));
    setSavedArticles(nyaySetuDataService.getSavedArticles());
    setConsultations(nyaySetuDataService.getConsultations('citizen', citizenEmail, citizenUid));
    const advs = nyaySetuDataService.getAdvocates();
    if (advs && advs.length > 0) {
      setAdvocatesList(advs);
    }
  };

  useEffect(() => {
    reloadData();
    const handleSync = () => reloadData();
    window.addEventListener(DATA_CHANGE_EVENT, handleSync);
    const unsubConsultations = nyaySetuDataService.subscribeToConsultations(
      () => reloadData(),
      { role: 'citizen', userUid: activeUser?.uid || activeUser?.id || '', userEmail: citizenEmail }
    );

    // Fetch real registered advocate profiles from Firebase Firestore
    if (nyaySetuDataService.fetchAdvocatesFromFirebase) {
      nyaySetuDataService.fetchAdvocatesFromFirebase().then((remote) => {
        if (remote && remote.length > 0) {
          setAdvocatesList(remote);
          setSelectedAdvocateForBooking((prev) => {
            if (prev && remote.some((a) => a.name === prev)) return prev;
            return remote[0]?.name || '';
          });
        }
        reloadData();
      });
    }

    return () => {
      window.removeEventListener(DATA_CHANGE_EVENT, handleSync);
      if (unsubConsultations) unsubConsultations();
    };
  }, [citizenEmail, activeUser?.id, activeUser?.uid]);

  // Handle click outside searchable advocate dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (advocateSelectRef.current && !advocateSelectRef.current.contains(e.target)) {
        setAdvocateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedAdvObj = (advocatesList && advocatesList.length > 0)
    ? (advocatesList.find(
        (a) =>
          a.name?.toLowerCase().trim() === selectedAdvocateForBooking?.toLowerCase().trim() ||
          a.id === selectedAdvocateForBooking ||
          a.uid === selectedAdvocateForBooking
      ) || advocatesList[0])
    : null;

  const filteredAdvocates = (advocatesList || []).filter((adv) => {
    if (!advocateFilterQuery) return true;
    const q = advocateFilterQuery.toLowerCase().trim();
    return (
      (adv.name || '').toLowerCase().includes(q) ||
      (adv.barEnrolment || '').toLowerCase().includes(q) ||
      (adv.practiceArea || '').toLowerCase().includes(q) ||
      (adv.courts || '').toLowerCase().includes(q) ||
      (adv.email || '').toLowerCase().includes(q)
    );
  });

  // Dynamically fetch available time slots for the selected Advocate & Date
  useEffect(() => {
    if (!selectedAdvocateForBooking) return;
    const slots = nyaySetuDataService.getAdvocateAvailableSlots(selectedAdvocateForBooking, bookingDate);
    setAvailableSlots(slots);
    if (slots && slots.length > 0) {
      if (!slots.some((s) => s.time === selectedTimeSlot)) {
        setSelectedTimeSlot(slots[0].time);
      }
    } else {
      setSelectedTimeSlot('');
    }
  }, [selectedAdvocateForBooking, bookingDate]);

  // Handle optional document attachment
  const handleFileAttachment = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast('⚠️ Document size exceeds 10MB limit. Please attach a smaller file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachedDoc({
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: event.target.result,
      });
      showToast(`📎 Attached "${file.name}" for advocate review.`);
    };
    reader.readAsDataURL(file);
  };

  // AI Submit
  const handleAiSend = (queryText) => {
    const q = queryText || aiInput;
    if (!q.trim()) return;

    const userMsg = {
      sender: 'user',
      text: q,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    let reply = '';
    let source = '';

    const lower = q.toLowerCase();
    if (lower.includes('arrest') || lower.includes('police')) {
      reply =
        'Under Section 35 and 36 of Bharatiya Nagarik Suraksha Sanhita (BNSS 2023):\n' +
        '1. Notice of Appearance: For offences punishable up to 7 years, police must issue prior notice under Sec 35(3) instead of mechanical arrest (Arnesh Kumar v. State of Bihar guidelines codified).\n' +
        '2. Memo of Arrest: Mandatory preparation of arrest memo countersigned by a family member or respectable local witness.\n' +
        '3. Right to Legal Counsel: You have an indefeasible statutory right to consult an advocate of your choice during interrogation (Sec 41 BNSS).\n' +
        '4. Mandatory Production: Accused must be produced before the nearest Judicial Magistrate within 24 hours of arrest.';
      source = 'Bharatiya Nagarik Suraksha Sanhita (BNSS 2023), Sections 35, 36, 41 & Constitution of India Article 22';
    } else if (lower.includes('fir') || lower.includes('zero fir') || lower.includes('e-fir')) {
      reply =
        'Under Section 173 of BNSS 2023, modern criminal procedure recognizes electronic reporting:\n' +
        '1. e-FIR: Information relating to cognizable offences may be given electronically to the police station. It must be signed/authenticated within 3 days to be officially numbered.\n' +
        '2. Zero FIR: A police officer is legally bound to register an FIR irrespective of whether the offence occurred within their territorial jurisdiction, and forward it immediately to the jurisdictional station (re-affirming Lalita Kumari v. Govt of UP).';
      source = 'BNSS 2023, Section 173(1) & Supreme Court in Lalita Kumari (2014) 2 SCC 1';
    } else if (lower.includes('cheque') || lower.includes('138')) {
      reply =
        'Under Section 138 of the Negotiable Instruments Act, 1881:\n' +
        '1. Presentation: Cheque must be presented within validity (3 months).\n' +
        '2. Statutory Demand Notice: Must be dispatched to drawer within 30 days of receiving the bank memo.\n' +
        '3. 15-Day Cure Period: The drawer has 15 days from receipt of notice to make payment.\n' +
        '4. Complaint Filing: If unpaid, criminal complaint must be filed before the Magistrate within 30 days after the cure period expires.';
      source = 'Negotiable Instruments Act 1881, Section 138 & 142';
    } else {
      reply =
        `Regarding "${q}": Under official Indian statutes and jurisprudence, citizens are guaranteed legal remedies. You may seek free state legal representation through NALSA / DLSA (Helpline 15100) or book a direct consultation with a verified advocate on NyaySetu.`;
      source = 'Legal Services Authorities Act, 1987 & Constitution of India Art 39A';
    }

    const aiResponse = {
      sender: 'ai',
      text: reply,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      source,
    };

    setAiChat((prev) => [...prev, userMsg, aiResponse]);
    setAiInput('');
  };

  // Submit Consultation Booking (Citizen to Advocate with double-booking prevention)
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const advocateName = form.advocate?.value || selectedAdvocateForBooking;
    const mode = form.mode?.value || bookingMode || 'Audio Call';
    const date = form.date?.value || bookingDate;
    const time = form.time?.value || selectedTimeSlot;
    const purpose = form.purpose?.value || 'Initial legal consultation regarding dispute and drafting legal notice.';

    if (!time) {
      showToast('⚠️ Please select an available 12-hour time slot for this advocate.');
      return;
    }

    const cleanName = (n) => (n || '').replace(/^(adv\.|advocate)\s*/i, '').trim().toLowerCase();
    const targetNorm = cleanName(advocateName);
    const advocates = nyaySetuDataService.getAdvocates();
    const advObj = advocates.find(
      (a) =>
        a.name?.toLowerCase().trim() === advocateName?.toLowerCase().trim() ||
        cleanName(a.name) === targetNorm ||
        (a.id && a.id === advocateName)
    );
    const finalAdvName = advObj?.name || advocateName;
    const advocateEmail = advObj?.email || '';
    const advocateId = advObj?.id || advObj?.uid || '';
    const advocateUid = advObj?.uid || advObj?.id || '';

    const duration = mode === 'Audio Call' ? '30 Mins' : mode === 'In-Person Meeting' ? '60 Mins' : '45 Mins';
    const fee = mode === 'Audio Call' ? '₹1,500' : mode === 'In-Person Meeting' ? '₹3,500' : '₹2,500';
    const citizenUid = activeUser?.uid || activeUser?.id || null;

    try {
      const newBooking = await nyaySetuDataService.bookConsultation({
        advocateName: finalAdvName,
        advocateEmail,
        advocateId,
        advocateUid,
        clientName: citizenName,
        clientEmail: citizenEmail,
        clientMobile: activeUser?.mobile || '+91 98207 89012',
        clientId: citizenUid,
        citizenUid: citizenUid,
        requesterRole: 'citizen',
        dateTime: `${date} • ${time}`,
        dateRaw: date,
        timeRaw: time,
        timeSlot: time,
        mode,
        duration,
        fee,
        status: 'Pending',
        purpose,
        documentAttachment: attachedDoc,
      });

      setShowBookModal(false);
      setAttachedDoc(null);
      setBookingSuccessData({
        id: newBooking.id,
        advocateName: finalAdvName,
        mode,
        date,
        time,
        fee,
        purpose,
        clientName: citizenName,
        status: t('statusSuccessfullyBooked', 'Successfully Booked & Submitted'),
        createdAt: new Date().toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
      });
      reloadData();
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  };

  // Submit Legal Aid
  const handleLegalAidSubmit = async (e) => {
    e.preventDefault();
    const applicantName = legalAidForm.applicantName?.trim() || citizenName;
    const rawMobile = legalAidForm.applicantMobile || '';
    const applicantMobile = sanitizeMobileInput(rawMobile);
    if (!isValidMobileNumber(applicantMobile)) {
      showToast(t('legalAidInvalidMobile', '⚠️ Please enter a valid 10-digit mobile number (e.g. 9820789012)'));
      return;
    }
    const category = legalAidForm.category;
    const annualIncome = legalAidForm.annualIncome;
    const district = legalAidForm.district;
    const caseSummary = legalAidForm.caseSummary;

    const newReq = await nyaySetuDataService.submitLegalAidRequest({
      applicantName,
      applicantEmail: citizenEmail,
      applicantMobile,
      category,
      annualIncome,
      district,
      caseSummary,
    });

    setShowAidFormModal(false);
    showToast(t('legalAidSubmittedSuccess', { ref: newReq.id }, `✅ Legal aid request submitted successfully. Ref: ${newReq.id}`));
    reloadData();
    setLegalAidRequests((prev) => [newReq, ...prev]);
    if (onNavigate) {
      onNavigate('citizen-legal-aid');
    }
  };

  // Toggle bookmark
  const handleToggleSave = (article) => {
    const saved = nyaySetuDataService.toggleSaveArticle(article);
    setSavedArticles(nyaySetuDataService.getSavedArticles());
    showToast(saved ? `⭐ Saved "${article.title}" to your profile.` : `Removed from saved articles.`);
  };

  // ==========================================
  // 1. DASHBOARD OVERVIEW
  // ==========================================
  const renderDashboard = () => (
    <div>
      {/* Banner */}
      <div className="citizen-header-banner">
        <div className="citizen-header-info">
          <h1>
            Namaste, <span className="gold-accent">{citizenName}</span>
          </h1>
          <p>Citizen Legal Empowerment Portal • Simplified Indian Laws, Statutory Rights, and Free Legal Aid.</p>
        </div>
        <div className="citizen-header-emblem">
          <Scale size={15} color="#D4AF37" />
          <span>Article 39A • Verified Citizen Portal</span>
        </div>
      </div>

      {/* New Case & Advocate Consultation Card */}
      <div className="citizen-action-card">
        <div className="citizen-action-card-info">
          <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(10, 25, 47, 0.06)', color: '#0A192F', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Briefcase size={24} color="#D4AF37" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#0A192F', lineHeight: 1.35 }}>
              {currentLocale === 'mr' ? 'नवीन दावा दाखल करायचा आहे? प्रमाणित वकिलांचा सल्ला घ्या' : currentLocale === 'hi' ? 'नया मामला दायर करना चाहते हैं? सत्यापित अधिवक्ता से परामर्श लें' : 'Want to File a New Case? Consult a Verified Advocate'}
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: 1.5 }}>
              Have a property dispute, cheque bounce, or civil conflict? Connect with Bar Council verified advocates for an initial 1-on-1 legal consultation.
            </p>
          </div>
        </div>
        <div className="citizen-action-card-actions">
          <button
            type="button"
            className="citizen-btn-primary"
            onClick={() => onNavigate && onNavigate('citizen-find-advocate')}
          >
            <Scale size={15} /> Find Advocate
          </button>
          <button
            type="button"
            className="citizen-btn-outline"
            onClick={() => {
              setSelectedAdvocateForBooking('Adv. Rajeshwar Rao');
              setShowBookModal(true);
            }}
          >
            <Calendar size={15} /> Book Consultation
          </button>
        </div>
      </div>

      {/* Free Legal Aid Help Highlight Card */}
      <div className="citizen-action-card citizen-action-card--gold">
        <div
          className="citizen-action-card-info"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate && onNavigate('citizen-legal-aid')}
          title="Click to view Legal Aid Applications & Details"
        >
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '12px',
              background: '#0A192F',
              color: '#D4AF37',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 8px rgba(10, 25, 47, 0.2)',
              cursor: 'pointer',
              transition: 'transform 0.15s ease',
            }}
          >
            <Scale size={24} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#0A192F', lineHeight: 1.35 }}>
              Free Legal Services under NALSA (Art 39A of Constitution)
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: 1.5 }}>
              Women, children, SC/ST citizens, custody under-trials, and individuals earning under ₹3 Lakhs/year are entitled to 100% free government legal counsel.
            </p>
          </div>
        </div>
        <div className="citizen-action-card-actions">
          <button
            type="button"
            className="citizen-btn-outline"
            style={{ borderColor: '#0A192F' }}
            onClick={() => onNavigate && onNavigate('citizen-legal-aid')}
          >
            <Scale size={15} /> View Requests ({legalAidRequests.length})
          </button>
          <a
            href="tel:15100"
            className="citizen-btn-outline"
            style={{ borderColor: '#0A192F' }}
          >
            <Phone size={15} /> 15100
          </a>
          <button
            type="button"
            className="citizen-btn-primary"
            onClick={() => setShowAidFormModal(true)}
          >
            Apply Online
          </button>
        </div>
      </div>

      {/* Popular Legal Topics Grid */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0A192F', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.01em' }}>
          <BookOpen size={20} color="#D4AF37" /> Popular Legal Awareness Topics
        </h3>

        <div className="citizen-topics-grid">
          <div className="rights-card citizen-topic-card">
            <div className="rights-card-icon-box">
              <Shield size={20} color="#D4AF37" />
            </div>
            <h3 className="rights-card-title">Rights upon Police Arrest (BNSS 2023)</h3>
            <p className="rights-card-desc">Know your mandatory safeguards: Sec 35 notice of appearance, memo of arrest, right to counsel during interrogation, and 24-hr magistrate production.</p>
            <div className="citizen-topic-footer">
              <span className="rights-statute-tag">BNSS Sec 35, 36, 41</span>
              <button
                type="button"
                className="citizen-read-guide-btn"
                onClick={() => onNavigate && onNavigate('citizen-rights')}
              >
                Read Guide <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="rights-card citizen-topic-card">
            <div className="rights-card-icon-box">
              <FileText size={20} color="#D4AF37" />
            </div>
            <h3 className="rights-card-title">How to File e-FIR & Zero FIR</h3>
            <p className="rights-card-desc">Police officers are bound to register Zero FIR regardless of territorial jurisdiction, and citizens can file e-FIR electronically under Section 173 BNSS.</p>
            <div className="citizen-topic-footer">
              <span className="rights-statute-tag">BNSS Sec 173</span>
              <button
                type="button"
                className="citizen-read-guide-btn"
                onClick={() => onNavigate && onNavigate('citizen-rights')}
              >
                Read Guide <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="rights-card citizen-topic-card">
            <div className="rights-card-icon-box">
              <Gavel size={20} color="#D4AF37" />
            </div>
            <h3 className="rights-card-title">Consumer Protection & Refund Rights</h3>
            <p className="rights-card-desc">Right to claim compensation for defective products, deficiency in services, misleading ads, and unfair trade practices through e-Daakhil consumer commission.</p>
            <div className="citizen-topic-footer">
              <span className="rights-statute-tag">Consumer Protection Act 2019</span>
              <button
                type="button"
                className="citizen-read-guide-btn"
                onClick={() => onNavigate && onNavigate('citizen-rights')}
              >
                Read Guide <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booked Consultations Preview Card */}
      {consultations.length > 0 && (
        <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '20px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(10, 25, 47, 0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h3
                style={{ margin: 0, fontSize: '1.15rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                onClick={() => onNavigate && onNavigate('citizen-appointments')}
                title="Click to view all consultations"
              >
                <Calendar size={20} color="#D4AF37" /> {currentLocale === 'mr' ? 'तुमच्या बुक केलेल्या सल्लामसलती' : currentLocale === 'hi' ? 'आपके बुक किए गए परामर्श' : 'Your Booked Consultations'} ({consultations.length})
              </h3>
              <p style={{ margin: '3px 0 0 0', fontSize: '0.85rem', color: '#64748B' }}>
                Active legal consultation bookings and meeting slots with verified advocates.
              </p>
            </div>
            <button
              type="button"
              className="citizen-btn-secondary"
              style={{ color: '#0A192F', border: '1px solid #CBD5E1', padding: '6px 12px', fontSize: '0.85rem' }}
              onClick={() => onNavigate && onNavigate('citizen-appointments')}
            >
              View All Consultations →
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: '14px' }}>
            {consultations.slice(0, 3).map((apt) => (
              <div
                key={apt.id}
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  padding: '16px',
                  background: '#F8FAFC',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: '#0A192F', color: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {apt.mode?.includes('In-Person') ? <Scale size={20} /> : <Phone size={20} />}
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.98rem', color: '#0A192F', fontWeight: '700' }}>{apt.advocateName}</h4>
                        <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Ref: {apt.id}</span>
                      </div>
                    </div>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: '700',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      background: apt.status === 'Scheduled' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: apt.status === 'Scheduled' ? '#059669' : '#B45309'
                    }}>
                      ● {apt.status === 'Scheduled' ? (currentLocale === 'mr' ? 'नियोजित (मंजूर)' : currentLocale === 'hi' ? 'निर्धारित (स्वीकृत)' : 'Scheduled') : (currentLocale === 'mr' ? 'प्रतीक्षेत' : currentLocale === 'hi' ? 'प्रतीक्षारत' : 'Pending')}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.86rem', color: '#334155', marginBottom: '6px' }}>
                    <strong>{apt.mode}</strong> • {apt.dateTime}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: '1.4' }}>
                    {apt.purpose}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E2E8F0', paddingTop: '10px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0A192F' }}>
                    Fee: {apt.fee || '₹1,500'}
                  </span>
                  <button
                    className="citizen-btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem', color: '#0A192F', border: '1px solid #CBD5E1' }}
                    onClick={() => onNavigate && onNavigate('citizen-appointments')}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submitted Legal Aid Applications preview */}
      {legalAidRequests.length > 0 && (
        <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <h3
              style={{ margin: 0, fontSize: '1.1rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
              onClick={() => onNavigate && onNavigate('citizen-legal-aid')}
              title="Click to view all requests"
            >
              <Scale size={18} color="#D4AF37" /> Your Active Legal Aid Requests ({legalAidRequests.length})
            </h3>
            <button
              type="button"
              className="citizen-btn-secondary"
              style={{ color: '#0A192F', border: '1px solid #CBD5E1', padding: '4px 10px', fontSize: '0.82rem' }}
              onClick={() => onNavigate && onNavigate('citizen-legal-aid')}
            >
              View Full Details & Status →
            </button>
          </div>
          {legalAidRequests.map((req) => (
            <div
              key={req.id}
              onClick={() => onNavigate && onNavigate('citizen-legal-aid')}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 16px',
                background: '#F8FAFC',
                borderRadius: '8px',
                marginBottom: '8px',
                cursor: 'pointer',
                transition: 'background 0.15s ease',
              }}
              title="Click to view application"
            >
              <div>
                <strong>{req.category}</strong> • Reference: {req.id}
                <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '2px' }}>
                  Submitted on {req.submittedDate} to {req.dlsaOffice}
                </div>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: '600', padding: '4px 10px', borderRadius: '14px', background: req.status === 'Counsel Assigned' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: req.status === 'Counsel Assigned' ? '#059669' : '#B45309' }}>
                ● {req.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // 2. KNOW YOUR RIGHTS
  const renderKnowYourRights = () => {
    const rightsList = [
      {
        id: 'r1',
        title: 'Fundamental Rights under Constitution',
        category: 'Constitutional Law',
        act: 'Articles 14, 19, 21, 32',
        keySafeguard: 'Direct Supreme Court writ remedy under Art. 32 against state rights violations',
        desc: 'Equality before law, freedom of speech, protection of life & personal privacy, and right to move Supreme Court via writ petitions for enforcement of rights.',
        icon: Scale,
        accentColor: '#D4AF37',
        helpline: 'NALSA Legal Aid: 15100',
        details: [
          'Article 14: Absolute equality before law and equal protection of the laws across India.',
          'Article 19: Six basic freedoms including freedom of speech, peaceful assembly, and trade.',
          'Article 21: Inviolable right to life, dignity, personal liberty, fair trial, and digital privacy (Puttaswamy ruling).',
          'Article 32: Constitutional remedy to approach the Supreme Court via Habeas Corpus, Mandamus, Quo Warranto, Prohibition, or Certiorari.',
        ],
      },
      {
        id: 'r2',
        title: 'Rights upon Police Arrest & Detention',
        category: 'Criminal Procedure',
        act: 'BNSS 2023 Sec 35, 36, 41',
        keySafeguard: 'Mandatory production before Magistrate within 24 hours & right to inform family immediately',
        desc: 'Prior notice for offences under 7 yrs, right to inform family immediately, right to consult advocate of choice, and mandatory production before magistrate in 24 hrs.',
        icon: ShieldAlert,
        accentColor: '#F59E0B',
        helpline: 'Emergency: 112 • Legal Aid: 15100',
        details: [
          'Section 35 BNSS: Prior notice before arrest is mandatory for offences punishable with imprisonment up to 7 years.',
          'Section 41 BNSS: Arrested person has an immediate statutory right to have one relative or friend informed of the arrest and place of detention.',
          'Right to Legal Counsel: Right to meet and consult an advocate of choice throughout interrogation.',
          'Mandatory Medical Examination: Free medical check-up upon arrest and production before the nearest Magistrate within 24 hours.',
        ],
      },
      {
        id: 'r3',
        title: 'Women & Domestic Violence Protections',
        category: 'Special Protection',
        act: 'DV Act 2005 & BNSS Sec 144',
        keySafeguard: 'Right to reside in shared household & immediate ex-parte protection orders against cruelty',
        desc: 'Right to reside in shared household, protection orders, monetary maintenance, and free protection officer representation against marital cruelty.',
        icon: ShieldCheck,
        accentColor: '#EC4899',
        helpline: 'Women Helpline: 181 / 1091',
        details: [
          'Section 17 DV Act: Inalienable right to reside in the shared household regardless of ownership or title rights.',
          'Section 18 Protection Orders: Magistrate can restrain the abuser from entering the place of employment or communicating.',
          'Section 19-20 Monetary Relief: Direct monthly maintenance, medical expenses, and compensation for damages.',
          'Free Legal Aid & Protection Officers: Entitled to free legal representation through DLSA/SLSA without court fees.',
        ],
      },
      {
        id: 'r4',
        title: 'Consumer Rights & e-Daakhil Filing',
        category: 'Consumer Welfare',
        act: 'Consumer Protection Act 2019',
        keySafeguard: 'Online filing via e-Daakhil without lawyer; zero court fee for disputes up to ₹5 Lakhs',
        desc: 'Right to refund, product liability against manufacturer, compensation for deficiency in service, and filing complaint without lawyer in District Commission.',
        icon: ShoppingBag,
        accentColor: '#10B981',
        helpline: 'National Consumer Helpline: 1915',
        details: [
          'Product Liability: Strict liability on manufacturers, sellers, and service providers for defective goods or unfair practices.',
          'e-Daakhil Online Portal: Citizens can file complaints online from anywhere in India without hiring an advocate.',
          'Pecuniary Jurisdiction: District Commission (up to ₹50 Lakhs), State Commission (₹50 Lakhs to ₹2 Crores), National Commission (> ₹2 Crores).',
          'Zero Fee Exemption: No court fee is payable for consumer dispute claims up to ₹5 Lakhs.',
        ],
      },
      {
        id: 'r5',
        title: 'Cybercrime Reporting & Financial Fraud',
        category: 'Digital Security',
        act: 'IT Act 2000 & 1930 Portal',
        keySafeguard: 'Golden Hour emergency freeze on stolen funds across Indian banking grid via 1930',
        desc: 'Immediate reporting of unauthorized UPI/card transactions within golden hour to freeze stolen money via 1930 helpline & cybercrime.gov.in.',
        icon: Lock,
        accentColor: '#06B6D4',
        helpline: 'Cybercrime Helpline: 1930',
        details: [
          'Golden Hour Reporting: Call 1930 immediately within 2-4 hours of fraudulent debit to trigger automated bank account freeze.',
          'National Cybercrime Portal: File formal complaint on cybercrime.gov.in to receive an acknowledgement receipt for police investigation.',
          'Section 43A & 66D IT Act: Criminal liability and compensation for data breaches, cheating by personation, and online banking frauds.',
          'Zero Bank Liability: Under RBI guidelines, zero customer liability applies if fraudulent transaction is reported within 3 working days.',
        ],
      },
      {
        id: 'r6',
        title: 'Senior Citizen Maintenance & Property Protection',
        category: 'Elder Welfare',
        act: 'Maintenance & Welfare of Parents Act 2007',
        keySafeguard: 'Tribunal power to cancel gifted property transfer if maintenance and dignity are denied',
        desc: 'Summary tribunal power to order monthly maintenance from adult children and declare property transfers void if parents are neglected.',
        icon: Users,
        accentColor: '#8B5CF6',
        helpline: 'Elder Line: 14567',
        details: [
          'Section 23 Voiding Transfers: Property transferred/gifted by a senior citizen can be declared VOID if children fail to provide basic amenities.',
          'Summary Maintenance Tribunal: SDM-headed tribunal decides maintenance applications within 90 days without complex civil trial.',
          'Monthly Allowance: Children/heirs are legally obligated to pay monthly maintenance to parents who cannot maintain themselves.',
          'Senior Citizen Concessions: Priority hearings in Indian courts and dedicated legal aid desks across all District Legal Services Authorities.',
        ],
      },
    ];

    return (
      <div style={{ background: '#FFFFFF', border: '1.5px solid #E2E8F0', borderTop: '3.5px solid #D4AF37', borderRadius: '16px', padding: '24px 28px', boxShadow: '0 4px 20px -2px rgba(10, 25, 47, 0.04)' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1.5px solid #F1E9DB',
          paddingBottom: '16px',
          marginBottom: '22px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              type="button"
              className="cases-back-btn"
              onClick={() => onNavigate && onNavigate('citizen-dashboard')}
              title="Back to Citizen Dashboard"
              aria-label="Back to Citizen Dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: '1.5px solid #E2E8F0',
                background: '#F8FAFC',
                cursor: 'pointer',
                color: '#0A192F',
                transition: 'all 0.2s ease',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '9px', fontWeight: 800 }}>
                <Shield size={22} color="#D4AF37" /> Know Your Statutory Rights
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B', fontWeight: 500 }}>
                Clear, authoritative explanations of rights guaranteed under Indian Acts and Supreme Court jurisprudence.
              </p>
            </div>
          </div>
        </div>

        <div className="rights-card-grid">
          {rightsList.map((r) => {
            const isSaved = savedArticles.some((a) => a.id === r.id);
            const IconComp = r.icon;
            return (
              <div
                key={r.id}
                className="rights-card"
                style={{ '--card-accent': r.accentColor }}
              >
                <div>
                  <div className="rights-card-header">
                    <div className="rights-card-icon-box" style={{ borderColor: `${r.accentColor}55` }}>
                      <IconComp size={22} color={r.accentColor} />
                    </div>
                    <span className="rights-category-badge">{r.category}</span>
                  </div>

                  <h3 className="rights-card-title">{r.title}</h3>
                  <p className="rights-card-desc">{r.desc}</p>

                  <div className="rights-provision-box" style={{ borderLeftColor: r.accentColor }}>
                    <div className="rights-provision-act">
                      <BookOpen size={13} color={r.accentColor} />
                      <span>{r.act}</span>
                    </div>
                    <div className="rights-provision-key">
                      <strong style={{ color: '#0A192F' }}>Key Safeguard:</strong> {r.keySafeguard}
                    </div>
                  </div>
                </div>

                <div className="rights-card-footer">
                  <button
                    type="button"
                    className={`rights-bookmark-btn ${isSaved ? 'saved' : ''}`}
                    onClick={() => handleToggleSave({ id: r.id, title: r.title, category: r.act })}
                    title={isSaved ? 'Saved in Profile' : 'Save for later'}
                  >
                    <Bookmark size={14} fill={isSaved ? '#D4AF37' : 'none'} color={isSaved ? '#D4AF37' : '#0A192F'} />
                    <span>{isSaved ? 'Saved' : 'Bookmark'}</span>
                  </button>

                  <button
                    type="button"
                    className="rights-action-btn"
                    onClick={() => setSelectedRightModal(r)}
                  >
                    <span>View Guide</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Statutory Right Modal Guide */}
        {selectedRightModal && (
          <div
            className="modal-overlay"
            onClick={() => setSelectedRightModal(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(10, 25, 47, 0.65)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '16px',
            }}
          >
            <div
              className="modal-content-card"
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: '620px',
                width: '100%',
                background: '#FFFFFF',
                borderRadius: '18px',
                padding: '28px',
                boxShadow: '0 20px 40px rgba(10, 25, 47, 0.25)',
                borderTop: `4.5px solid ${selectedRightModal.accentColor}`,
                boxSizing: 'border-box',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '14px', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div className="rights-card-icon-box" style={{ borderColor: selectedRightModal.accentColor }}>
                    {React.createElement(selectedRightModal.icon, { size: 24, color: selectedRightModal.accentColor })}
                  </div>
                  <div>
                    <span className="rights-category-badge">{selectedRightModal.category}</span>
                    <h3 style={{ margin: '4px 0 0', fontSize: '1.25rem', fontWeight: 800, color: '#0A192F', lineHeight: 1.3 }}>
                      {selectedRightModal.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRightModal(null)}
                  style={{
                    background: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    color: '#64748B',
                    padding: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderLeft: `4px solid ${selectedRightModal.accentColor}`, borderRadius: '12px', padding: '14px 16px', marginBottom: '18px' }}>
                <div style={{ fontSize: '13px', fontWeight: 750, color: '#0A192F', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <BookOpen size={15} color={selectedRightModal.accentColor} /> Statutory Ground: {selectedRightModal.act}
                </div>
                <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6 }}>
                  {selectedRightModal.desc}
                </div>
              </div>

              {selectedRightModal.details && (
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ margin: '0 0 10px', fontSize: '13px', fontWeight: 800, color: '#0A192F', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    Actionable Legal Safeguards & Redressal Steps:
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#475569', lineHeight: 1.65 }}>
                    {selectedRightModal.details.map((d, i) => (
                      <li key={i} style={{ marginBottom: '6px' }}>{d}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedRightModal.helpline && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: '#FFFDF7', border: '1.5px solid #F1E2A4', borderRadius: '10px', marginBottom: '20px' }}>
                  <Phone size={16} color="#B8860B" />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#78350F' }}>
                    Official Helpline: {selectedRightModal.helpline}
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="citizen-btn-secondary"
                  onClick={() => {
                    setSelectedRightModal(null);
                    onNavigate && onNavigate('citizen-ai-assistant');
                  }}
                  style={{
                    border: '1.5px solid #CBD5E1',
                    background: '#F8FAFC',
                    color: '#0A192F',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 16px',
                    borderRadius: '9px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <Bot size={15} /> Ask AI Assistant
                </button>
                <button
                  type="button"
                  className="citizen-btn-primary"
                  onClick={() => {
                    setSelectedRightModal(null);
                    onNavigate && onNavigate('citizen-find-advocate');
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '9px 18px',
                    borderRadius: '9px',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    background: '#0A192F',
                    border: '1.5px solid #D4AF37',
                    color: '#FFFFFF',
                  }}
                >
                  <Scale size={15} color="#D4AF37" /> Consult Advocate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 3. LEGAL LIBRARY
  const renderLegalLibrary = () => {
    const statutes = [
      {
        id: 'act-1',
        title: 'Bharatiya Nyaya Sanhita (BNS), 2023',
        type: 'Criminal Law',
        sections: '358 Sections',
        desc: 'Comprehensive substantive penal law of India replacing Indian Penal Code 1860, introducing community service and modernised definitions.',
      },
      {
        id: 'act-2',
        title: 'Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023',
        type: 'Criminal Procedure',
        sections: '531 Sections',
        desc: 'New criminal procedural law replacing CrPC 1973, establishing Zero FIR, e-FIR, strict arrest guidelines, and time-bound inquiry timelines.',
      },
      {
        id: 'act-3',
        title: 'Bharatiya Sakshya Adhiniyam (BSA), 2023',
        type: 'Evidence Law',
        sections: '170 Sections',
        desc: 'Indian evidence statute replacing Indian Evidence Act 1872, providing full recognition and certificate standards for digital electronic evidence.',
      },
      {
        id: 'act-4',
        title: currentLocale === 'mr' ? 'भारताचे संविधान' : currentLocale === 'hi' ? 'भारत का संविधान' : 'Constitution of India',
        type: 'Supreme Law',
        sections: '448 Articles',
        desc: 'Supreme legal charter establishing fundamental rights, directive principles of state policy, and jurisdiction of Supreme Court and High Courts.',
      },
      {
        id: 'act-5',
        title: 'Consumer Protection Act, 2019',
        type: 'Civil & Consumer',
        sections: '107 Sections',
        desc: 'Statute safeguarding consumer rights, establishing Central Consumer Protection Authority (CCPA), and simplifying claims via e-Daakhil.',
      },
      {
        id: 'act-6',
        title: 'Legal Services Authorities Act, 1987',
        type: 'Legal Aid & Lok Adalat',
        sections: '30 Sections',
        desc: 'Statutory basis for National, State, and District Legal Services Authorities (NALSA/SLSA/DLSA) and permanent Lok Adalats.',
      },
    ];

    const filtered = statutes.filter((s) => {
      const matchType = libraryFilter === 'All' || s.type.toLowerCase().includes(libraryFilter.toLowerCase());
      const matchQ = !librarySearch || s.title.toLowerCase().includes(librarySearch.toLowerCase()) || s.desc.toLowerCase().includes(librarySearch.toLowerCase());
      return matchType && matchQ;
    });

    return (
      <div className="citizen-library-card" style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px', boxSizing: 'border-box' }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '14px',
          marginBottom: '18px',
          gap: '8px'
        }}>
          <h2 style={{ margin: 0, fontSize: 'clamp(1.08rem, 4vw, 1.3rem)', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px', lineHeight: 1.25 }}>
            <BookOpen size={22} color="#D4AF37" style={{ flexShrink: 0 }} /> Official Indian Acts & Legal Library
          </h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: '#64748B', lineHeight: 1.45 }}>
            Searchable repository of the New Criminal Laws (BNS, BNSS, BSA 2023) and Central Indian Statutes.
          </p>
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <div style={{ flex: '1 1 220px', minWidth: 0, position: 'relative' }}>
            <Search size={18} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search statutes, acts or sections..."
              value={librarySearch}
              onChange={(e) => setLibrarySearch(e.target.value)}
              className="client-form-input"
              style={{ paddingLeft: '38px', width: '100%', boxSizing: 'border-box' }}
            />
          </div>
          <div className="citizen-filter-pills-row" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
            {['All', 'Criminal', 'Procedure', 'Supreme Law', 'Consumer'].map((tp) => (
              <button
                key={tp}
                type="button"
                className="citizen-filter-pill"
                onClick={() => setLibraryFilter(tp)}
                style={{
                  padding: '7px 13px',
                  borderRadius: '20px',
                  border: '1px solid',
                  borderColor: libraryFilter === tp ? '#0A192F' : '#CBD5E1',
                  background: libraryFilter === tp ? '#0A192F' : '#FFFFFF',
                  color: libraryFilter === tp ? '#FFFFFF' : '#334155',
                  fontSize: '0.82rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {tp}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="rights-card-grid">
          {filtered.map((item) => (
            <div key={item.id} className="rights-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                <span className="rights-statute-tag" style={{ background: '#F1F5F9', color: '#0A192F', padding: '4px 10px', borderRadius: '6px', fontSize: '0.76rem', fontWeight: 700 }}>{item.type}</span>
                <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>{item.sections}</span>
              </div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '1.06rem', color: '#0A192F', lineHeight: 1.35 }}>{item.title}</h3>
              <p style={{ margin: '0 0 14px 0', fontSize: '0.86rem', color: '#475569', lineHeight: 1.55 }}>{item.desc}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', borderTop: '1px solid #F1F5F9', paddingTop: '12px', marginTop: 'auto' }}>
                <button
                  className="citizen-btn-secondary"
                  style={{ color: '#0A192F', border: '1px solid #CBD5E1', fontSize: '0.8rem' }}
                  onClick={() => showToast(`Opening full text of ${item.title}`)}
                >
                  <FileText size={14} /> View Sections
                </button>
                <button
                  className="citizen-btn-secondary"
                  style={{ color: '#0A192F', border: 'none', fontSize: '0.8rem' }}
                  onClick={() => handleToggleSave({ id: item.id, title: item.title, category: item.type })}
                >
                  <Bookmark size={14} /> Save
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 4. AI LEGAL ASSISTANT WITH INTEGRATED FAQS
  const renderAiAssistant = () => {
    const faqCategories = ['All', 'Criminal & Police', 'Banking & Cheque', 'Arrest & Bail', 'Legal Aid & NALSA', 'Cybercrime & Fraud', 'Women & Family', 'Consumer Rights', 'Senior Citizens'];
    const filteredFaqs = CITIZEN_FAQS.filter((f) => {
      const matchCat = faqCategoryFilter === 'All' || f.category === faqCategoryFilter;
      const matchQ =
        !faqSearch ||
        f.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
        f.a.toLowerCase().includes(faqSearch.toLowerCase()) ||
        (f.statute && f.statute.toLowerCase().includes(faqSearch.toLowerCase()));
      return matchCat && matchQ;
    });

    return (
      <div className="citizen-ai-box">
        {/* Top Header Bar with Mode Switcher */}
        <div className="citizen-ai-top-bar" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
          borderRadius: '12px 12px 0 0',
          flexWrap: 'wrap',
          gap: '10px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="cases-back-btn"
              onClick={() => onNavigate && onNavigate('citizen-dashboard')}
              title="Back to Citizen Dashboard"
              aria-label="Back to Citizen Dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                cursor: 'pointer',
                color: '#0A192F',
              }}
            >
              <ArrowLeft size={16} />
            </button>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bot size={20} color="#D4AF37" /> AI Legal Assistant & FAQs
            </div>
          </div>

          {/* Segmented Mode Selector: AI Chat vs Legal FAQs */}
          <div
            className="citizen-ai-mode-switch"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: '#F1F5F9',
              padding: '3px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
            }}
          >
            <button
              type="button"
              className="citizen-ai-mode-btn"
              onClick={() => setAiViewMode('chat')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: aiViewMode === 'chat' ? '#0A192F' : 'transparent',
                color: aiViewMode === 'chat' ? '#D4AF37' : '#475569',
                boxShadow: aiViewMode === 'chat' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <MessageSquare size={14} /> AI Chat
            </button>
            <button
              type="button"
              className="citizen-ai-mode-btn"
              onClick={() => setAiViewMode('faqs')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                background: aiViewMode === 'faqs' ? '#0A192F' : 'transparent',
                color: aiViewMode === 'faqs' ? '#D4AF37' : '#475569',
                boxShadow: aiViewMode === 'faqs' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <HelpCircle size={14} /> Legal FAQs ({CITIZEN_FAQS.length})
            </button>
          </div>
        </div>

        {/* 1. CHAT MODE */}
        {aiViewMode === 'chat' && (
          <>
            {/* Disclaimer Bar */}
            <div className="citizen-ai-disclaimer-bar">
              <Info size={16} />
              <span>Information provided is statutory and verified from official Indian Acts. It does not replace legal counsel by an Advocate.</span>
            </div>

            {/* Quick FAQ Access Banner inside Chat */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.12) 0%, rgba(10, 25, 47, 0.04) 100%)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '10px',
              padding: '10px 16px',
              margin: '14px 20px 0 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#0A192F' }}>
                <HelpCircle size={16} color="#D4AF37" />
                <span><strong>Need Quick Answers?</strong> Explore {CITIZEN_FAQS.length} verified statutory FAQs on Police, Arrest, Cheque Bounce, FIR, and Legal Aid.</span>
              </div>
              <button
                type="button"
                onClick={() => setAiViewMode('faqs')}
                style={{
                  background: '#0A192F',
                  border: '1px solid #D4AF37',
                  color: '#F3E5AB',
                  borderRadius: '6px',
                  padding: '5px 12px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Browse Legal FAQs ({CITIZEN_FAQS.length}) →
              </button>
            </div>

            {/* Messages wrap */}
            <div className="citizen-ai-messages-wrap">
              {aiChat.map((msg, i) => (
                <div key={i} className="ai-message-card">
                  <div className="ai-message-header">
                    <div className="ai-avatar-badge">
                      <div className="icon-ring">
                        {msg.sender === 'ai' ? <Scale size={18} /> : <User size={18} />}
                      </div>
                      <span>{msg.sender === 'ai' ? 'NyaySetu AI' : citizenName}</span>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: '#94A3B8' }}>{msg.time}</span>
                  </div>

                  <div style={{ fontSize: '0.92rem', color: '#1E293B', lineHeight: '1.65', whiteSpace: 'pre-line' }}>
                    {msg.text}
                  </div>

                  {msg.sender === 'ai' && (
                    <div style={{ marginTop: '16px', background: '#FFFDF0', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.82rem', color: '#854D0E' }}>
                      ⚠️ <strong>Statutory Disclaimer:</strong> Information provided is for general legal knowledge under official Indian statutes and does not constitute formal legal counsel. It is not a substitute for advice from a qualified advocate.
                    </div>
                  )}

                  {msg.source && (
                    <div className="ai-source-box">
                      <div className="ai-source-badge">
                        <CheckCircle2 size={14} /> Verified Statutory Source
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0A192F' }}>
                        {msg.source.split('\n')[0]}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '2px' }}>
                        {msg.source.split('\n')[1] || 'India Code Statutory Database & Legislative Department (Verified 2026)'}
                      </div>
                      <button
                        className="citizen-btn-secondary"
                        style={{ color: '#0A192F', border: '1px solid #CBD5E1', padding: '4px 10px', fontSize: '0.78rem', marginTop: '8px' }}
                        onClick={() => showToast('Opening official India Code statutory reference.')}
                      >
                        <ExternalLink size={12} /> View Official Source
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Suggested Prompt Chips */}
            <div className="ai-prompt-chips">
              {[
                'What is an e-FIR and Zero FIR under BNSS?',
                'What are my rights upon police arrest?',
                'How to send a legal notice for cheque bounce?',
                'Who is eligible for 100% free legal aid?',
              ].map((chip, idx) => (
                <button key={idx} className="ai-chip" onClick={() => handleAiSend(chip)}>
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="ai-input-bar">
              <input
                type="text"
                className="ai-input-field"
                placeholder="Ask any Indian law, police procedure, or citizen rights question..."
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAiSend();
                }}
              />
              <button className={`ai-send-btn ${aiInput.trim() ? 'active' : ''}`} onClick={() => handleAiSend()}>
                <Send size={18} />
              </button>
            </div>
          </>
        )}

        {/* 2. FAQS MODE (Integrated into AI Assistant) */}
        {aiViewMode === 'faqs' && (
          <div className="citizen-faqs-body" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '14px', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 'clamp(1.05rem, 3.8vw, 1.2rem)', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px', lineHeight: 1.3 }}>
                  <HelpCircle size={22} color="#D4AF37" style={{ flexShrink: 0 }} /> {currentLocale === 'mr' ? 'कायदेशीर वारंवार विचारले जाणारे प्रश्न' : currentLocale === 'hi' ? 'अक्सर पूछे जाने वाले कानूनी प्रश्न' : 'Frequently Asked Legal Questions'}
                </h3>
                <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: '#64748B', lineHeight: 1.45 }}>
                  Statutory answers across Indian criminal law, arrest safeguards, cheque dishonour, legal aid, and consumer rights.
                </p>
              </div>
              <button
                type="button"
                className="citizen-btn-primary citizen-faq-ask-btn"
                style={{ fontSize: '0.84rem', padding: '10px 16px' }}
                onClick={() => setAiViewMode('chat')}
              >
                <MessageSquare size={14} /> Ask Custom Question to AI
              </button>
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
              <Search size={18} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type="text"
                placeholder="Search FAQs (arrest, cheque, FIR, cybercrime...)"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
                className="client-form-input"
                style={{ paddingLeft: '38px', width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            {/* Category Filter Pills */}
            <div className="citizen-filter-pills-row" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {faqCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className="citizen-filter-pill"
                  onClick={() => setFaqCategoryFilter(cat)}
                  style={{
                    padding: '6px 13px',
                    borderRadius: '18px',
                    border: '1px solid',
                    borderColor: faqCategoryFilter === cat ? '#0A192F' : '#CBD5E1',
                    background: faqCategoryFilter === cat ? '#0A192F' : '#FFFFFF',
                    color: faqCategoryFilter === cat ? '#D4AF37' : '#475569',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* FAQ Accordion List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filteredFaqs.length === 0 ? (
                <div style={{ padding: '36px', textAlign: 'center', color: '#64748B' }}>
                  No FAQs matching "{faqSearch}". Try searching for arrest, cheque, FIR, or legal aid.
                </div>
              ) : (
                filteredFaqs.map((item, idx) => {
                  const isOpen = activeFaq === idx;
                  return (
                    <div
                      key={item.id || idx}
                      style={{
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        background: '#FFFFFF',
                        overflow: 'hidden',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                      }}
                    >
                      <button
                        type="button"
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '14px 16px',
                          background: isOpen ? '#F8FAFC' : '#FFFFFF',
                          border: 'none',
                          cursor: 'pointer',
                          textAlign: 'left',
                          gap: '12px',
                        }}
                        onClick={() => setActiveFaq(isOpen ? null : idx)}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '6px', flex: 1, minWidth: 0 }}>
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '4px',
                            background: 'rgba(212, 175, 55, 0.15)',
                            color: '#92400E',
                            whiteSpace: 'nowrap',
                          }}>
                            {item.category}
                          </span>
                          <span style={{ fontSize: '0.94rem', fontWeight: 600, color: '#0A192F', lineHeight: 1.4, wordBreak: 'break-word' }}>
                            {item.q}
                          </span>
                        </div>
                        {isOpen ? <ChevronUp size={18} color="#0A192F" style={{ flexShrink: 0 }} /> : <ChevronDown size={18} color="#94A3B8" style={{ flexShrink: 0 }} />}
                      </button>

                      {isOpen && (
                        <div style={{ padding: '16px 18px', borderTop: '1px solid #F1F5F9', background: '#FFFFFF' }}>
                          <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', lineHeight: '1.6' }}>
                            {item.a}
                          </p>

                          {item.statute && (
                            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                              <span style={{
                                fontSize: '0.78rem',
                                color: '#059669',
                                background: '#ECFDF5',
                                border: '1px solid #A7F3D0',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                fontWeight: 600,
                              }}>
                                ⚖️ Statutory Authority: {item.statute}
                              </span>

                              <button
                                type="button"
                                onClick={() => {
                                  setAiViewMode('chat');
                                  handleAiSend(item.q);
                                }}
                                style={{
                                  background: '#0A192F',
                                  color: '#F3E5AB',
                                  border: '1px solid #D4AF37',
                                  borderRadius: '6px',
                                  padding: '5px 12px',
                                  fontSize: '0.8rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                }}
                              >
                                <Bot size={13} color="#D4AF37" /> Ask AI Follow-up on this
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Switch back to Chat */}
            <div style={{ marginTop: '24px', padding: '16px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ fontSize: '0.88rem', color: '#334155' }}>
                💡 <strong>Have a different legal dispute or question?</strong> Ask NyaySetu AI directly for instant statutory guidance.
              </div>
              <button
                type="button"
                className="citizen-btn-primary"
                onClick={() => setAiViewMode('chat')}
                style={{ fontSize: '0.84rem' }}
              >
                <MessageSquare size={14} /> Open AI Chat
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 5. LEGAL AID VIEW (Workflow 6)
  const renderLegalAid = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #E2E8F0',
        paddingBottom: '16px',
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            className="cases-back-btn"
            onClick={() => onNavigate && onNavigate('citizen-dashboard')}
            title="Back to Citizen Dashboard"
            aria-label="Back to Citizen Dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              cursor: 'pointer',
              color: '#0A192F',
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale size={24} color="#D4AF37" /> Free Legal Aid Application & Tracking
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
              Government sponsored legal representation under Section 12 of Legal Services Authorities Act, 1987.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button className="citizen-btn-primary" onClick={() => setShowAidFormModal(true)}>
            <FileText size={16} /> Submit New Application
          </button>
        </div>
      </div>

      {/* Eligibility Box */}
      <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px', marginBottom: '24px' }}>
        <h4 style={{ margin: '0 0 10px 0', fontSize: '1rem', color: '#0A192F' }}>
          Who is Eligible for 100% Free Legal Aid?
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px', fontSize: '0.85rem', color: '#334155' }}>
          <div>✅ Women and Children (All income brackets)</div>
          <div>✅ Members of Scheduled Castes (SC) or Scheduled Tribes (ST)</div>
          <div>✅ Victims of Human Trafficking or Begar</div>
          <div>✅ Persons with Disabilities or Mental Illness</div>
          <div>✅ Persons in Police Custody or Under-trial Prisoners</div>
          <div>✅ Annual Income below ₹3,00,000 (Maharashtra DLSA)</div>
        </div>
      </div>

      {/* Active Requests List */}
      <h3 style={{ fontSize: '1.1rem', color: '#0A192F', marginBottom: '14px' }}>
        Your Submitted Legal Aid Applications
      </h3>

      {legalAidRequests.length === 0 ? (
        <p style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>No legal aid applications submitted yet.</p>
      ) : (
        legalAidRequests.map((req) => (
          <div key={req.id} style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px', marginBottom: '12px', background: '#FFFFFF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <span style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0A192F' }}>
                  {req.category}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#64748B', marginLeft: '10px', fontFamily: 'monospace' }}>
                  Ref: {req.id}
                </span>
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: '600', padding: '4px 12px', borderRadius: '16px', background: req.status === 'Counsel Assigned' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: req.status === 'Counsel Assigned' ? '#059669' : '#B45309' }}>
                ● {req.status}
              </span>
            </div>

            <p style={{ fontSize: '0.88rem', color: '#475569', margin: '6px 0 12px 0', lineHeight: '1.5' }}>
              {req.caseSummary}
            </p>

            <div style={{ fontSize: '0.82rem', color: '#64748B', borderTop: '1px solid #F1F5F9', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
              <span>Submitted: {req.submittedDate} • Authority: <strong>{req.dlsaOffice}</strong></span>
              {req.assignedCounsel && (
                <span style={{ color: '#059669', fontWeight: '600' }}>
                  Assigned Panel Counsel: {req.assignedCounsel}
                </span>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );

  // 6. GOVERNMENT SERVICES VIEW
  const renderGovServices = () => {
    const services = [
      {
        title: 'eCourts Services Portal',
        dept: 'e-Committee, Supreme Court of India',
        desc: 'Check live case status, daily court orders, cause lists, and CNR searches across all High Courts & District Courts.',
        url: 'https://ecourts.gov.in',
      },
      {
        title: 'Tele-Law: Legal Advice at Doorstep',
        dept: 'Department of Justice, Govt of India',
        desc: 'Connects citizens in rural areas to Panel Lawyers through remote consultation at Common Services Centres (CSCs).',
        url: 'https://tele-law.in',
      },
      {
        title: 'National Legal Services Authority (NALSA)',
        dept: 'NALSA Portal',
        desc: 'Official platform to submit online legal aid requests and locate Legal Aid Clinics across all districts.',
        url: 'https://nalsa.gov.in',
      },
      {
        title: 'National Cyber Crime Reporting Portal',
        dept: 'Ministry of Home Affairs',
        desc: 'Official portal to register online cyber financial fraud, cyber bullying, and unauthorized access complaints.',
        url: 'https://cybercrime.gov.in',
      },
      {
        title: 'RTI Online Portal',
        dept: 'DoPT, Government of India',
        desc: 'File Right to Information applications and first appeals online to Central Government public authorities.',
        url: 'https://rtionline.gov.in',
      },
      {
        title: 'National Consumer Helpline (NCH)',
        dept: 'Department of Consumer Affairs',
        desc: 'Lodge consumer grievances against registered companies, service providers, and e-commerce platforms.',
        url: 'https://consumerhelpline.gov.in',
      },
    ];

    return (
      <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '16px',
          marginBottom: '22px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="cases-back-btn"
              onClick={() => onNavigate && onNavigate('citizen-dashboard')}
              title="Back to Citizen Dashboard"
              aria-label="Back to Citizen Dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                cursor: 'pointer',
                color: '#0A192F',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Globe size={24} color="#D4AF37" /> Official Government Legal Portals
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
                Direct access to verified Government of India and Supreme Court judicial services.
              </p>
            </div>
          </div>
        </div>

        <div className="rights-card-grid">
          {services.map((s, i) => (
            <div key={i} className="rights-card">
              <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#B8972E', textTransform: 'uppercase', marginBottom: '6px' }}>
                {s.dept}
              </div>
              <h3 style={{ fontSize: '1.1rem' }}>{s.title}</h3>
              <p>{s.desc}</p>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="citizen-btn-secondary"
                style={{ color: '#0A192F', border: '1px solid #CBD5E1', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <ExternalLink size={14} /> Visit Official Portal
              </a>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 7. LEGAL NEWS VIEW
  const renderLegalNews = () => {
    const newsList = [
      {
        id: 'n1',
        title: 'Supreme Court Mandates Recording Reasons Before Any Arrest under BNSS Sec 35',
        date: '24 Nov 2026',
        category: 'Supreme Court',
        summary: 'Apex court emphasizes that police cannot make mechanical arrests in offenses punishable under seven years without strict compliance with Section 35(3) BNSS.',
      },
      {
        id: 'n2',
        title: 'New Criminal Laws (BNS, BNSS, BSA) Fully Digitalized in Maharashtra Police Stations',
        date: '20 Nov 2026',
        category: 'Law Reforms',
        summary: 'State police departments achieve 100% Zero FIR and e-FIR electronic register integration across all rural and urban commissionerates.',
      },
      {
        id: 'n3',
        title: 'e-Daakhil Consumer Portal Handles Record 1.5 Lakh Online Grievances in 2026',
        date: '15 Nov 2026',
        category: 'Consumer Rights',
        summary: 'Consumers resolve warranty and refund claims without physical presence at District Commissions using online hearings.',
      },
    ];

    return (
      <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '16px',
          marginBottom: '22px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="cases-back-btn"
              onClick={() => onNavigate && onNavigate('citizen-dashboard')}
              title="Back to Citizen Dashboard"
              aria-label="Back to Citizen Dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                cursor: 'pointer',
                color: '#0A192F',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={24} color="#D4AF37" /> Citizen Legal News & Judicial Updates
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
                Verified public legal updates and judgments affecting citizen rights.
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {newsList.map((n) => (
            <div key={n.id} style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px', background: '#FFFFFF' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#B8972E', background: 'rgba(212, 175, 55, 0.1)', padding: '2px 8px', borderRadius: '4px' }}>
                  {n.category}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#64748B' }}>{n.date}</span>
              </div>
              <h3 style={{ margin: '6px 0', fontSize: '1.1rem', color: '#0A192F' }}>{n.title}</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569', lineHeight: '1.55' }}>{n.summary}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 8. IMPORTANT CONTACTS
  const renderContacts = () => {
    const helplines = [
      { name: 'NALSA Free Legal Aid Helpline', number: '15100', desc: 'Toll-free 24x7 government legal aid and panel counsel support.' },
      { name: 'National Emergency Helpline', number: '112', desc: 'All-in-one emergency response for police, fire, and ambulance.' },
      { name: 'Women in Distress Helpline', number: '1091 / 181', desc: 'National Commission for Women 24-hr domestic violence and emergency support.' },
      { name: 'National Cyber Crime Reporting', number: '1930', desc: 'Immediate financial fraud freezing helpline within the golden hour.' },
      { name: 'Childline Emergency Service', number: '1098', desc: 'Emergency assistance and rescue for abandoned or distressed children.' },
      { name: 'Senior Citizen Helpline (Elderline)', number: '14567', desc: 'Support for neglected senior citizens and maintenance tribunal assistance.' },
    ];

    return (
      <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '16px',
          marginBottom: '22px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="cases-back-btn"
              onClick={() => onNavigate && onNavigate('citizen-dashboard')}
              title="Back to Citizen Dashboard"
              aria-label="Back to Citizen Dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                cursor: 'pointer',
                color: '#0A192F',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={24} color="#D4AF37" /> Official National Legal Helplines
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
                24x7 verified emergency numbers for legal aid, cybercrime, women safety, and child protection.
              </p>
            </div>
          </div>
        </div>

        <div className="contacts-grid">
          {helplines.map((h, i) => (
            <div key={i} className="contact-card">
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '1.05rem', color: '#0A192F' }}>{h.name}</h4>
                <div className="contact-phone-number">{h.number}</div>
                <p style={{ margin: 0, fontSize: '0.83rem', color: '#64748B', lineHeight: '1.4' }}>{h.desc}</p>
              </div>
              <div style={{ marginTop: '16px' }}>
                <a
                  href={`tel:${h.number.split('/')[0].trim()}`}
                  className="citizen-btn-primary"
                  style={{ width: '100%', justifyContent: 'center', boxSizing: 'border-box', textDecoration: 'none' }}
                >
                  <Phone size={16} /> Call Now ({h.number.split('/')[0].trim()})
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // 9. LEGAL FAQS (Preserved page functionality, also integrated into AI Legal Assistant)
  const renderFaqs = () => {
    const filtered = CITIZEN_FAQS.filter(
      (f) =>
        !faqSearch ||
        f.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
        f.a.toLowerCase().includes(faqSearch.toLowerCase()) ||
        (f.statute && f.statute.toLowerCase().includes(faqSearch.toLowerCase()))
    );

    return (
      <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '16px',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="cases-back-btn"
              onClick={() => onNavigate && onNavigate('citizen-dashboard')}
              title="Back to Citizen Dashboard"
              aria-label="Back to Citizen Dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                border: '1px solid #E2E8F0',
                background: '#F8FAFC',
                cursor: 'pointer',
                color: '#0A192F',
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <HelpCircle size={24} color="#D4AF37" /> Frequently Asked Legal Questions (FAQs)
              </h2>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
                Statutory answers to everyday questions about police, courts, and civil disputes.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="citizen-btn-primary"
              onClick={() => {
                setAiViewMode('faqs');
                if (onNavigate) onNavigate('citizen-ai-assistant');
              }}
              style={{ fontSize: '0.82rem', padding: '6px 12px' }}
            >
              <Bot size={14} /> Open in AI Assistant
            </button>
            <button
              type="button"
              className="client-btn-secondary"
              onClick={() => onNavigate && onNavigate('citizen-dashboard')}
              style={{ color: '#0A192F' }}
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <Search size={18} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
          <input
            type="text"
            placeholder="Search FAQs by topic (e.g. arrest, cheque, FIR, legal aid)..."
            value={faqSearch}
            onChange={(e) => setFaqSearch(e.target.value)}
            className="client-form-input"
            style={{ paddingLeft: '38px' }}
          />
        </div>

        <div>
          {filtered.map((item, idx) => {
            const isOpen = activeFaq === idx;
            return (
              <div key={idx} className="faq-accordion-item">
                <button className="faq-question-btn" onClick={() => setActiveFaq(isOpen ? null : idx)}>
                  <span>{item.q}</span>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {isOpen && (
                  <div className="faq-answer-body">
                    <p style={{ margin: 0, lineHeight: '1.6' }}>{item.a}</p>
                    {item.statute && (
                      <div style={{ marginTop: '10px', fontSize: '0.8rem', color: '#059669', fontWeight: 600 }}>
                        ⚖️ Statutory Authority: {item.statute}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 10. CITIZEN PROFILE
  const renderProfile = () => (
    <ProfileRedesignedView
      user={activeUser}
      role="citizen"
      updateUserProfile={updateUserProfile}
      onBackToDashboard={() => onNavigate && onNavigate('citizen-dashboard')}
      showToast={showToast}
    />
  );

  // FIND ADVOCATE VIEW (Citizen)
  const renderFindAdvocate = () => {
    const advocates = nyaySetuDataService.getAdvocates(advocateSearchQuery, advocateSpecialization);

    return (
      <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E2E8F0',
          paddingBottom: '16px',
          marginBottom: '22px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale size={24} color="#D4AF37" style={{ flexShrink: 0 }} /> {currentLocale === 'mr' ? 'प्रमाणित कायदेशीर वकील शोधा' : currentLocale === 'hi' ? 'सत्यापित विधिक अधिवक्ता खोजें' : 'Find Verified Legal Advocate'}
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
              Search and consult Bar Council licensed advocates across Bombay High Court, Sessions Courts, and District Courts.
            </p>
          </div>
        </div>

        {/* Search & Specialization Filters */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '22px' }}>
          <div style={{ flex: '1 1 220px', minWidth: 0, position: 'relative' }}>
            <Search size={18} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            <input
              type="text"
              placeholder="Search by advocate name, court, district or bar number..."
              value={advocateSearchQuery}
              onChange={(e) => setAdvocateSearchQuery(e.target.value)}
              className="client-form-input"
              style={{ paddingLeft: '38px' }}
            />
          </div>
          <div className="citizen-filter-pills-row" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
            {['All', 'Commercial', 'Civil', 'Criminal', 'Constitutional'].map((sp) => (
              <button
                key={sp}
                type="button"
                className="citizen-filter-pill"
                onClick={() => setAdvocateSpecialization(sp)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '20px',
                  border: '1px solid',
                  borderColor: advocateSpecialization === sp ? '#0A192F' : '#CBD5E1',
                  background: advocateSpecialization === sp ? '#0A192F' : '#FFFFFF',
                  color: advocateSpecialization === sp ? '#FFFFFF' : '#334155',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {sp}
              </button>
            ))}
          </div>
        </div>

        {/* Directory Grid */}
        <div className="advocate-directory-grid">
          {advocates.map((adv) => {
            const initialLetter = (adv.name || 'Advocate')
              .replace(/^(adv\.|advocate)\s*/i, '')
              .trim()
              .charAt(0)
              .toUpperCase() || 'A';
            return (
              <div key={adv.id || adv.uid || adv.email} className="advocate-card">
                <div
                  className="advocate-header"
                  style={{
                    background: '#0A192F',
                    backgroundColor: '#0A192F',
                    color: '#FFFFFF',
                    borderRadius: '12px',
                    padding: '16px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    marginBottom: '16px',
                    boxSizing: 'border-box'
                  }}
                >
                  <div
                    className="advocate-avatar"
                    style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #1E3A68 0%, #0D2342 100%)',
                      color: '#D4AF37',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      border: '2px solid rgba(212, 175, 55, 0.5)',
                      flexShrink: 0
                    }}
                  >
                    {initialLetter}
                  </div>
                  <div className="advocate-details" style={{ flex: 1, minWidth: 0 }}>
                    <h3
                      title={adv.name}
                      style={{
                        margin: '0 0 4px 0',
                        fontSize: '18px',
                        fontWeight: 700,
                        color: '#FFFFFF',
                        lineHeight: 1.3,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {adv.name}
                    </h3>
                    <div
                      className="advocate-enrolment"
                      style={{
                        fontSize: '13.5px',
                        color: '#CBD5E1',
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace',
                        fontWeight: 500,
                        marginBottom: '6px'
                      }}
                    >
                      Enrolment: {adv.barEnrolment?.trim() ? adv.barEnrolment : 'Not specified'}
                    </div>
                    <div
                      className="advocate-badge"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        background: 'rgba(34, 197, 94, 0.18)',
                        color: '#4ADE80',
                        border: '1px solid rgba(74, 222, 128, 0.35)',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        padding: '3px 10px',
                        borderRadius: '12px'
                      }}
                    >
                      <CheckCircle2 size={13} color="#4ADE80" />
                      <span>Bar Council Verified</span>
                    </div>
                  </div>
                </div>

                <div className="advocate-meta" style={{ display: 'flex', flexDirection: 'column', gap: '9px', marginBottom: '18px', flexGrow: 1 }}>
                  <div className="advocate-meta-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', color: '#0A192F', fontSize: '14px', lineHeight: 1.45 }}>
                    <Briefcase size={15} color="#D4AF37" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      <strong style={{ color: '#0A192F', fontWeight: 700 }}>Practice:</strong>
                      <span className="meta-val" style={{ color: '#1E293B', fontWeight: 500 }}>
                        {adv.practiceArea?.trim() ? adv.practiceArea : 'Not specified'}
                      </span>
                    </span>
                  </div>
                  <div className="advocate-meta-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', color: '#0A192F', fontSize: '14px', lineHeight: 1.45 }}>
                    <Scale size={15} color="#D4AF37" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      <strong style={{ color: '#0A192F', fontWeight: 700 }}>Courts:</strong>
                      <span className="meta-val" style={{ color: '#1E293B', fontWeight: 500 }}>
                        {adv.courts?.trim() ? adv.courts : 'Not specified'}
                      </span>
                    </span>
                  </div>
                  <div className="advocate-meta-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', color: '#0A192F', fontSize: '14px', lineHeight: 1.45 }}>
                    <Award size={15} color="#D4AF37" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      <strong style={{ color: '#0A192F', fontWeight: 700 }}>Experience:</strong>
                      <span className="meta-val" style={{ color: '#1E293B', fontWeight: 500 }}>
                        {adv.experience?.trim() ? adv.experience : 'Not specified'}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="advocate-footer" style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: 'auto' }}>
                  <button
                    type="button"
                    className="client-link-btn"
                    onClick={() => setShowAdvocateProfileModal(adv)}
                    style={{ fontSize: '13.5px', fontWeight: 600, color: '#0A192F', background: 'none', border: 'none', cursor: 'pointer', padding: '6px 0', textDecoration: 'underline' }}
                  >
                    View Profile & Record
                  </button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="citizen-btn-outline"
                      style={{ padding: '8px 12px', fontSize: '0.83rem', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}
                      onClick={() => openCitizenAdvocateChat(adv)}
                    >
                      <MessageSquare size={14} /> Message
                    </button>
                    <button
                      type="button"
                      className="citizen-btn-primary"
                      style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
                      onClick={() => {
                        setSelectedAdvocateForBooking(adv.name);
                        setShowBookModal(true);
                      }}
                    >
                      <Calendar size={15} /> Book 1st Consultation
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // BOOK CONSULTATION VIEW (Citizen)
  const renderBookConsultation = () => (
    <div className="premium-consult-card">
      {/* Top Header */}
      <div className="premium-consult-header">
        <div className="premium-header-left">
          <div className="premium-header-icon-badge">
            <Calendar size={22} color="#D4AF37" />
          </div>
          <div>
            <h2 className="premium-consult-title">
              {currentLocale === 'mr' ? 'कायदेशीर सल्ला बुक करा' : currentLocale === 'hi' ? 'कानूनी परामर्श बुक करें' : 'Book Legal Consultation'}
            </h2>
            <p className="premium-consult-subtitle">
              Schedule an encrypted 1-on-1 legal consultation with verified counsel for statutory guidance.
            </p>
          </div>
        </div>
      </div>

      {/* Redesigned Citizen Profile Information Card */}
      <div className="premium-client-profile-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div className="premium-profile-avatar">
            {citizenName.charAt(0)}
          </div>
          <div>
            <div className="premium-profile-name">
              <span>{citizenName}</span>
              <span className="premium-profile-badge">
                ✓ Verified Citizen Litigant
              </span>
            </div>
            <div className="premium-profile-meta">
              <span className="premium-profile-meta-item">
                <Mail size={13.5} color="#B8972E" /> {citizenEmail}
              </span>
              <span className="premium-profile-meta-item">
                <Phone size={13.5} color="#B8972E" /> {activeUser?.mobile || '+91 98207 89012'}
              </span>
            </div>
          </div>
        </div>
        <span className="premium-profile-pill">
          Linked Citizen Profile
        </span>
      </div>

      <form onSubmit={handleBookingSubmit} style={{ marginTop: '8px' }}>
        {/* Selected Advocate Field */}
        <div className="premium-form-group">
          <div className="premium-form-label">
            <span className="premium-form-label-title">
              Selected Advocate <span className="premium-required-star">*</span>
            </span>
            <span className="premium-label-badge">
              {advocatesList.length} Active Advocates
            </span>
          </div>
          <select
            name="advocate"
            className="premium-form-control"
            value={selectedAdvocateForBooking}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedAdvocateForBooking(val);
              const slots = nyaySetuDataService.getAdvocateAvailableSlots(val, bookingDate);
              setAvailableSlots(slots);
              if (slots && slots.length > 0) {
                setSelectedTimeSlot(slots[0].time);
              } else {
                setSelectedTimeSlot('');
              }
            }}
          >
            {advocatesList.map((adv, idx) => (
              <option key={`${adv.id || adv.uid || adv.name}_${idx}`} value={adv.name}>
                {adv.name} • {adv.barEnrolment || 'Bar Council Verified'} • {adv.practiceArea || 'Litigation'} ({adv.courts || 'High Court'})
              </option>
            ))}
          </select>
        </div>

        {/* Two-Column Row on Desktop: Consultation Mode & Preferred Date */}
        <div className="premium-form-row">
          <div className="premium-form-group" style={{ margin: 0 }}>
            <div className="premium-form-label">
              <span className="premium-form-label-title">
                Consultation Mode <span className="premium-required-star">*</span>
              </span>
            </div>
            <select
              name="mode"
              className="premium-form-control"
              value={bookingMode}
              onChange={(e) => setBookingMode(e.target.value)}
            >
              <option value="Audio Call">Audio Call (30 Mins • ₹1,500)</option>
              <option value="In-Person Meeting">In-Person Meeting (60 Mins • ₹3,500)</option>
            </select>
          </div>

          <div className="premium-form-group" style={{ margin: 0 }}>
            <div className="premium-form-label">
              <span className="premium-form-label-title">
                Preferred Date <span className="premium-required-star">*</span>
              </span>
            </div>
            <input
              type="date"
              name="date"
              className="premium-form-control"
              required
              value={bookingDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setBookingDate(e.target.value)}
            />
          </div>
        </div>

        {/* Two-Column Row: Preferred Time Slot & Consultation Fee Summary */}
        <div className="premium-form-row">
          <div className="premium-form-group" style={{ margin: 0 }}>
            <div className="premium-form-label">
              <span className="premium-form-label-title">
                Preferred Time Slot (12-Hour AM/PM) <span className="premium-required-star">*</span>
              </span>
              <span className={availableSlots.length > 0 ? 'premium-slot-badge-available' : 'premium-slot-badge-booked'}>
                {availableSlots.length > 0
                  ? `✓ ${availableSlots.length} available slots`
                  : `✕ Fully booked on ${bookingDate}`}
              </span>
            </div>

            {availableSlots.length > 0 ? (
              <select
                name="time"
                className="premium-form-control"
                value={selectedTimeSlot}
                onChange={(e) => setSelectedTimeSlot(e.target.value)}
                required
              >
                {availableSlots.map((slot) => (
                  <option key={slot.id || slot.time} value={slot.time}>
                    {slot.label || slot.time}
                  </option>
                ))}
              </select>
            ) : (
              <div style={{
                height: '46px',
                padding: '0 14px',
                background: '#FEF2F2',
                border: '1.5px solid #FCA5A5',
                borderRadius: '10px',
                color: '#991B1B',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxSizing: 'border-box'
              }}>
                <span>⚠️</span>
                <span>No open slots on {bookingDate}. Choose another date above.</span>
              </div>
            )}
          </div>

          {/* Consultation Fee & Session Details */}
          <div className="premium-form-group" style={{ margin: 0 }}>
            <div className="premium-form-label">
              <span className="premium-form-label-title">
                Consultation Fee &amp; Session Summary
              </span>
              <span className="premium-label-badge">Pre-paid Session</span>
            </div>
            <div className="premium-fee-card">
              <div className="premium-fee-card-left">
                {bookingMode === 'Audio Call' ? (
                  <>
                    <Phone size={15} color="#D4AF37" />
                    <span>Audio Legal Advisory • 30 Mins</span>
                  </>
                ) : (
                  <>
                    <Scale size={15} color="#D4AF37" />
                    <span>In-Person Chamber Meeting • 60 Mins</span>
                  </>
                )}
              </div>
              <span className="premium-fee-pill">
                {bookingMode === 'Audio Call' ? '₹1,500' : '₹3,500'}
              </span>
            </div>
          </div>
        </div>

        {/* Brief Note / Matter Details */}
        <div className="premium-form-group">
          <div className="premium-form-label">
            <span className="premium-form-label-title">
              Brief Note / Matter Details <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>(Optional)</span>
            </span>
            <span className="premium-label-badge">Max 500 characters</span>
          </div>
          <textarea
            name="purpose"
            rows="3"
            className="premium-form-control"
            placeholder="Describe your dispute, property issue, financial grievance, or FIR question (optional)..."
            defaultValue="Initial legal consultation regarding dispute and drafting legal notice."
          />
        </div>

        {/* Attach Case Document / Legal Notice */}
        <div className="premium-form-group">
          <div className="premium-form-label">
            <span className="premium-form-label-title">
              Attach Case Document / Legal Notice <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>(Optional)</span>
            </span>
            <span className="premium-label-badge">
              PDF, DOC, DOCX, JPG, PNG up to 10MB
            </span>
          </div>
          <div className="premium-doc-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
              <div className="premium-doc-icon-wrap">
                <FileText size={22} color={attachedDoc ? '#16A34A' : '#0A192F'} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className={`premium-doc-title ${attachedDoc ? 'attached' : ''}`}>
                  {attachedDoc ? attachedDoc.name : 'No document attached'}
                </div>
                <div className="premium-doc-desc">
                  {attachedDoc
                    ? `${(attachedDoc.size / 1024).toFixed(1)} KB • Ready for counsel review`
                    : 'Attach agreement, FIR copy, or notice for counsel review prior to meeting'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              {attachedDoc && (
                <button
                  type="button"
                  onClick={() => setAttachedDoc(null)}
                  className="premium-doc-remove-btn"
                >
                  Remove
                </button>
              )}
              <label className="premium-doc-btn" style={{ margin: 0 }}>
                <Upload size={14} color="#D4AF37" />
                <span>{attachedDoc ? 'Change Document' : 'Attach Document'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  style={{ display: 'none' }}
                  onChange={handleFileAttachment}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Subtle, Clean Confidentiality Assurance */}
        <div className="premium-consult-assurance">
          <div className="premium-assurance-icon-badge">
            <Shield size={16} color="#D4AF37" />
          </div>
          <span>All consultations on NyaySetu are protected under Section 126 of the Indian Evidence Act / BSA 2023 &amp; end-to-end encrypted.</span>
        </div>

        {/* Action Buttons: Cancel & Confirm */}
        <div className="premium-form-actions">
          <button
            type="button"
            className="premium-btn-secondary"
            onClick={() => onNavigate && onNavigate('citizen-dashboard')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="premium-btn-primary"
            disabled={availableSlots.length === 0}
          >
            <CheckCircle2 size={18} color="#0A192F" strokeWidth={2.4} />
            <span>Confirm &amp; Send Consultation Request</span>
          </button>
        </div>
      </form>
    </div>
  );

  // CITIZEN CONSULTATION APPOINTMENTS VIEW
  const renderAppointments = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '14px', padding: 'clamp(14px, 3vw, 24px)', width: '100%', boxSizing: 'border-box', overflowX: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minWidth: 0, flex: '1 1 260px' }}>
          <button
            type="button"
            className="cases-back-btn"
            onClick={() => onNavigate && onNavigate('citizen-dashboard')}
            title="Back to Citizen Dashboard"
            aria-label="Back to Citizen Dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              cursor: 'pointer',
              color: '#0A192F',
              flexShrink: 0,
              marginTop: '2px',
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: 'clamp(1.12rem, 3vw, 1.3rem)', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px', lineHeight: 1.3 }}>
              <Calendar size={22} color="#D4AF37" style={{ flexShrink: 0 }} />
              <span>{currentLocale === 'mr' ? 'माझ्या कायदेशीर सल्लामसलत' : currentLocale === 'hi' ? 'मेरी परामर्श नियुक्तियां' : 'My Consultation Appointments'}</span>
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.86rem', color: '#64748B', lineHeight: 1.45 }}>
              Track booked consultations with advocates, review session timing, and connect for privileged 1-on-1 consultations.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="citizen-btn-primary"
            onClick={() => onNavigate && onNavigate('citizen-book-consultation')}
            style={{ whiteSpace: 'nowrap' }}
          >
            <Plus size={16} /> Book New Consultation
          </button>
        </div>
      </div>

      {consultations.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 20px', color: '#64748B' }}>
          <Calendar size={48} color="#CBD5E1" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ margin: '0 0 8px 0', color: '#0A192F', fontSize: '1.1rem' }}>No Consultations Booked Yet</h3>
          <p style={{ margin: '0 0 20px 0', fontSize: '0.88rem' }}>
            You have not booked any consultations yet. Find a verified advocate to schedule an initial advisory session.
          </p>
          <button
            className="citizen-btn-primary"
            onClick={() => onNavigate && onNavigate('citizen-find-advocate')}
          >
            <Scale size={16} /> Find Advocate
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {consultations.map((apt) => (
            <div key={apt.id} className="citizen-apt-card">
              <div className="citizen-apt-main">
                <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#0A192F', color: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {apt.mode?.includes('Person') ? <Scale size={22} /> : <Phone size={22} />}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                    <h4 style={{ margin: 0, fontSize: '1.08rem', color: '#0A192F', fontWeight: '700', lineHeight: 1.3 }}>
                      {apt.advocateName}
                    </h4>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.76rem',
                      fontWeight: '700',
                      padding: '3px 10px',
                      borderRadius: '20px',
                      background: apt.status === 'Scheduled' || apt.status === 'Approved' ? 'rgba(16, 185, 129, 0.15)' : apt.status === 'Rejected' || apt.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: apt.status === 'Scheduled' || apt.status === 'Approved' ? '#059669' : apt.status === 'Rejected' || apt.status === 'Cancelled' ? '#DC2626' : '#B45309',
                      maxWidth: '100%',
                      boxSizing: 'border-box',
                      lineHeight: 1.35,
                    }}>
                      ● Status: {apt.status === 'Scheduled' || apt.status === 'Approved' ? (currentLocale === 'mr' ? 'पुष्टी आणि मंजूर' : currentLocale === 'hi' ? 'पुष्टि एवं स्वीकृत' : 'Approved & Scheduled') : apt.status === 'Rejected' ? 'Rejected' : apt.status === 'Cancelled' ? 'Cancelled' : apt.status === 'Completed' ? 'Completed' : (currentLocale === 'mr' ? 'वकील पुनरावलोकनाधीन' : currentLocale === 'hi' ? 'अधिवक्ता समीक्षाधीन' : 'Pending Advocate Review')}
                    </span>
                  </div>

                  <p style={{ margin: '4px 0', fontSize: '0.88rem', color: '#1E293B', fontWeight: '500', lineHeight: 1.45 }}>
                    <strong>{apt.mode}</strong> • {apt.dateTime}
                  </p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: '#475569', lineHeight: 1.45, overflowWrap: 'anywhere' }}>
                    <strong style={{ color: '#1E293B' }}>Subject / Dispute:</strong> {apt.purpose}
                  </p>
                  <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '6px 14px', alignItems: 'center', fontSize: '0.8rem', color: '#64748B', lineHeight: 1.4 }}>
                    <span style={{ overflowWrap: 'anywhere' }}>Ref: <code style={{ fontSize: '0.78rem', color: '#334155', background: '#F1F5F9', padding: '1px 6px', borderRadius: '4px' }}>{apt.id}</code></span>
                    <span>Fee: <strong style={{ color: '#0A192F' }}>{apt.fee || '₹2,500'}</strong></span>
                    <span>Applicant: <strong style={{ color: '#0A192F' }}>{apt.clientName || citizenName}</strong></span>
                  </div>
                </div>
              </div>

              <div className="citizen-apt-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="citizen-btn-outline"
                  style={{ padding: '7px 12px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}
                  onClick={() => openCitizenAdvocateChat(apt)}
                >
                  <MessageSquare size={14} /> Message Counsel
                </button>
                {apt.status === 'Scheduled' || apt.status === 'Approved' ? (
                  <span style={{ fontSize: '0.84rem', color: '#059669', background: 'rgba(16, 185, 129, 0.12)', padding: '8px 14px', borderRadius: '8px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', boxSizing: 'border-box' }}>
                    <CheckCircle2 size={16} color="#059669" /> Consultation Confirmed
                  </span>
                ) : apt.status === 'Rejected' || apt.status === 'Cancelled' ? (
                  <span style={{ fontSize: '0.82rem', color: '#DC2626', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', padding: '8px 12px', borderRadius: '8px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', boxSizing: 'border-box' }}>
                    ✕ Request {apt.status}
                  </span>
                ) : apt.status === 'Completed' ? (
                  <span style={{ fontSize: '0.82rem', color: '#1E3A8A', background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '8px 12px', borderRadius: '8px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', boxSizing: 'border-box' }}>
                    <CheckCircle2 size={15} color="#2563EB" /> Consultation Completed
                  </span>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.82rem', color: '#B45309', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.25)', padding: '8px 12px', borderRadius: '8px', fontWeight: '600', boxSizing: 'border-box', textAlign: 'center' }}>
                    ⏳ Awaiting Advocate Confirmation
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Privilege Protection notice */}
      <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '14px 16px', borderRadius: '10px', marginTop: '20px', fontSize: '0.83rem', color: '#475569', lineHeight: 1.5 }}>
        🔒 <strong>Privilege Protection:</strong> All consultations on NyaySetu are protected under Section 126 of the Indian Evidence Act / BSA 2023. Consultation records and advisory documents are end-to-end encrypted.
      </div>
    </div>
  );

  // Subview routing
  let content;
  if (selectedMenu === 'citizen-find-advocate') {
    content = renderFindAdvocate();
  } else if (selectedMenu === 'citizen-book-consultation') {
    content = renderBookConsultation();
  } else if (selectedMenu === 'citizen-appointments') {
    content = renderAppointments();
  } else if (selectedMenu === 'citizen-rights') {
    content = renderKnowYourRights();
  } else if (selectedMenu === 'citizen-library') {
    content = renderLegalLibrary();
  } else if (selectedMenu === 'citizen-ai-assistant') {
    content = renderAiAssistant();
  } else if (selectedMenu === 'citizen-legal-aid') {
    content = renderLegalAid();
  } else if (selectedMenu === 'citizen-gov-services') {
    content = renderGovServices();
  } else if (selectedMenu === 'citizen-news') {
    content = renderLegalNews();
  } else if (selectedMenu === 'citizen-contacts') {
    content = renderContacts();
  } else if (selectedMenu === 'citizen-faqs') {
    content = renderFaqs();
  } else if (selectedMenu === 'citizen-profile' || selectedMenu === 'profile' || selectedMenu?.startsWith('profile-')) {
    content = renderProfile();
  } else {
    content = renderDashboard();
  }

  return (
    <div className="citizen-view-container">
      {content}

      {/* LEGAL AID MODAL */}
      {showAidFormModal && (
        <div className="client-modal-backdrop" onClick={() => setShowAidFormModal(false)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="client-modal-header">
              <h3>{t('legalAidFormTitle', 'Apply for Free Legal Aid (NALSA / DLSA)')}</h3>
              <button className="client-modal-close" onClick={() => setShowAidFormModal(false)}>
                ✕
              </button>
            </div>
            <div className="client-modal-body">
              <form onSubmit={handleLegalAidSubmit}>
                <div className="client-form-row">
                  <div className="client-form-group">
                    <label>{t('legalAidApplicantName', 'Applicant Full Name *')}</label>
                    <input
                      type="text"
                      name="applicantName"
                      className="client-form-input"
                      placeholder={t('legalAidNamePlaceholder', 'e.g. Aarav Deshmukh / Your Full Name')}
                      value={legalAidForm.applicantName}
                      onChange={(e) => handleLegalAidInputChange('applicantName', e.target.value)}
                      required
                    />
                  </div>
                  <div className="client-form-group">
                    <label>{t('legalAidMobileNumber', 'Mobile Number (10 Digits) *')}</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={10}
                      name="applicantMobile"
                      onKeyDown={blockNonNumericKeys}
                      className="client-form-input"
                      placeholder={t('legalAidMobilePlaceholder', 'e.g. 9820789012')}
                      value={legalAidForm.applicantMobile}
                      onChange={(e) => {
                        handleLegalAidInputChange('applicantMobile', sanitizeMobileInput(e.target.value));
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="client-form-row">
                  <div className="client-form-group">
                    <label>{t('legalAidDistrictState', 'District & State *')}</label>
                    <input
                      type="text"
                      name="district"
                      className="client-form-input"
                      placeholder={t('legalAidDistrictPlaceholder', 'e.g. Nashik, Maharashtra')}
                      value={legalAidForm.district}
                      onChange={(e) => handleLegalAidInputChange('district', e.target.value)}
                      required
                    />
                  </div>
                  <div className="client-form-group">
                    <label>{t('legalAidEligibilityCategory', 'Eligibility Category *')}</label>
                    <select
                      name="category"
                      className="client-form-select"
                      value={legalAidForm.category}
                      onChange={(e) => handleLegalAidInputChange('category', e.target.value)}
                    >
                      <option value="Victim Legal Assistance">{t('legalAidCatVictim', 'Victim Legal Assistance')}</option>
                      <option value="Woman / Child (Under DV Act / BNSS)">{t('legalAidCatWomanChild', 'Woman / Child (Under DV Act / BNSS)')}</option>
                      <option value="Senior Citizen Welfare (Pro Bono)">{t('legalAidCatSenior', 'Senior Citizen Welfare (Pro Bono)')}</option>
                      <option value="SC / ST Legal Defense">{t('legalAidCatScSt', 'SC / ST Legal Defense')}</option>
                      <option value="Low Income Citizen (Below ₹3 Lakhs)">{t('legalAidCatLowIncome', 'Low Income Citizen (Below ₹3 Lakhs)')}</option>
                    </select>
                  </div>
                </div>

                <div className="client-form-group">
                  <label>{t('legalAidAnnualIncome', 'Annual Family Income *')}</label>
                  <select
                    name="annualIncome"
                    className="client-form-select"
                    value={legalAidForm.annualIncome}
                    onChange={(e) => handleLegalAidInputChange('annualIncome', e.target.value)}
                  >
                    <option value="Below ₹1.5 Lakhs">{t('legalAidIncomeBelow15L', 'Below ₹1.5 Lakhs (100% Free Legal Aid)')}</option>
                    <option value="₹1.5 Lakhs to ₹3.0 Lakhs">{t('legalAidIncome15Lto3L', '₹1.5 Lakhs to ₹3.0 Lakhs')}</option>
                  </select>
                </div>

                <div className="client-form-group">
                  <label>{t('legalAidDisputeSummary', 'Brief Summary of Dispute / Legal Aid Required *')}</label>
                  <textarea
                    name="caseSummary"
                    rows="3"
                    className="client-form-textarea"
                    placeholder={t('legalAidSummaryPlaceholder', 'Explain your legal matter, court or police station details in brief...')}
                    required
                    value={legalAidForm.caseSummary}
                    onChange={(e) => handleLegalAidInputChange('caseSummary', e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="client-btn-secondary" style={{ color: '#0A192F' }} onClick={() => setShowAidFormModal(false)}>
                    {t('cancel', 'Cancel')}
                  </button>
                  <button type="submit" className="citizen-btn-primary">
                    {t('legalAidSubmitBtn', 'Submit to District Legal Services Authority')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {/* BOOK CONSULTATION MODAL */}
      {showBookModal && (
        <div className="client-modal-backdrop" onClick={() => setShowBookModal(false)}>
          <div
            className="client-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '680px',
              width: '95%',
              borderRadius: '16px',
              border: '1.5px solid rgba(212, 175, 55, 0.35)',
              boxShadow: '0 20px 48px rgba(6, 19, 37, 0.28)',
              backgroundColor: '#FFFFFF',
              overflow: 'visible',
            }}
          >
            {/* Modal Header */}
            <div
              className="client-modal-header"
              style={{
                backgroundColor: '#FAF8F5',
                borderBottom: '1.5px solid #F1EAD9',
                padding: '18px 24px',
                borderTopLeftRadius: '16px',
                borderTopRightRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, color: '#0A192F', fontSize: '18px', fontWeight: 800 }}>
                <Calendar size={22} color="#D4AF37" strokeWidth={2.4} />
                <span>{t('consultationModalTitle', 'Schedule 1-on-1 Legal Consultation')}</span>
              </h3>
              <button
                type="button"
                className="client-modal-close"
                onClick={() => setShowBookModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '20px',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="client-modal-body" style={{ padding: '24px' }}>
              {/* Profile Chip */}
              <div
                style={{
                  background: '#F0F9FF',
                  border: '1px solid #BAE6FD',
                  borderRadius: '10px',
                  padding: '10px 16px',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <div style={{ fontSize: '13.5px', color: '#0A192F', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <User size={16} color="#0284C7" />
                  <span>{citizenName}</span>
                  <span style={{ color: '#0284C7', fontWeight: 600 }}>• {citizenEmail}</span>
                </div>
                <span style={{ fontSize: '11.5px', background: '#DCFCE7', color: '#15803D', padding: '3px 10px', borderRadius: '6px', fontWeight: 700, border: '1px solid #BBF7D0' }}>
                  ✓ Profile Linked
                </span>
              </div>

              <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <input type="hidden" name="advocate" value={selectedAdvocateForBooking} />

                {/* SEARCHABLE ADVOCATE DROPDOWN */}
                <div className="client-form-group" style={{ margin: 0, position: 'relative' }} ref={advocateSelectRef}>
                  <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>{t('selectedAdvocateLabel', 'Select Advocate *')}</span>
                    <span style={{ fontSize: '11.5px', color: '#B45309', fontWeight: 600, background: '#FEF3C7', padding: '2px 8px', borderRadius: '4px' }}>
                      {advocatesList.length} Active Advocates
                    </span>
                  </label>

                  <div className="searchable-advocate-container">
                    {/* Trigger Button */}
                    <div
                      className={`searchable-advocate-trigger ${advocateDropdownOpen ? 'active' : ''}`}
                      onClick={() => setAdvocateDropdownOpen(!advocateDropdownOpen)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 16px',
                        background: '#FFFFFF',
                        border: advocateDropdownOpen ? '1.5px solid #D4AF37' : '1.5px solid #CBD5E1',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        boxShadow: advocateDropdownOpen ? '0 0 0 3px rgba(212, 175, 55, 0.18)' : 'none',
                        transition: 'all 0.2s ease',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: '#0A192F',
                          color: '#D4AF37',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          border: '1px solid #D4AF37',
                        }}>
                          <Scale size={18} color="#D4AF37" />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 800, fontSize: '14.5px', color: '#0A192F' }}>
                              {selectedAdvObj?.name || selectedAdvocateForBooking || 'Select Registered Advocate'}
                            </span>
                            {selectedAdvObj?.barEnrolment && (
                              <span style={{
                                fontSize: '11px',
                                fontWeight: 700,
                                color: '#92400E',
                                backgroundColor: '#FEF3C7',
                                padding: '1px 8px',
                                borderRadius: '4px',
                                border: '1px solid #FDE68A',
                              }}>
                                {selectedAdvObj.barEnrolment}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                            <strong style={{ color: '#334155' }}>{selectedAdvObj?.practiceArea || 'Litigation'}</strong>
                            {selectedAdvObj?.courts ? ` • ${selectedAdvObj.courts}` : ''}
                          </div>
                        </div>
                      </div>
                      <ChevronDown
                        size={18}
                        color="#64748B"
                        style={{
                          transform: advocateDropdownOpen ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.2s ease',
                          flexShrink: 0,
                          marginLeft: '10px',
                        }}
                      />
                    </div>

                    {/* Dropdown Menu */}
                    {advocateDropdownOpen && (
                      <div
                        className="searchable-advocate-menu"
                        style={{
                          position: 'absolute',
                          top: 'calc(100% + 6px)',
                          left: 0,
                          right: 0,
                          background: '#FFFFFF',
                          border: '1.5px solid rgba(212, 175, 55, 0.4)',
                          borderRadius: '12px',
                          boxShadow: '0 14px 34px rgba(6, 19, 37, 0.24)',
                          zIndex: 1000,
                          maxHeight: '290px',
                          overflowY: 'auto',
                          boxSizing: 'border-box',
                        }}
                      >
                        {/* Search Input Box */}
                        <div
                          style={{
                            padding: '10px 14px',
                            borderBottom: '1px solid #E2E8F0',
                            position: 'sticky',
                            top: 0,
                            background: '#FFFFFF',
                            zIndex: 2,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <Search size={16} color="#64748B" style={{ flexShrink: 0 }} />
                          <input
                            type="text"
                            placeholder="Type to search advocate by name, enrolment no, or practice area..."
                            value={advocateFilterQuery}
                            onChange={(e) => setAdvocateFilterQuery(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                            style={{
                              width: '100%',
                              border: 'none',
                              outline: 'none',
                              fontSize: '13.5px',
                              color: '#0A192F',
                              background: 'transparent',
                            }}
                          />
                          {advocateFilterQuery && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAdvocateFilterQuery('');
                              }}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: '2px' }}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>

                        {/* Advocate List */}
                        <div style={{ maxHeight: '230px', overflowY: 'auto' }}>
                          {filteredAdvocates.length === 0 ? (
                            <div style={{ padding: '20px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                              No active advocates match "{advocateFilterQuery}".
                            </div>
                          ) : (
                            filteredAdvocates.map((adv) => {
                              const isSelected = selectedAdvocateForBooking === adv.name;
                              return (
                                <div
                                  key={adv.id || adv.email || adv.name}
                                  className={`searchable-advocate-item ${isSelected ? 'selected' : ''}`}
                                  onClick={() => {
                                    setSelectedAdvocateForBooking(adv.name);
                                    setAdvocateDropdownOpen(false);
                                    setAdvocateFilterQuery('');
                                  }}
                                  style={{
                                    padding: '11px 14px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '12px',
                                    backgroundColor: isSelected ? '#FEF9E7' : '#FFFFFF',
                                    borderLeft: isSelected ? '3px solid #D4AF37' : '3px solid transparent',
                                    borderBottom: '1px solid #F1F5F9',
                                    transition: 'background-color 0.15s ease',
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                                    <div style={{
                                      width: '36px',
                                      height: '36px',
                                      borderRadius: '50%',
                                      backgroundColor: isSelected ? '#0A192F' : '#F8FAFC',
                                      color: isSelected ? '#D4AF37' : '#0A192F',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontWeight: 700,
                                      fontSize: '13px',
                                      flexShrink: 0,
                                      border: isSelected ? '1.5px solid #D4AF37' : '1px solid #E2E8F0',
                                    }}>
                                      <Scale size={16} color={isSelected ? '#D4AF37' : '#0A192F'} />
                                    </div>
                                    <div style={{ minWidth: 0, flex: 1 }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                        <span style={{ fontWeight: 700, fontSize: '14px', color: '#0A192F' }}>
                                          {adv.name}
                                        </span>
                                        {adv.barEnrolment && (
                                          <span style={{
                                            fontSize: '11px',
                                            fontWeight: 700,
                                            color: '#92400E',
                                            backgroundColor: '#FEF3C7',
                                            padding: '1px 6px',
                                            borderRadius: '4px',
                                            border: '1px solid #FDE68A',
                                          }}>
                                            {adv.barEnrolment}
                                          </span>
                                        )}
                                        {adv.isVerified !== false && (
                                          <span style={{
                                            fontSize: '10.5px',
                                            fontWeight: 600,
                                            color: '#059669',
                                            backgroundColor: '#ECFDF5',
                                            padding: '1px 6px',
                                            borderRadius: '4px',
                                          }}>
                                            ✓ Verified
                                          </span>
                                        )}
                                      </div>
                                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        <span style={{ fontWeight: 600, color: '#334155' }}>{adv.practiceArea || 'General Legal Practice'}</span>
                                        {adv.courts && <span> • {adv.courts}</span>}
                                      </div>
                                    </div>
                                  </div>
                                  {isSelected && (
                                    <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0 }} />
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ROW: Consultation Mode & Preferred Date */}
                <div className="client-form-row" style={{ margin: 0, gap: '14px' }}>
                  {/* Consultation Mode */}
                  <div className="client-form-group" style={{ margin: 0 }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px', display: 'block' }}>
                      {t('consultationModeLabel', 'Consultation Mode *')}
                    </label>
                    <select
                      name="mode"
                      className="client-form-select"
                      value={bookingMode}
                      onChange={(e) => setBookingMode(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '10px',
                        border: '1.5px solid #CBD5E1',
                        fontSize: '14px',
                        color: '#0A192F',
                        fontWeight: 600,
                        background: '#FFFFFF',
                        outline: 'none',
                        cursor: 'pointer',
                        boxSizing: 'border-box',
                      }}
                    >
                      <option value="Audio Call">{t('modeAudioCall', 'Audio Call (30 Mins • ₹1,500)')}</option>
                      <option value="In-Person Meeting">{t('modeInPerson', 'In-Person Meeting (60 Mins • ₹3,500)')}</option>
                    </select>
                  </div>

                  {/* Preferred Date */}
                  <div className="client-form-group" style={{ margin: 0 }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px', display: 'block' }}>
                      {t('preferredDateLabel', 'Preferred Date *')}
                    </label>
                    <input
                      type="date"
                      name="date"
                      className="client-form-input"
                      required
                      value={bookingDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setBookingDate(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '10px',
                        border: '1.5px solid #CBD5E1',
                        fontSize: '14px',
                        color: '#0A192F',
                        fontWeight: 600,
                        background: '#FFFFFF',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                {/* Consultation Mode Helper Pill */}
                <div style={{
                  fontSize: '12px',
                  color: '#0A192F',
                  background: '#FAF8F5',
                  padding: '7px 12px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '-6px',
                }}>
                  {bookingMode === 'Audio Call' ? (
                    <>
                      <Phone size={15} color="#D4AF37" />
                      <span><strong>Audio Call:</strong> 30 Mins • ₹1,500 (Direct telephonic advisory)</span>
                    </>
                  ) : (
                    <>
                      <Scale size={15} color="#D4AF37" />
                      <span><strong>In-Person Meeting:</strong> 60 Mins • ₹3,500 (Court chambers / complex)</span>
                    </>
                  )}
                </div>

                {/* Preferred Time Slot */}
                <div className="client-form-group" style={{ margin: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                      {t('preferredTimeSlotLabel', 'Preferred Time Slot (12-Hour AM/PM) *')}
                    </label>
                    <span style={{
                      fontSize: '12px',
                      color: availableSlots.length > 0 ? '#15803D' : '#DC2626',
                      fontWeight: 700,
                      backgroundColor: availableSlots.length > 0 ? '#DCFCE7' : '#FEE2E2',
                      padding: '2px 8px',
                      borderRadius: '6px',
                    }}>
                      {availableSlots.length > 0 ? `✓ ${availableSlots.length} available slots` : '✕ Fully booked on this date'}
                    </span>
                  </div>
                  {availableSlots.length > 0 ? (
                    <select
                      name="time"
                      className="client-form-select"
                      value={selectedTimeSlot}
                      onChange={(e) => setSelectedTimeSlot(e.target.value)}
                      required
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '10px',
                        border: '1.5px solid #D4AF37',
                        fontSize: '14px',
                        color: '#0A192F',
                        fontWeight: 600,
                        background: '#FFFFFF',
                        outline: 'none',
                        cursor: 'pointer',
                        boxSizing: 'border-box',
                      }}
                    >
                      {availableSlots.map((slot) => (
                        <option key={slot.id || slot.time} value={slot.time}>
                          {slot.label || slot.time}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div style={{
                      padding: '10px 14px',
                      background: '#FEF2F2',
                      border: '1px solid #FCA5A5',
                      borderRadius: '8px',
                      color: '#991B1B',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}>
                      <span>⚠️</span>
                      <span>No slots available for {selectedAdvocateForBooking} on {bookingDate}. Please pick another date above.</span>
                    </div>
                  )}
                </div>

                {/* Brief Note / Dispute Summary (OPTIONAL) */}
                <div className="client-form-group" style={{ margin: 0 }}>
                  <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px', display: 'block' }}>
                    {t('disputeMatterSummaryLabel', 'Brief Note / Matter Details (Optional)')}
                  </label>
                  <textarea
                    name="purpose"
                    rows="3"
                    className="client-form-textarea"
                    placeholder={t('consultationSummaryPlaceholder', 'Brief description of consultation request, dispute background or questions (optional)...')}
                    defaultValue="Legal consultation regarding advice before filing court case."
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '14px',
                      color: '#0A192F',
                      lineHeight: '1.5',
                      background: '#FFFFFF',
                      outline: 'none',
                      resize: 'vertical',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Optional Document Attachment */}
                <div className="client-form-group" style={{ margin: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                      {t('attachDocOptionalLabel', 'Attach Document / Notice (Optional)')}
                    </label>
                    <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>Up to 10MB</span>
                  </div>
                  <div style={{
                    border: '1.5px dashed #CBD5E1',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    background: attachedDoc ? '#F0FDF4' : '#F8FAFC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    boxSizing: 'border-box',
                  }}>
                    <span style={{ fontSize: '13px', color: attachedDoc ? '#15803D' : '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '340px' }}>
                      {attachedDoc ? `📎 ${attachedDoc.name}` : t('noDocAttached', 'No document attached')}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      {attachedDoc && (
                        <button
                          type="button"
                          onClick={() => setAttachedDoc(null)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#DC2626',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: '4px',
                          }}
                        >
                          Remove
                        </button>
                      )}
                      <label style={{
                        background: '#0A192F',
                        color: '#F3E5AB',
                        border: '1px solid #D4AF37',
                        borderRadius: '6px',
                        padding: '6px 14px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        margin: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 6px rgba(10, 25, 47, 0.2)',
                      }}>
                        <Upload size={14} color="#D4AF37" />
                        <span>{t('browseFiles', 'Browse')}</span>
                        <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={handleFileAttachment} />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="client-btn-secondary"
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#0A192F',
                      border: '1.5px solid #CBD5E1',
                      padding: '11px 22px',
                      borderRadius: '10px',
                      fontWeight: 600,
                      fontSize: '14px',
                      cursor: 'pointer',
                      minWidth: '100px',
                    }}
                    onClick={() => setShowBookModal(false)}
                  >
                    {t('cancel', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    className="citizen-btn-primary"
                    disabled={availableSlots.length === 0}
                    style={{
                      background: 'linear-gradient(135deg, #D4AF37 0%, #B8972E 100%)',
                      color: '#0A192F',
                      border: 'none',
                      padding: '11px 24px',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '14.5px',
                      cursor: availableSlots.length === 0 ? 'not-allowed' : 'pointer',
                      opacity: availableSlots.length === 0 ? 0.6 : 1,
                      boxShadow: '0 4px 14px rgba(212, 175, 55, 0.35)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <CheckCircle2 size={17} color="#0A192F" strokeWidth={2.4} />
                    <span>{t('confirmBookConsultation', 'Confirm & Book Consultation')}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CONSULTATION BOOKING SUCCESS POPUP MODAL */}
      {bookingSuccessData && (
        <div
          className="client-modal-backdrop"
          onClick={() => setBookingSuccessData(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(10, 25, 47, 0.72)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
        >
          <div
            className="client-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '540px',
              width: '100%',
              padding: '36px 28px',
              boxShadow: '0 25px 60px -15px rgba(10, 25, 47, 0.35)',
              textAlign: 'center',
              position: 'relative',
              animation: 'clientModalScale 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              border: '1.5px solid rgba(34, 197, 94, 0.35)',
            }}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setBookingSuccessData(null)}
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: '#F1F5F9',
                border: 'none',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748B',
                transition: 'all 0.15s ease',
              }}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            {/* Green Success Icon Circle */}
            <div
              style={{
                width: '76px',
                height: '76px',
                borderRadius: '50%',
                backgroundColor: '#DCFCE7',
                border: '3px solid #22C55E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 18px',
                boxShadow: '0 10px 25px -5px rgba(34, 197, 94, 0.35)',
              }}
            >
              <CheckCircle2 size={44} color="#16A34A" strokeWidth={2.6} />
            </div>

            {/* Heading */}
            <h3
              style={{
                fontSize: '1.45rem',
                fontWeight: 800,
                color: '#0A192F',
                margin: '0 0 8px 0',
                letterSpacing: '-0.02em',
              }}
            >
              {t('consultationSuccessTitle', 'Consultation Booked Successfully!')}
            </h3>

            {/* Message */}
            <p
              style={{
                fontSize: '0.92rem',
                color: '#475569',
                lineHeight: '1.55',
                margin: '0 0 22px 0',
              }}
            >
              {t('consultationSuccessDesc', 'Your legal consultation request has been securely submitted and linked with your selected advocate.')}
            </p>

            {/* Booking Summary Card */}
            <div
              style={{
                background: '#F8FAFC',
                border: '1.5px solid #E2E8F0',
                borderRadius: '14px',
                padding: '16px 20px',
                textAlign: 'left',
                marginBottom: '26px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  fontSize: '0.88rem',
                }}
              >
                {/* Advocate Name */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '12px',
                    paddingBottom: '10px',
                    borderBottom: '1px solid #E2E8F0',
                  }}
                >
                  <span style={{ color: '#64748B', fontWeight: 600, minWidth: '130px' }}>
                    {t('selectedAdvocateLabel', 'Selected Advocate').replace('*', '').trim()}
                  </span>
                  <span
                    style={{
                      color: '#0A192F',
                      fontWeight: 700,
                      textAlign: 'right',
                    }}
                  >
                    {bookingSuccessData.advocateName}
                  </span>
                </div>

                {/* Consultation Mode */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    paddingBottom: '10px',
                    borderBottom: '1px solid #E2E8F0',
                  }}
                >
                  <span style={{ color: '#64748B', fontWeight: 600 }}>
                    {t('consultationModeLabel', 'Consultation Mode').replace('*', '').trim()}
                  </span>
                  <span
                    style={{
                      color: '#0A192F',
                      fontWeight: 700,
                      textAlign: 'right',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    {bookingSuccessData.mode?.includes('Person') ? <Scale size={15} color="#D4AF37" /> : <Phone size={15} color="#D4AF37" />}
                    {bookingSuccessData.mode}
                  </span>
                </div>

                {/* Preferred Date & Time */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    paddingBottom: '10px',
                    borderBottom: '1px solid #E2E8F0',
                  }}
                >
                  <span style={{ color: '#64748B', fontWeight: 600 }}>
                    Date &amp; Time Slot
                  </span>
                  <span
                    style={{
                      color: '#0A192F',
                      fontWeight: 700,
                      textAlign: 'right',
                    }}
                  >
                    {bookingSuccessData.date} • {bookingSuccessData.time}
                  </span>
                </div>

                {/* Consultation Fee */}
                {bookingSuccessData.fee && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      paddingBottom: '10px',
                      borderBottom: '1px solid #E2E8F0',
                    }}
                  >
                    <span style={{ color: '#64748B', fontWeight: 600 }}>
                      Consultation Fee
                    </span>
                    <span
                      style={{
                        color: '#0A192F',
                        fontWeight: 700,
                        textAlign: 'right',
                      }}
                    >
                      {bookingSuccessData.fee}
                    </span>
                  </div>
                )}

                {/* Status Badge */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <span style={{ color: '#64748B', fontWeight: 600 }}>
                    Status
                  </span>
                  <span
                    style={{
                      color: '#15803D',
                      backgroundColor: '#DCFCE7',
                      border: '1px solid #86EFAC',
                      padding: '3px 12px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <CheckCircle2 size={13} color="#15803D" />
                    {bookingSuccessData.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div
              style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="citizen-btn-primary"
                onClick={() => {
                  setBookingSuccessData(null);
                  if (onNavigate) {
                    onNavigate('citizen-appointments');
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg, #D4AF37 0%, #B8972E 100%)',
                  color: '#0A192F',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  padding: '11px 22px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(212, 175, 55, 0.35)',
                }}
              >
                <Calendar size={16} />
                <span>{t('viewMyAppointmentsBtn', 'View My Appointments')}</span>
              </button>

              <button
                type="button"
                className="client-btn-secondary"
                onClick={() => {
                  setBookingSuccessData(null);
                  if (onNavigate) {
                    onNavigate('citizen-dashboard');
                  }
                }}
                style={{
                  padding: '11px 20px',
                  fontSize: '0.92rem',
                  fontWeight: 600,
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#0A192F',
                  cursor: 'pointer',
                }}
              >
                {t('backToDashboardBtn', 'Back to Dashboard')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADVOCATE PROFILE MODAL */}
      {showAdvocateProfileModal && (
        <div className="client-modal-backdrop" onClick={() => setShowAdvocateProfileModal(null)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="client-modal-header">
              <h3>Advocate Profile</h3>
              <button className="client-modal-close" onClick={() => setShowAdvocateProfileModal(null)}>
                ✕
              </button>
            </div>
            <div className="client-modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                <div
                  className="advocate-avatar"
                  style={{
                    width: '60px',
                    height: '60px',
                    fontSize: '1.4rem',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #1E3A68 0%, #0D2342 100%)',
                    color: '#D4AF37',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid rgba(212, 175, 55, 0.5)',
                    flexShrink: 0
                  }}
                >
                  {(showAdvocateProfileModal.name || 'Advocate')
                    .replace(/^(adv\.|advocate)\s*/i, '')
                    .trim()
                    .charAt(0)
                    .toUpperCase() || 'A'}
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', fontWeight: 700, color: '#0A192F' }}>
                    {showAdvocateProfileModal.name}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: '#475569', fontFamily: 'monospace', fontWeight: 500 }}>
                    Bar Council Enrolment: {showAdvocateProfileModal.barEnrolment?.trim() ? showAdvocateProfileModal.barEnrolment : 'Not specified'}
                  </div>
                  <div
                    className="advocate-badge"
                    style={{
                      marginTop: '6px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: 'rgba(34, 197, 94, 0.18)',
                      color: '#15803D',
                      border: '1px solid rgba(74, 222, 128, 0.35)',
                      fontSize: '12px',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: '12px'
                    }}
                  >
                    <CheckCircle2 size={13} color="#15803D" /> Active & Verified Counsel
                  </div>
                </div>
              </div>

              <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '16px', borderRadius: '10px', fontSize: '0.9rem', lineHeight: '1.7', marginBottom: '20px', color: '#0A192F' }}>
                <div><strong style={{ color: '#0A192F' }}>Practice Areas:</strong> <span style={{ color: '#1E293B' }}>{showAdvocateProfileModal.practiceArea?.trim() || 'Not specified'}</span></div>
                <div><strong style={{ color: '#0A192F' }}>Courts of Practice:</strong> <span style={{ color: '#1E293B' }}>{showAdvocateProfileModal.courts?.trim() || 'Not specified'}</span></div>
                <div><strong style={{ color: '#0A192F' }}>Professional Experience:</strong> <span style={{ color: '#1E293B' }}>{showAdvocateProfileModal.experience?.trim() || 'Not specified'}</span></div>
                <div><strong style={{ color: '#0A192F' }}>Jurisdiction / District:</strong> <span style={{ color: '#1E293B' }}>{[showAdvocateProfileModal.district, showAdvocateProfileModal.state].filter(Boolean).join(', ') || 'Not specified'}</span></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="citizen-btn-outline"
                  onClick={() => {
                    const targetAdv = showAdvocateProfileModal;
                    setShowAdvocateProfileModal(null);
                    openCitizenAdvocateChat(targetAdv);
                  }}
                >
                  <MessageSquare size={16} /> Message Advocate
                </button>
                <button
                  className="citizen-btn-primary"
                  onClick={() => {
                    setSelectedAdvocateForBooking(showAdvocateProfileModal.name);
                    setShowAdvocateProfileModal(null);
                    setShowBookModal(true);
                  }}
                >
                  <Calendar size={16} /> Book Consultation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CITIZEN <-> ADVOCATE DIRECT MESSAGE MODAL                 */}
      {/* ========================================================= */}
      {chatAdvocatePartner && (
        <div className="client-modal-backdrop" onClick={() => setChatAdvocatePartner(null)}>
          <div
            className="client-modal-card"
            style={{ maxWidth: '540px', width: '94%', padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: '85vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="client-modal-header" style={{ background: '#0A192F', color: '#FFFFFF', padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Scale size={20} color="#D4AF37" />
                <div>
                  <h3 style={{ margin: 0, color: '#FFFFFF', fontSize: '1.05rem' }}>{chatAdvocatePartner.advocateName}</h3>
                  <span style={{ fontSize: '0.76rem', color: '#CBD5E1' }}>
                    Privileged Direct Message • {chatAdvocatePartner.caseNumber || 'Consultation'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="client-modal-close"
                style={{ color: '#FFFFFF' }}
                onClick={() => setChatAdvocatePartner(null)}
              >
                ✕
              </button>
            </div>

            <div
              ref={citizenChatScrollRef}
              style={{
                flex: 1,
                minHeight: '260px',
                maxHeight: '400px',
                overflowY: 'auto',
                padding: '16px',
                background: '#F8FAFC',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              {citizenChatMessages.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#64748B', padding: '40px 16px', fontSize: '0.88rem' }}>
                  No messages yet. Send an inquiry or consultation question to {chatAdvocatePartner.advocateName}.
                </div>
              ) : (
                citizenChatMessages.map((msg) => {
                  const isMine =
                    msg.senderRole === 'citizen' ||
                    msg.senderRole === 'client' ||
                    (citizenEmail && (msg.senderEmail || '').toLowerCase().trim() === citizenEmail.toLowerCase().trim()) ||
                    (citizenUid && msg.senderUid === citizenUid);
                  return (
                    <div
                      key={msg.id}
                      style={{
                        alignSelf: isMine ? 'flex-end' : 'flex-start',
                        maxWidth: '80%',
                        background: isMine ? '#0A192F' : '#FFFFFF',
                        color: isMine ? '#FFFFFF' : '#0A192F',
                        border: isMine ? 'none' : '1px solid #E2E8F0',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        fontSize: '0.88rem',
                        boxShadow: '0 1px 3px rgba(10, 25, 47, 0.08)',
                      }}
                    >
                      <div style={{ fontSize: '0.72rem', opacity: 0.78, marginBottom: '4px', fontWeight: 600 }}>
                        {isMine ? 'You' : chatAdvocatePartner.advocateName}
                      </div>
                      <div style={{ lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                      <div style={{ fontSize: '0.7rem', opacity: 0.7, marginTop: '4px', textAlign: 'right' }}>
                        {msg.timestamp || 'Just now'}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSendCitizenAdvocateMessage}
              style={{
                display: 'flex',
                gap: '8px',
                padding: '12px 16px',
                borderTop: '1px solid #E2E8F0',
                background: '#FFFFFF',
              }}
            >
              <input
                type="text"
                className="client-form-input"
                style={{ flex: 1, margin: 0 }}
                placeholder={`Write your message to ${chatAdvocatePartner.advocateName}...`}
                value={citizenChatInput}
                onChange={(e) => setCitizenChatInput(e.target.value)}
                disabled={isSendingCitizenMsg}
              />
              <button
                type="submit"
                className="citizen-btn-primary"
                style={{ padding: '8px 16px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                disabled={isSendingCitizenMsg || !citizenChatInput.trim()}
              >
                <Send size={15} />
                <span>{isSendingCitizenMsg ? 'Sending...' : 'Send'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
