import React, { useState, useEffect, useRef } from 'react';
import '../../styles/ClientDashboard.css';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../localization/LanguageContext';
import nyaySetuDataService, { DATA_CHANGE_EVENT, deduplicateMessages, buildCanonicalConversationId } from '../../services/nyaySetuDataService';
import ProfileRedesignedView from '../profile/ProfileRedesignedView';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import {
  Briefcase,
  Calendar,
  Clock,
  FileText,
  Search,
  Filter,
  CreditCard,
  MessageSquare,
  Bell,
  User,
  Shield,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Download,
  Upload,
  Plus,
  Send,
  ChevronRight,
  Gavel,
  X,
  Award,
  DollarSign,
  Scale,
  Printer,
  Paperclip,
  Check,
  CheckCheck,
  File,
  ArrowLeft,
  Menu,
  ChevronDown,
  Image as ImageIcon,
  Receipt,
} from 'lucide-react';

export default function ClientDashboardView({
  selectedMenu = 'client-dashboard',
  onNavigate,
  showToast = () => {},
  currentUser = null,
  onOpenMobileMenu = null,
}) {
  const { user: authUser, updateUserProfile } = useAuth();
  const user = currentUser || authUser;
  const { t } = useLanguage();

  // Active client identifier (logged-in client user or default demo account)
  const isDefaultDemoClient = !user || user.email === 'sunil.patil@vardhaman.in';
  const clientEmail = user?.email || 'sunil.patil@vardhaman.in';
  const clientName = user?.name || 'Sunil Patil';

  // Real-time State
  const [cases, setCases] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // UI Interactive States
  const [selectedCaseDetail, setSelectedCaseDetail] = useState(null);
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState(null);
  const [advocatesList, setAdvocatesList] = useState(() => nyaySetuDataService.getAdvocates());
  const [selectedAdvocateForBooking, setSelectedAdvocateForBooking] = useState(() => {
    const list = nyaySetuDataService.getAdvocates();
    return list?.[0]?.name || 'Adv. Rajeshwar Rao';
  });
  const [advocateDropdownOpen, setAdvocateDropdownOpen] = useState(false);
  const [advocateFilterQuery, setAdvocateFilterQuery] = useState('');
  const advocateSelectRef = useRef(null);
  const [showUploadDocModal, setShowUploadDocModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(null);
  const [selectedReceiptModal, setSelectedReceiptModal] = useState(null);
  const [showAdvocateProfileModal, setShowAdvocateProfileModal] = useState(null);
  const [selectedNoticeForPreview, setSelectedNoticeForPreview] = useState(null);
  const [isGeneratingClientNoticePdf, setIsGeneratingClientNoticePdf] = useState(false);

  const handleDownloadClientNoticeDirectly = async (noticeDoc) => {
    if (!noticeDoc) return;
    try {
      const pdfUrl = noticeDoc.pdfUrl || noticeDoc.fileUrl || noticeDoc.fileURL || '';
      if (pdfUrl && pdfUrl.startsWith('http')) {
        await nyaySetuDataService.downloadDocumentFile(noticeDoc);
        showToast(`✅ Legal Notice PDF downloaded.`);
        return;
      }
      // Generate clean PDF directly if binary wasn't uploaded to cloud Storage
      const cleanRef = (noticeDoc.refNo || noticeDoc.caseNumber || noticeDoc.id || 'NYAY_LN_2026').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `Statutory_Legal_Notice_${cleanRef}.pdf`;
      const advHeading = (noticeDoc.advocateName || 'ADVOCATE').toUpperCase();
      const bodyText = noticeDoc.draftContent || [
        `LEGAL DEMAND NOTICE - ${String(noticeDoc.category || noticeDoc.noticeClassification || 'STATUTORY NOTICE').toUpperCase()}`,
        `REF NO: ${noticeDoc.refNo || cleanRef}`,
        `DATE: ${noticeDoc.date || ''}`,
        `ADVOCATE: ${noticeDoc.advocateName || ''}`,
        `CLIENT: ${noticeDoc.clientName || ''}`,
        `OPPONENT: ${noticeDoc.opponentName || ''}`,
        `CLAIM AMOUNT: ${noticeDoc.claimAmount || ''} | CURE PERIOD: ${noticeDoc.statutoryCurePeriod || '15 Days'}`,
        '',
        noticeDoc.factualNarrative || noticeDoc.description || 'Statutory legal demand notice record.',
      ].join('\n');

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      pdf.setFont('times', 'bold');
      pdf.setFontSize(14);
      pdf.text(`${advHeading} & ASSOCIATES`, 105, 18, { align: 'center' });
      pdf.setFont('times', 'normal');
      pdf.setFontSize(10);
      pdf.text(`Bar Council Enrolment: ${noticeDoc.advocateBarEnrolment || 'Verified Counsel'}`, 105, 24, { align: 'center' });
      pdf.line(15, 28, 195, 28);
      pdf.setFontSize(11);
      const lines = pdf.splitTextToSize(bodyText, 178);
      let y = 36;
      lines.forEach((ln) => {
        if (y > 278) {
          pdf.addPage();
          y = 20;
        }
        pdf.text(ln, 16, y);
        y += 5.5;
      });
      pdf.save(fileName);
      showToast(`✅ Notice PDF downloaded: ${fileName}`);
    } catch (err) {
      await nyaySetuDataService.downloadDocumentFile(noticeDoc);
    }
  };

  const handleDownloadClientNoticePdf = async () => {
    if (isGeneratingClientNoticePdf) return;
    const element = document.getElementById('client-printable-legal-notice');
    if (!element) {
      window.print();
      return;
    }

    try {
      setIsGeneratingClientNoticePdf(true);
      showToast('⏳ Generating official Statutory Legal Notice PDF...');

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF',
        windowWidth: 1024,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      const cleanRef = (selectedNoticeForPreview?.refNo || selectedNoticeForPreview?.caseNumber || 'NYAY_LN_2026').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `Statutory_Legal_Notice_${cleanRef}.pdf`;
      pdf.save(fileName);

      showToast(`✅ Notice PDF downloaded: ${fileName}`);
    } catch (err) {
      console.error('PDF generation error:', err);
      showToast('⚠️ Opening system print dialog...');
      window.print();
    } finally {
      setIsGeneratingClientNoticePdf(false);
    }
  };

  const getReceiptMeta = (payment) => {
    const rawAmount = Number(
      payment?.amountNum || String(payment?.amount || '0').replace(/[^0-9.]/g, '')
    ) || 0;
    const baseAmountNum = Math.round(rawAmount / 1.18);
    const gstAmountNum = Math.max(0, rawAmount - baseAmountNum);
    const receiptNo = payment?.receiptNo || `NYAY-REC-${new Date().getFullYear()}-0001`;
    const txRef = payment?.utr || `UTR${String(payment?.id || '9821').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}849201`;
    return {
      rawAmount,
      baseAmountFormatted: `₹${baseAmountNum.toLocaleString('en-IN')}`,
      gstAmountFormatted: `₹${gstAmountNum.toLocaleString('en-IN')}`,
      totalAmountFormatted: payment?.amount || `₹${rawAmount.toLocaleString('en-IN')}`,
      baseAmountPdf: `Rs. ${baseAmountNum.toLocaleString('en-IN')}.00`,
      gstAmountPdf: `Rs. ${gstAmountNum.toLocaleString('en-IN')}.00`,
      totalAmountPdf: `Rs. ${rawAmount.toLocaleString('en-IN')}.00`,
      receiptNo,
      txRef,
    };
  };

  const handleDownloadReceiptPdf = (payment) => {
    if (!payment) return;
    const meta = getReceiptMeta(payment);
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Top Navy Header Banner
      pdf.setFillColor(10, 25, 47);
      pdf.rect(0, 0, 210, 38, 'F');
      pdf.setFillColor(212, 175, 55);
      pdf.rect(0, 38, 210, 1.5, 'F');

      pdf.setTextColor(212, 175, 55);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(17);
      pdf.text('NYAYSETU LEGAL TECHNOLOGY PLATFORM', 16, 17);

      pdf.setTextColor(241, 245, 249);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.text('OFFICIAL GST-COMPLIANT TAX INVOICE & PAYMENT RECEIPT', 16, 25);

      pdf.setFontSize(9);
      pdf.setTextColor(203, 213, 225);
      pdf.text(`Receipt No: ${meta.receiptNo}`, 16, 32);

      // Verification Box
      pdf.setFillColor(236, 253, 245);
      pdf.setDrawColor(167, 243, 208);
      pdf.roundedRect(16, 48, 178, 14, 2, 2, 'FD');
      pdf.setTextColor(6, 95, 70);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10.5);
      pdf.text('PAYMENT VERIFIED & CLEARED', 22, 56.5);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.5);
      pdf.text(`Date: ${payment.date || 'N/A'}`, 132, 56.5);

      // Billing & Transaction Details Card
      pdf.setFillColor(250, 248, 245);
      pdf.setDrawColor(234, 227, 210);
      pdf.roundedRect(16, 70, 178, 44, 2, 2, 'FD');

      pdf.setTextColor(100, 116, 139);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.text('BILLED TO (CLIENT)', 22, 79);
      pdf.text('PAYMENT METHOD', 110, 79);
      pdf.text('TRANSACTION REFERENCE', 22, 97);
      pdf.text('CASE / MATTER REF', 110, 97);

      pdf.setTextColor(10, 25, 47);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.text(`${payment.clientName || clientName} (${payment.clientEmail || clientEmail})`, 22, 85, { maxWidth: 82 });
      pdf.text(String(payment.method || 'UPI / Online Payment'), 110, 85, { maxWidth: 78 });
      pdf.setFont('helvetica', 'normal');
      pdf.text(meta.txRef, 22, 103);
      pdf.text(String(payment.caseNumber || 'Legal Advisory Retainer'), 110, 103);

      // Itemized Fee Table Header
      pdf.setFillColor(10, 25, 47);
      pdf.rect(16, 124, 178, 10, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);
      pdf.text('ITEMIZED LEGAL SERVICE DESCRIPTION', 22, 130.5);
      pdf.text('AMOUNT', 188, 130.5, { align: 'right' });

      // Row 1: Service
      pdf.setTextColor(10, 25, 47);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10.5);
      pdf.text(String(payment.title || 'Legal Consultation & Retainer'), 22, 143, { maxWidth: 120 });
      pdf.text(meta.baseAmountPdf, 188, 143, { align: 'right' });

      if (payment.subtitle) {
        pdf.setTextColor(100, 116, 139);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        pdf.text(String(payment.subtitle), 22, 149, { maxWidth: 120 });
      }

      pdf.setDrawColor(226, 232, 240);
      pdf.line(16, 156, 194, 156);

      // Row 2: GST
      pdf.setTextColor(71, 85, 105);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.text('Integrated GST (18% Included / Statutory Tax)', 22, 165);
      pdf.text(meta.gstAmountPdf, 188, 165, { align: 'right' });

      pdf.line(16, 171, 194, 171);

      // Row 3: Total Paid
      pdf.setFillColor(248, 250, 252);
      pdf.rect(16, 173, 178, 14, 'F');
      pdf.setTextColor(10, 25, 47);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text('TOTAL PAID', 22, 182);
      pdf.setTextColor(21, 128, 61);
      pdf.text(meta.totalAmountPdf, 188, 182, { align: 'right' });

      // Statutory Footer
      pdf.setDrawColor(212, 175, 55);
      pdf.line(16, 255, 194, 255);
      pdf.setTextColor(100, 116, 139);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8.5);
      pdf.text('Protected under Section 126 of the Bharatiya Sakshya Adhiniyam (BSA) 2023.', 16, 263);
      pdf.text('This is an electronically generated GST-compliant receipt from NyaySetu Legal System.', 16, 268);

      const safeFileRef = meta.receiptNo.replace(/[^a-zA-Z0-9_-]/g, '_');
      pdf.save(`NyaySetu_Receipt_${safeFileRef}.pdf`);
      showToast(`📄 Receipt ${meta.receiptNo} downloaded as PDF!`);
    } catch (err) {
      console.error('Receipt PDF generation failed:', err);
      showToast(`📄 Opened receipt preview for ${meta.receiptNo}.`);
    }
  };

  // Dynamic Booking Form States (Client)
  const [clientBookingDate, setClientBookingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [clientBookingMode, setClientBookingMode] = useState('Audio Call');
  const [clientAvailableSlots, setClientAvailableSlots] = useState(() => {
    const list = nyaySetuDataService.getAdvocates();
    const adv = list?.[0]?.name || 'Adv. Rajeshwar Rao';
    const today = new Date().toISOString().split('T')[0];
    return nyaySetuDataService.getAdvocateAvailableSlots(adv, today);
  });
  const [clientSelectedTimeSlot, setClientSelectedTimeSlot] = useState(() => {
    const list = nyaySetuDataService.getAdvocates();
    const adv = list?.[0]?.name || 'Adv. Rajeshwar Rao';
    const today = new Date().toISOString().split('T')[0];
    const slots = nyaySetuDataService.getAdvocateAvailableSlots(adv, today);
    return slots?.[0]?.time || '11:00 AM - 11:45 AM';
  });
  const [clientAttachedDoc, setClientAttachedDoc] = useState(null);
  const [clientChatAttachedDoc, setClientChatAttachedDoc] = useState(null);
  const [clientChatUploadProgress, setClientChatUploadProgress] = useState(0);
  const [isUploadingClientChatDoc, setIsUploadingClientChatDoc] = useState(false);
  const [activeChatCaseNumber, setActiveChatCaseNumber] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const isSendingMessageRef = useRef(false);
  const chatScrollRef = useRef(null);
  const clientChatFileRef = useRef(null);

  // Filters & Search
  const [caseSearchQuery, setCaseSearchQuery] = useState('');
  const [caseFilterStatus, setCaseFilterStatus] = useState('All');
  const [advocateSearchQuery, setAdvocateSearchQuery] = useState('');
  const [advocateSpecialization, setAdvocateSpecialization] = useState('All');
  const [newMessageText, setNewMessageText] = useState('');
  const [notifFilter, setNotifFilter] = useState('all');
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [docFilterMode, setDocFilterMode] = useState('All');

  // Document Upload States
  const [selectedUploadCaseNumber, setSelectedUploadCaseNumber] = useState('');
  const [selectedUploadFile, setSelectedUploadFile] = useState(null);
  const [uploadDescription, setUploadDescription] = useState('');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [showUploadSuccessModal, setShowUploadSuccessModal] = useState(false);
  const [uploadSuccessData, setUploadSuccessData] = useState(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Client Conversations & Partner Advocates
  const [clientConversations, setClientConversations] = useState([]);
  const [selectedAdvocateEmail, setSelectedAdvocateEmail] = useState('');

  // Derived Conversation & Partner Identity
  const clientUid = user?.id || user?.uid || (isDefaultDemoClient ? 'usr_client_demo' : '');
  const activeConv = clientConversations.find((c) => c.advocateEmail === selectedAdvocateEmail) || clientConversations[0] || {};
  const effectiveCaseNumber = activeChatCaseNumber || activeConv.caseNumber || (cases && cases[0]?.caseNumber) || (isDefaultDemoClient ? 'CS/1402/2023' : 'General');
  const activeChatCase = cases.find((c) => c.caseNumber === effectiveCaseNumber) || cases[0] || {};
  const assignedAdvocateName = activeConv.advocateName || activeChatCase.advocate || activeChatCase.advocateName || (isDefaultDemoClient ? 'Adv. Rajeshwar Rao' : 'Assigned Counsel');
  const assignedAdvocateEmail = (activeConv.advocateEmail || activeChatCase.advocateEmail || (isDefaultDemoClient ? 'rajeshwar.rao@nyaysetu.in' : '')).toLowerCase().trim();
  const assignedAdvocateUid = activeConv.advocateUid || activeChatCase.advocateId || activeChatCase.advocateUid || (isDefaultDemoClient ? 'usr_adv_1' : '');
  const currentConversationId = (assignedAdvocateEmail || assignedAdvocateUid)
    ? buildCanonicalConversationId(assignedAdvocateEmail || assignedAdvocateUid, clientEmail || clientUid)
    : '';

  // Reset chat state whenever the logged-in client account changes (prevents cross-session leakage)
  useEffect(() => {
    setSelectedAdvocateEmail('');
    setActiveChatCaseNumber('');
    setMessages([]);
    setNewMessageText('');
    setClientChatAttachedDoc(null);
    setClientConversations([]);
  }, [clientEmail, clientUid]);

  const handleDirectFileSelection = (file) => {
    if (!file) {
      setSelectedUploadFile(null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('⚠️ File size exceeds 10 MB limit. Please select a smaller file.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSelectedUploadFile(null);
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
    if (!allowed.includes(ext)) {
      showToast('⚠️ Unsupported file format. Please upload PDF, DOC, DOCX, JPG, or PNG.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSelectedUploadFile(null);
      return;
    }
    setSelectedUploadFile(file);
  };

  const handleFileSelection = (e) => {
    const file = e.target.files?.[0];
    handleDirectFileSelection(file);
  };

  // Load and subscribe to real-time data
  const reloadData = () => {
    const loadedCases = nyaySetuDataService.getCasesForClient(clientEmail, isDefaultDemoClient, user?.id || user?.uid);
    setCases(loadedCases);
    if (loadedCases && loadedCases.length > 0 && !selectedUploadCaseNumber) {
      setSelectedUploadCaseNumber(loadedCases[0].caseNumber);
    }
    const convs = nyaySetuDataService.getConversationsForClient(clientEmail, user?.id || user?.uid);
    setClientConversations(convs);
    if (convs && convs.length > 0 && !selectedAdvocateEmail) {
      setSelectedAdvocateEmail(convs[0].advocateEmail);
    }
    setConsultations(nyaySetuDataService.getConsultations('client', clientEmail, user?.id || user?.uid));
    const rawDocs = nyaySetuDataService.getDocuments('client', clientEmail, null, user?.id || user?.uid) || [];
    // Strict Legal Privacy: Clients ONLY see notices explicitly shared with their UID
    const clientNotices = nyaySetuDataService.getNotices('client', user?.id || user?.uid, clientEmail) || [];
    const safeDocs = rawDocs.filter((d) => !(d.isLegalNotice || d.category?.includes('Notice')) || nyaySetuDataService.isNoticeSharedWithClient(d));
    const mergedDocs = [
      ...safeDocs,
      ...clientNotices.filter((n) => !safeDocs.some((d) => d.id === n.id || d.id === `doc-${n.id}`)),
    ];
    setDocuments(mergedDocs);
    setPayments(nyaySetuDataService.getPayments(clientEmail));
    if (currentConversationId || assignedAdvocateEmail || assignedAdvocateUid) {
      setMessages(
        nyaySetuDataService.getMessages(
          clientEmail,
          user?.id || user?.uid,
          currentConversationId,
          'client',
          effectiveCaseNumber,
          assignedAdvocateEmail,
          assignedAdvocateUid
        )
      );
    } else {
      setMessages([]);
    }
    setNotifications(nyaySetuDataService.getNotifications('client', clientEmail, user?.id || user?.uid));
    setAdvocatesList(nyaySetuDataService.getAdvocates());
  };

  // Close advocate dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (advocateSelectRef.current && !advocateSelectRef.current.contains(e.target)) {
        setAdvocateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedAdvObj = (advocatesList || []).find((a) => {
    const cleanA = (a.name || '').replace(/^(adv\.|advocate)\s*/i, '').trim().toLowerCase();
    const cleanSel = (selectedAdvocateForBooking || '').replace(/^(adv\.|advocate)\s*/i, '').trim().toLowerCase();
    return a.name === selectedAdvocateForBooking || cleanA === cleanSel || a.id === selectedAdvocateForBooking;
  }) || (advocatesList && advocatesList[0]) || null;

  const filteredAdvocates = (advocatesList || []).filter((adv) => {
    if (!advocateFilterQuery.trim()) return true;
    const q = advocateFilterQuery.toLowerCase();
    const nameMatch = (adv.name || '').toLowerCase().includes(q);
    const enrolMatch = (adv.barEnrolment || adv.enrollmentNumber || adv.enrolment || '').toLowerCase().includes(q);
    const specMatch = (adv.practiceArea || adv.specialization || '').toLowerCase().includes(q);
    const courtMatch = (adv.courts || '').toLowerCase().includes(q);
    return nameMatch || enrolMatch || specMatch || courtMatch;
  });

  useEffect(() => {
    reloadData();
    const handleDataSync = () => reloadData();
    window.addEventListener(DATA_CHANGE_EVENT, handleDataSync);
    window.addEventListener('storage', handleDataSync);
    const unsubConsultations = nyaySetuDataService.subscribeToConsultations(
      () => reloadData(),
      { role: 'client', userUid: user?.id || user?.uid || '', userEmail: clientEmail }
    );
    const unsubDocuments = nyaySetuDataService.subscribeToDocuments(
      { role: 'client', userId: clientUid, userEmail: clientEmail, userName: clientName },
      (scopedDocs) => {
        const clientNotices = nyaySetuDataService.getNotices('client', user?.id || user?.uid, clientEmail) || [];
        const safeDocs = Array.isArray(scopedDocs)
          ? scopedDocs.filter((d) => !(d.isLegalNotice || d.category?.includes('Notice')) || nyaySetuDataService.isNoticeSharedWithClient(d))
          : [];
        const mergedDocs = [
          ...safeDocs,
          ...clientNotices.filter((n) => !safeDocs.some((d) => d.id === n.id || d.id === `doc-${n.id}`)),
        ];
        setDocuments(mergedDocs);
      }
    );
    const unsubNotices = nyaySetuDataService.subscribeToNotices
      ? nyaySetuDataService.subscribeToNotices(
          { role: 'client', userId: clientUid, userEmail: clientEmail },
          () => reloadData()
        )
      : () => {};
    const unsubNotifs = nyaySetuDataService.subscribeToUserNotifications(
      { userId: clientUid, userEmail: clientEmail, role: 'client' },
      (notifs) => setNotifications(Array.isArray(notifs) ? notifs : [])
    );

    // Fetch real registered advocate profiles from Firebase Firestore
    if (nyaySetuDataService.fetchAdvocatesFromFirebase) {
      nyaySetuDataService.fetchAdvocatesFromFirebase().then(() => {
        reloadData();
      });
    }

    return () => {
      window.removeEventListener(DATA_CHANGE_EVENT, handleDataSync);
      window.removeEventListener('storage', handleDataSync);
      if (typeof unsubConsultations === 'function') unsubConsultations();
      if (typeof unsubDocuments === 'function') unsubDocuments();
      if (typeof unsubNotices === 'function') unsubNotices();
      if (typeof unsubNotifs === 'function') unsubNotifs();
    };
  }, [clientEmail, clientName, clientUid, user?.id, user?.uid, isDefaultDemoClient, currentConversationId, assignedAdvocateEmail, effectiveCaseNumber]);

  // Live Firestore subscription for two-way chat messages (only mark read while viewing Messages)
  useEffect(() => {
    if (!currentConversationId || (!assignedAdvocateEmail && !assignedAdvocateUid)) {
      setMessages([]);
      return;
    }

    const unsubscribe = nyaySetuDataService.subscribeToMessages(
      {
        role: 'client',
        conversationId: currentConversationId,
        clientEmail,
        clientUid,
        advocateEmail: assignedAdvocateEmail,
        advocateUid: assignedAdvocateUid,
        peerEmail: assignedAdvocateEmail,
        peerUid: assignedAdvocateUid,
        caseNumber: effectiveCaseNumber,
      },
      (updated) => {
        const deduped = deduplicateMessages(updated);
        setMessages(deduped);
        if (selectedMenu === 'client-messages') {
          const hasUnreadFromAdv = deduped.some((m) => {
            const mSender = (m.senderEmail || '').toLowerCase().trim();
            const isFromOther =
              (m.senderRole && m.senderRole !== 'client') ||
              (clientEmail && mSender && mSender !== clientEmail.toLowerCase().trim());
            return isFromOther && !m.isRead && m.status !== 'read';
          });
          if (hasUnreadFromAdv) {
            nyaySetuDataService.markMessagesAsRead(currentConversationId, clientEmail, clientUid);
          }
        }
      }
    );

    if (selectedMenu === 'client-messages') {
      nyaySetuDataService.markMessagesAsRead(currentConversationId, clientEmail, clientUid);
    }

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [selectedMenu, currentConversationId, clientEmail, clientUid, assignedAdvocateEmail, assignedAdvocateUid, effectiveCaseNumber]);

  // Auto-scroll chat to latest message
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, selectedMenu]);

  // Dynamically fetch available slots for Advocate & Date
  useEffect(() => {
    const adv = selectedAdvocateForBooking || 'Adv. Rajeshwar Rao';
    const slots = nyaySetuDataService.getAdvocateAvailableSlots(adv, clientBookingDate);
    setClientAvailableSlots(slots);
    if (slots && slots.length > 0) {
      if (!slots.some((s) => s.time === clientSelectedTimeSlot)) {
        setClientSelectedTimeSlot(slots[0].time);
      }
    } else {
      setClientSelectedTimeSlot('');
    }
  }, [selectedAdvocateForBooking, clientBookingDate]);

  const handleClientFileAttachment = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      showToast('⚠️ Document size exceeds 10MB limit. Please attach a smaller file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setClientAttachedDoc({
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: event.target.result,
      });
      showToast(`📎 Attached "${file.name}" for advocate review.`);
    };
    reader.readAsDataURL(file);
  };

  // Derived stats
  const activeCasesCount = cases.filter((c) => c.status !== 'Disposed' && c.status !== 'Closed').length;
  const upcomingHearings = cases.filter((c) => (c.status === 'Hearing Scheduled' || (c.status || '').toLowerCase().includes('scheduled')) && c.nextHearingDate !== 'Disposed');
  const pendingInvoices = payments.filter((p) => p.status === 'PENDING' || p.status === 'Pending');
  const nextHearing = upcomingHearings[0];
  const hearingScheduledCount = cases.filter((c) => (c.status || '').toLowerCase().includes('scheduled')).length;
  const pendingCount = cases.filter((c) => (c.status || '').toLowerCase().includes('pending') || (c.status || '').toLowerCase().includes('filed')).length;
  const disposedCount = cases.filter((c) => (c.status || '').toLowerCase().includes('disposed') || (c.status || '').toLowerCase().includes('closed') || (c.status || '').toLowerCase().includes('judgment')).length;

  // ==========================================
  // ACTION HANDLERS (Connected Workflows)
  // ==========================================

  // Workflow 1 & 5: Book consultation
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const advocateName = form.advocate?.value || selectedAdvocateForBooking || 'Adv. Rajeshwar Rao';
    const mode = form.mode?.value || clientBookingMode || 'Audio Call';
    const date = form.date?.value || clientBookingDate;
    const time = form.time?.value || clientSelectedTimeSlot;
    const purpose = form.purpose?.value || 'Discussion regarding Notice of Motion in Commercial Summary Suit.';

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
    const clientUid = user?.uid || user?.id || null;

    try {
      const newBooking = await nyaySetuDataService.bookConsultation({
        advocateName: finalAdvName,
        advocateEmail,
        advocateId,
        advocateUid,
        clientName,
        clientEmail,
        clientMobile: user?.mobile || '+91 98200 12345',
        clientId: clientUid,
        citizenUid: clientUid,
        requesterRole: 'client',
        dateTime: `${date} • ${time}`,
        dateRaw: date,
        timeRaw: time,
        timeSlot: time,
        mode,
        duration,
        fee,
        status: 'Pending',
        purpose,
        documentAttachment: clientAttachedDoc,
      });

      setShowBookModal(false);
      setClientAttachedDoc(null);
      setBookingSuccessData({
        id: newBooking.id,
        advocateName: finalAdvName,
        mode,
        date,
        time,
        fee,
        purpose,
        clientName,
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

  // Workflow 4: Upload Document from client side
  const handleUploadDocumentSubmit = async (e) => {
    e.preventDefault();
    if (isUploadingDoc) return; // Prevent duplicate uploads on multiple button clicks

    const form = e.target;
    const title = form.docTitle?.value?.trim();
    const category = form.category?.value;
    const caseNumber = form.caseNumber?.value || selectedUploadCaseNumber;
    const description = uploadDescription?.trim() || form.docDescription?.value?.trim() || '';

    if (!caseNumber) {
      showToast('⚠️ Please select a valid case from your registered cases.');
      return;
    }

    if (!title) {
      showToast('⚠️ Please enter the document title.');
      return;
    }

    if (!category) {
      showToast('⚠️ Please select a document category.');
      return;
    }

    const file = selectedUploadFile || form.docFile?.files?.[0];
    if (!file) {
      showToast('⚠️ Please select a document file to upload (PDF, DOC, DOCX, JPG, PNG).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('⚠️ Document size exceeds 10 MB limit. Please attach a smaller file.');
      return;
    }

    const allowedExtensions = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    if (!allowedExtensions.includes(fileExt)) {
      showToast('⚠️ Unsupported file format. Please upload PDF, DOC, DOCX, JPG, or PNG.');
      return;
    }

    setIsUploadingDoc(true);

    try {
      // 1. Find assigned case and details
      const matchedCase = cases.find((c) => c.caseNumber === caseNumber) || cases[0];
      const caseId = matchedCase?.id || matchedCase?.internalCaseId || caseNumber;
      const effectiveClientUid = user?.id || user?.uid || matchedCase?.clientId || (isDefaultDemoClient ? 'usr_client_demo' : '');
      const advocateId = matchedCase?.advocateId || matchedCase?.advocateUid || (isDefaultDemoClient ? 'usr_adv_1' : '');
      const advocateEmail = matchedCase?.advocateEmail || (isDefaultDemoClient ? 'rajeshwar.rao@nyaysetu.in' : '');
      const advocateName = matchedCase?.advocate || matchedCase?.advocateName || (isDefaultDemoClient ? 'Adv. Rajeshwar Rao' : 'Assigned Counsel');

      // 2. Upload file to Firebase Storage (with local fallback metadata)
      const fileData = await nyaySetuDataService.uploadDocumentFile(file, caseNumber);

      // 3. Save document details in Firestore & local cache with strict ownership metadata
      await nyaySetuDataService.shareDocument({
        title,
        documentTitle: title,
        category,
        description,
        caseNumber,
        caseId,
        court: matchedCase?.court || 'City Civil Court, Mumbai',
        uploadedByUserId: effectiveClientUid,
        uploadedByRole: 'client',
        clientId: effectiveClientUid,
        clientUid: effectiveClientUid,
        citizenId: matchedCase?.citizenId || matchedCase?.citizenUid || effectiveClientUid,
        ownerId: effectiveClientUid,
        clientEmail,
        clientName,
        advocateId,
        advocateUid: advocateId,
        sharedWithAdvocateId: advocateId,
        advocateEmail,
        advocateName,
        fileName: fileData.fileName || file.name,
        size: fileData.fileSize,
        type: fileData.fileType,
        fileUrl: fileData.fileUrl || '',
        fileURL: fileData.fileUrl || '',
        storagePath: fileData.storagePath || '',
        rawFile: file,
        status: 'Pending', // Pending review by Advocate
        sharedBy: 'client',
        isSharedWithClient: true,
      });

      // Format date and time for Indian English standard display (e.g. 28 Nov 2026, 03:25 PM)
      const datePart = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const timePart = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

      // Populate success popup state
      setUploadSuccessData({
        title,
        caseNumber,
        category,
        uploadDateTime: `${datePart}, ${timePart}`,
        status: 'Successfully Uploaded & Shared',
        advocateName,
        fileName: fileData.fileName || file.name,
        fileSize: fileData.fileSize,
      });

      // Reset form fields ONLY upon successful upload and database saving
      if (form && typeof form.reset === 'function') {
        form.reset();
      }
      setSelectedUploadFile(null);
      setUploadDescription('');
      setShowUploadDocModal(false);

      // Refresh documents and stats
      reloadData();

      // Show the Success Confirmation Popup
      setShowUploadSuccessModal(true);
    } catch (err) {
      showToast(`❌ Failed to upload document: ${err.message}`);
    } finally {
      setIsUploadingDoc(false);
    }
  };

  // Payment Handler
  const handleProcessPayment = async (txId, method) => {
    await nyaySetuDataService.payInvoice(txId, method);
    setShowPaymentModal(null);
    showToast(`💳 Payment successful! Receipt generated and logged.`);
  };

  const handleClientChatFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      showToast('⚠️ File size exceeds 25MB limit.');
      if (clientChatFileRef.current) clientChatFileRef.current.value = '';
      return;
    }
    setIsUploadingClientChatDoc(true);
    setClientChatUploadProgress(0);
    try {
      const convId = currentConversationId || 'general';
      const att = await nyaySetuDataService.uploadChatAttachment(file, convId, (pct) => {
        setClientChatUploadProgress(pct);
      });
      setClientChatAttachedDoc(att);
      showToast(`📎 Ready to send: "${file.name}"`);
    } catch (err) {
      console.error('Client chat upload error:', err);
      showToast(`❌ Upload failed: ${err.message || 'Please retry'}`);
    } finally {
      setIsUploadingClientChatDoc(false);
    }
  };

  // Message Send Handler
  const handleSendMessage = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isSendingMessageRef.current || isSendingMessage || isUploadingClientChatDoc) return;
    const textToSend = newMessageText.trim();
    const docToSend = clientChatAttachedDoc;
    if ((!textToSend && !docToSend) || (!assignedAdvocateEmail && !assignedAdvocateUid)) return;

    isSendingMessageRef.current = true;
    setIsSendingMessage(true);
    setNewMessageText('');
    setClientChatAttachedDoc(null);
    setClientChatUploadProgress(0);
    if (clientChatFileRef.current) clientChatFileRef.current.value = '';

    try {
      const sentMsg = await nyaySetuDataService.sendMessage({
        senderRole: 'client',
        senderName: clientName,
        senderEmail: clientEmail,
        senderUid: clientUid,
        receiverRole: 'advocate',
        receiverName: assignedAdvocateName,
        receiverEmail: assignedAdvocateEmail,
        receiverUid: assignedAdvocateUid,
        clientName: clientName,
        clientEmail: clientEmail,
        clientUid: clientUid,
        advocateName: assignedAdvocateName,
        advocateEmail: assignedAdvocateEmail,
        advocateUid: assignedAdvocateUid,
        caseNumber: effectiveCaseNumber,
        conversationId: currentConversationId,
        text: textToSend,
        attachment: docToSend,
      });

      setMessages((prev) => deduplicateMessages([...prev, sentMsg]));
      showToast('💬 Message sent to Advocate.');
    } catch (err) {
      setNewMessageText(textToSend);
      setClientChatAttachedDoc(docToSend);
      showToast(`❌ Failed to send message: ${err.message}`);
    } finally {
      isSendingMessageRef.current = false;
      setIsSendingMessage(false);
    }
  };

  // ==========================================
  // RENDER SUB-VIEWS
  // ==========================================

  // 1. DASHBOARD OVERVIEW
  const renderDashboard = () => (
    <div>
      {/* Header Banner */}
      <div className="client-header-banner">
        <div className="client-header-info">
          <h1>
            Namaste, <span className="gold-accent">{clientName}</span>
          </h1>
          <p>Client Portal • Track your ongoing legal proceedings, hearings, and verified counsel updates.</p>
        </div>
        <div className="client-header-actions">
          <button
            className="client-btn-primary"
            onClick={() => {
              setSelectedAdvocateForBooking('Adv. Rajeshwar Rao');
              if (onNavigate) {
                onNavigate('client-book-consultation');
              } else {
                setShowBookModal(true);
              }
            }}
          >
            <Calendar size={16} /> Book Consultation
          </button>
          <button
            className="client-btn-secondary"
            onClick={() => {
              if (onNavigate) {
                onNavigate('client-upload-document');
              } else {
                setShowUploadDocModal(true);
              }
            }}
          >
            <Upload size={16} /> Upload Case Document
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="client-stats-grid">
        <div className="client-stat-card">
          <div className="client-stat-icon-wrap navy">
            <Briefcase size={24} />
          </div>
          <div>
            <div className="client-stat-label">Active Litigations</div>
            <div className="client-stat-val">{activeCasesCount}</div>
            <div className="client-stat-sub">Before Bombay HC & City Courts</div>
          </div>
        </div>

        <div className="client-stat-card">
          <div className="client-stat-icon-wrap gold">
            <Gavel size={24} />
          </div>
          <div>
            <div className="client-stat-label">Upcoming Hearings</div>
            <div className="client-stat-val">{upcomingHearings.length}</div>
            <div className="client-stat-sub">Next: {nextHearing?.nextHearingDate || 'None'}</div>
          </div>
        </div>

        <div className="client-stat-card">
          <div className="client-stat-icon-wrap green">
            <Phone size={24} />
          </div>
          <div>
            <div className="client-stat-label">Scheduled Consultations</div>
            <div className="client-stat-val">{consultations.filter((c) => c.status === 'Scheduled').length}</div>
            <div className="client-stat-sub">Adv. Rajeshwar Rao</div>
          </div>
        </div>

        <div className="client-stat-card">
          <div className="client-stat-icon-wrap purple">
            <CreditCard size={24} />
          </div>
          <div>
            <div className="client-stat-label">Pending Dues</div>
            <div className="client-stat-val">₹{pendingInvoices.reduce((acc, p) => acc + (p.amountNum || 0), 0).toLocaleString()}</div>
            <div className="client-stat-sub">{pendingInvoices.length} invoice pending</div>
          </div>
        </div>
      </div>

      {/* Urgent Hearing Alert if exists */}
      {nextHearing && (
        <div className="hearing-alert-card">
          <div className="hearing-alert-left">
            <div className="hearing-alert-icon">
              <Calendar size={22} />
            </div>
            <div className="hearing-alert-text">
              <h4>Upcoming Court Hearing Alert: {nextHearing.caseNumber}</h4>
              <p>
                {nextHearing.parties} • <strong>{nextHearing.court}</strong> ({nextHearing.courtHall || 'Court Hall 14'})
              </p>
            </div>
          </div>
          <div className="hearing-alert-date">
            Hearing Date: {nextHearing.nextHearingDate}
          </div>
        </div>
      )}

      {/* Shared Legal Notice Alert for Client */}
      {(() => {
        const sharedNotices = documents.filter((d) => (d.isLegalNotice || d.category?.includes('Notice')) && nyaySetuDataService.isNoticeSharedWithClient(d));
        const latestNotice = sharedNotices[0];
        if (!latestNotice) return null;
        const shareStatusLabel = nyaySetuDataService.getNoticeSharingStatus(latestNotice);
        return (
          <div style={{ background: '#FFFFFF', border: '1px solid rgba(212, 175, 55, 0.45)', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(10, 25, 47, 0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '46px', height: '46px', borderRadius: '10px', background: '#0A192F', color: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Scale size={24} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '1.02rem', color: '#0A192F' }}>
                    {latestNotice.title || 'Statutory Legal Notice'}
                  </strong>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', background: shareStatusLabel === 'Delivered' ? '#DBEAFE' : 'rgba(16, 185, 129, 0.15)', color: shareStatusLabel === 'Delivered' ? '#1D4ED8' : '#059669', padding: '2px 8px', borderRadius: '10px' }}>
                    ● {shareStatusLabel}
                  </span>
                </div>
                <p style={{ margin: '3px 0 0 0', fontSize: '0.86rem', color: '#475569' }}>
                  Category: <strong>{latestNotice.category || latestNotice.noticeClassification || 'Legal Notice'}</strong> • Advocate: <strong>{latestNotice.advocateName || 'Counsel'}</strong> • Date: <strong>{latestNotice.date || 'Recently'}</strong>
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                className="client-btn-primary"
                style={{ fontSize: '0.85rem', padding: '8px 16px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => setSelectedNoticeForPreview(latestNotice)}
              >
                <FileText size={15} /> View PDF
              </button>
              <button
                className="client-btn-secondary"
                style={{ fontSize: '0.85rem', padding: '8px 14px', color: '#0A192F', border: '1px solid #CBD5E1', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => handleDownloadClientNoticeDirectly(latestNotice)}
              >
                <Download size={15} /> Download PDF
              </button>
            </div>
          </div>
        );
      })()}

      {/* Two Column Layout: Active Cases & Consultations */}
      <div className="client-two-col">
        {/* Left Column: Active Cases & Progress */}
        <div className="client-card">
          <div className="client-card-header">
            <h3 className="client-card-title">
              <Briefcase size={20} /> My Active Cases & Milestones
            </h3>
            <button className="client-link-btn" onClick={() => onNavigate && onNavigate('client-cases')}>
              View All Cases <ChevronRight size={16} />
            </button>
          </div>

          {cases.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', background: '#F8FAFC', borderRadius: '10px' }}>
              <Briefcase size={28} color="#94A3B8" style={{ margin: '0 auto 8px' }} />
              <h4 style={{ margin: '0 0 4px 0', fontSize: '0.98rem', color: '#0A192F' }}>No Active Court Matters Assigned Yet</h4>
              <p style={{ margin: '0 0 14px 0', fontSize: '0.84rem', color: '#64748B' }}>
                When your advocate registers or links your court matter, your live hearings, CNR tracking, and case milestones will appear here.
              </p>
              <button
                className="client-btn-primary"
                style={{ fontSize: '0.84rem', padding: '8px 16px' }}
                onClick={() => {
                  setSelectedAdvocateForBooking('Adv. Rajeshwar Rao');
                  if (onNavigate) {
                    onNavigate('client-book-consultation');
                  } else {
                    setShowBookModal(true);
                  }
                }}
              >
                <Calendar size={14} /> Book Consultation to Link Case
              </button>
            </div>
          ) : (
            cases.slice(0, 3).map((c) => (
              <div key={c.id} className="client-case-card">
                <div className="client-case-top">
                  <div>
                    <span className="client-case-no">{c.caseNumber}</span>
                    <span className="client-case-cnr">CNR: {c.cnrNumber}</span>
                  </div>
                  <span className={`status-badge ${c.statusType || 'scheduled'}`}>
                    ● {c.status}
                  </span>
                </div>
                <div className="client-case-parties">{c.parties}</div>
                <div className="client-case-meta">
                  <span>
                    <Scale size={14} /> {c.court}
                  </span>
                  <span>
                    <User size={14} /> Counsel: {c.advocate}
                  </span>
                  <span>
                    <Calendar size={14} /> Hearing: <strong>{c.nextHearingDate}</strong>
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="case-progress-wrap">
                  <div className="case-progress-info">
                    <span>Current Stage: {c.stage}</span>
                    <span>{c.progress}% Completed</span>
                  </div>
                  <div className="case-progress-bar">
                    <div className="case-progress-fill" style={{ width: `${c.progress}%` }} />
                  </div>
                </div>

                <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                  <button
                    className="client-btn-secondary"
                    style={{ color: '#0A192F', background: '#F1F5F9', border: 'none', padding: '6px 12px', fontSize: '0.8rem' }}
                    onClick={() => setSelectedCaseDetail(c)}
                  >
                    View Case History & Timeline
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Column: Consultations, Messages & Pending Payments */}
        <div>
          {/* Upcoming Consultations Preview */}
          <div className="client-card">
            <div className="client-card-header">
              <h3 className="client-card-title">
                <Calendar size={20} /> Upcoming Consultations
              </h3>
              <button className="client-link-btn" onClick={() => onNavigate && onNavigate('client-appointments')}>
                View All <ChevronRight size={16} />
              </button>
            </div>

            {consultations.slice(0, 2).map((apt) => (
              <div key={apt.id} className="apt-card">
                <div className="apt-left">
                  <div className="apt-icon">
                    {apt.mode.includes('Person') ? <Scale size={20} /> : <Phone size={20} />}
                  </div>
                  <div className="apt-info">
                    <h4>{apt.advocateName}</h4>
                    <p>{apt.dateTime}</p>
                    <span className={`status-badge ${apt.status === 'Scheduled' ? 'scheduled' : 'pending'}`}>
                      {apt.status}
                    </span>
                  </div>
                </div>
                <div className="apt-right">
                  {apt.status === 'Scheduled' && (
                    <button
                      className="client-btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      onClick={() => onNavigate && onNavigate('client-appointments')}
                    >
                      View Details
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pending Invoices */}
          <div className="client-card">
            <div className="client-card-header">
              <h3 className="client-card-title">
                <CreditCard size={20} /> Pending Invoices & Fees
              </h3>
            </div>

            {pendingInvoices.length === 0 ? (
              <p style={{ color: '#059669', fontSize: '0.9rem' }}>✅ All legal fees and court schedules are cleared.</p>
            ) : (
              pendingInvoices.map((inv) => (
                <div key={inv.id} className="apt-card" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: '#0A192F' }}>{inv.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748B' }}>Invoice: {inv.receiptNo}</p>
                    <strong style={{ color: '#B45309', fontSize: '1rem', display: 'block', marginTop: '4px' }}>
                      {inv.amount}
                    </strong>
                  </div>
                  <button
                    className="client-btn-primary"
                    style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                    onClick={() => setShowPaymentModal(inv)}
                  >
                    Pay Dues
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // 2. MY CASES VIEW
  const renderMyCases = () => {
    const q = (caseSearchQuery || '').toLowerCase().trim();
    const filteredCases = cases.filter((c) => {
      const matchSearch =
        !q ||
        (c.caseNumber || '').toLowerCase().includes(q) ||
        (c.cnrNumber || '').toLowerCase().includes(q) ||
        (c.parties || '').toLowerCase().includes(q) ||
        (c.court || '').toLowerCase().includes(q) ||
        (c.advocate || '').toLowerCase().includes(q) ||
        (c.matterType || '').toLowerCase().includes(q);
      const statusLower = (c.status || '').toLowerCase();
      let matchStatus = true;
      if (caseFilterStatus === 'Hearing Scheduled') {
        matchStatus = statusLower.includes('scheduled');
      } else if (caseFilterStatus === 'Pending') {
        matchStatus = statusLower.includes('pending') || statusLower.includes('filed') || statusLower.includes('draft') || statusLower.includes('prep');
      } else if (caseFilterStatus === 'Disposed') {
        matchStatus = statusLower.includes('disposed') || statusLower.includes('closed') || statusLower.includes('judgment');
      }
      return matchSearch && matchStatus;
    });

    return (
      <div style={{ width: '100%', boxSizing: 'border-box' }}>
        {/* Full-Width Header Banner */}
        <div className="client-header-banner">
          <div className="client-header-info">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.8rem', color: '#D4AF37', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>
                Client Portal • Court Matters
              </span>
            </div>
            <h1>
              <Briefcase size={26} color="#D4AF37" /> My Assigned Court Cases
            </h1>
            <p>
              Showing cases registered under <strong style={{ color: '#F3E5AB' }}>{clientName}</strong> with real-time status and hearing updates from Advocate.
            </p>
          </div>
          <div className="client-header-actions">
            <button
              className="client-btn-primary"
              onClick={() => {
                setSelectedAdvocateForBooking('Adv. Rajeshwar Rao');
                if (onNavigate) {
                  onNavigate('client-book-consultation');
                } else {
                  setShowBookModal(true);
                }
              }}
            >
              <Calendar size={16} /> Book Consultation
            </button>
            <button
              className="client-btn-secondary"
              onClick={() => {
                if (onNavigate) {
                  onNavigate('client-upload-document');
                } else {
                  setShowUploadDocModal(true);
                }
              }}
            >
              <Upload size={16} /> Upload Case Document
            </button>
          </div>
        </div>

        {/* 4-Stat Overview Cards Bar */}
        <div className="client-stats-grid" style={{ marginBottom: '22px' }}>
          <div
            className="client-stat-card"
            onClick={() => setCaseFilterStatus('All')}
            style={{ cursor: 'pointer', border: caseFilterStatus === 'All' ? '1.5px solid #D4AF37' : undefined }}
          >
            <div className="client-stat-icon-wrap navy">
              <Briefcase size={22} />
            </div>
            <div>
              <div className="client-stat-label">Total Assigned Matters</div>
              <div className="client-stat-val">{cases.length}</div>
              <div className="client-stat-sub">Active & Closed Records</div>
            </div>
          </div>

          <div
            className="client-stat-card"
            onClick={() => setCaseFilterStatus('Hearing Scheduled')}
            style={{ cursor: 'pointer', border: caseFilterStatus === 'Hearing Scheduled' ? '1.5px solid #D4AF37' : undefined }}
          >
            <div className="client-stat-icon-wrap gold">
              <Calendar size={22} />
            </div>
            <div>
              <div className="client-stat-label">Hearing Scheduled</div>
              <div className="client-stat-val">{hearingScheduledCount}</div>
              <div className="client-stat-sub">Next: {nextHearing?.nextHearingDate || 'Upcoming'}</div>
            </div>
          </div>

          <div
            className="client-stat-card"
            onClick={() => setCaseFilterStatus('Pending')}
            style={{ cursor: 'pointer', border: caseFilterStatus === 'Pending' ? '1.5px solid #D4AF37' : undefined }}
          >
            <div className="client-stat-icon-wrap purple">
              <Clock size={22} />
            </div>
            <div>
              <div className="client-stat-label">Pending Matters</div>
              <div className="client-stat-val">{pendingCount}</div>
              <div className="client-stat-sub">Under Counsel Review</div>
            </div>
          </div>

          <div
            className="client-stat-card"
            onClick={() => setCaseFilterStatus('Disposed')}
            style={{ cursor: 'pointer', border: caseFilterStatus === 'Disposed' ? '1.5px solid #D4AF37' : undefined }}
          >
            <div className="client-stat-icon-wrap green">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <div className="client-stat-label">Disposed / Decreed</div>
              <div className="client-stat-val">{disposedCount}</div>
              <div className="client-stat-sub">Final Orders Passed</div>
            </div>
          </div>
        </div>

        {/* Main Content Card: Registry, Search & Case Cards */}
        <div className="client-card" style={{ width: '100%', margin: 0, boxSizing: 'border-box' }}>
          <div className="client-card-header" style={{ flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', width: '100%' }}>
              <h2 className="client-card-title" style={{ fontSize: '1.2rem' }}>
                <Scale size={20} style={{ flexShrink: 0 }} /> Case Registry &amp; Hearing Schedule
              </h2>
              <span
                style={{
                  fontSize: '0.78rem',
                  background: 'rgba(10, 25, 47, 0.08)',
                  padding: '4px 10px',
                  borderRadius: '9999px',
                  fontWeight: 600,
                  color: '#0A192F',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                {filteredCases.length} {filteredCases.length === 1 ? 'Matter' : 'Matters'}
              </span>
            </div>

            {/* Status Filter Buttons */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', width: '100%' }}>
              {[
                { id: 'All', label: 'All Matters' },
                { id: 'Hearing Scheduled', label: 'Hearing Scheduled' },
                { id: 'Pending', label: 'Pending' },
                { id: 'Disposed', label: 'Disposed' },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setCaseFilterStatus(st.id)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '20px',
                    border: '1px solid',
                    borderColor: caseFilterStatus === st.id ? '#0A192F' : '#CBD5E1',
                    background: caseFilterStatus === st.id ? '#0A192F' : '#FFFFFF',
                    color: caseFilterStatus === st.id ? '#FFFFFF' : '#334155',
                    fontSize: '0.82rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div style={{ position: 'relative', marginBottom: '22px' }}>
            <Search size={18} color="#94A3B8" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search Case No, CNR, Court, or Advocate..."
              value={caseSearchQuery}
              onChange={(e) => setCaseSearchQuery(e.target.value)}
              className="client-form-input"
              style={{
                paddingLeft: '42px',
                paddingRight: caseSearchQuery ? '40px' : '14px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            />
            {caseSearchQuery && (
              <button
                type="button"
                onClick={() => setCaseSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '11px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94A3B8',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Case Cards List */}
          {filteredCases.length === 0 ? (
            <div
              style={{
                padding: '48px 24px',
                textAlign: 'center',
                background: '#F8FAFC',
                borderRadius: '12px',
                border: '1px dashed #CBD5E1',
              }}
            >
              <AlertCircle size={44} color="#94A3B8" style={{ margin: '0 auto 12px' }} />
              <h4 style={{ margin: '0 0 6px 0', color: '#0A192F', fontSize: '1.1rem' }}>
                No cases found matching your search.
              </h4>
              <p style={{ color: '#64748B', fontSize: '0.88rem', margin: '0 0 18px 0' }}>
                Try adjusting your search keywords or resetting the status filter to see all court matters.
              </p>
              <button
                type="button"
                className="client-btn-primary"
                onClick={() => {
                  setCaseSearchQuery('');
                  setCaseFilterStatus('All');
                }}
              >
                Reset Search & Show All Matters
              </button>
            </div>
          ) : (
            filteredCases.map((c) => (
              <div key={c.id} className="client-case-card" style={{ padding: '22px 24px' }}>
                <div className="client-case-top">
                  <div>
                    <span className="client-case-no" style={{ fontSize: '1.2rem', color: '#0A192F', fontWeight: '800' }}>
                      {c.caseNumber}
                    </span>
                    {c.cnrNumber && c.cnrNumber !== 'PENDING-FILING' ? (
                      <span className="client-case-cnr" style={{ marginLeft: '10px' }}>CNR: {c.cnrNumber}</span>
                    ) : (
                      <span className="client-case-cnr" style={{ marginLeft: '10px', background: '#FEF3C7', color: '#92400E', padding: '2px 8px', borderRadius: '4px', fontSize: '0.78rem' }}>
                        CNR: Pending Filing
                      </span>
                    )}
                    <div style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '4px' }}>
                      Matter Type: <strong>{c.matterType}</strong> • Filed: {c.filingDate}
                    </div>
                  </div>
                  <span className={`status-badge ${c.statusType || 'scheduled'}`} style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                    ● {c.status}
                  </span>
                </div>

                <div className="client-case-parties" style={{ fontSize: '1.05rem', margin: '14px 0 10px 0', fontWeight: '600' }}>
                  {c.parties}
                </div>

                <div className="client-case-meta" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', margin: '14px 0', gap: '12px' }}>
                  <span>
                    <Scale size={16} /> Court: <strong>{c.court}</strong>
                  </span>
                  <span>
                    <User size={16} /> Assigned Advocate: <strong>{c.advocate}</strong>
                  </span>
                  <span>
                    <Calendar size={16} /> Next Hearing: <strong style={{ color: '#B45309' }}>{c.nextHearingDate}</strong>
                  </span>
                </div>

                {/* Progress Milestones */}
                <div className="case-progress-wrap" style={{ background: '#F8FAFC', padding: '14px 16px', borderRadius: '8px' }}>
                  <div className="case-progress-info">
                    <strong>Current Stage: {c.stage}</strong>
                    <span>{c.progress}% Case Lifecycle Completed</span>
                  </div>
                  <div className="case-progress-bar" style={{ height: '8px' }}>
                    <div className="case-progress-fill" style={{ width: `${c.progress}%` }} />
                  </div>
                </div>

                <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    className="client-btn-primary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => setSelectedCaseDetail(c)}
                  >
                    <FileText size={15} /> Case Timeline & Documents
                  </button>
                  <button
                    className="client-btn-secondary"
                    style={{ color: '#0A192F', background: '#FFFFFF', border: '1px solid #CBD5E1', fontSize: '0.85rem' }}
                    onClick={() => {
                      setSelectedUploadCaseNumber(c.caseNumber);
                      setShowUploadDocModal(true);
                    }}
                  >
                    <Upload size={15} /> Upload Documents
                  </button>
                  <button
                    className="client-btn-secondary"
                    style={{ color: '#065F46', background: '#ECFDF5', border: '1px solid #A7F3D0', fontSize: '0.85rem', fontWeight: 600 }}
                    onClick={() => {
                      setSelectedAdvocateEmail((c.advocateEmail || 'rajeshwar.rao@nyaysetu.in').toLowerCase().trim());
                      setActiveChatCaseNumber(c.caseNumber);
                      if (onNavigate) {
                        onNavigate('client-messages');
                      }
                    }}
                  >
                    <MessageSquare size={15} /> Message Advocate
                  </button>
                  <button
                    className="client-btn-secondary"
                    style={{ color: '#0A192F', background: '#FFFFFF', border: '1px solid #CBD5E1', fontSize: '0.85rem' }}
                    onClick={() => {
                      setSelectedAdvocateForBooking(c.advocate || c.advocateName);
                      setShowBookModal(true);
                    }}
                  >
                    <Calendar size={15} /> Book Consultation
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  // 3. FIND ADVOCATE VIEW
  const renderFindAdvocate = () => {
    const advocates = nyaySetuDataService.getAdvocates(advocateSearchQuery, advocateSpecialization);

    return (
      <div className="client-card">
        <div className="client-card-header">
          <div>
            <h2 className="client-card-title" style={{ fontSize: '1.3rem' }}>
              <Scale size={24} /> Verified Advocate Directory
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
              Find and consult licensed Bar Council advocates across Bombay High Court and District Courts.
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
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['All', 'Commercial', 'Civil', 'Criminal', 'Constitutional'].map((sp) => (
              <button
                key={sp}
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
                  <div className="advocate-meta-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', color: '#0A192F', fontSize: '14px', lineHeight: 1.45, minWidth: 0 }}>
                    <Briefcase size={15} color="#D4AF37" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', flex: 1, minWidth: 0 }}>
                      <strong style={{ color: '#0A192F', fontWeight: 700 }}>Practice:</strong>
                      <span className="meta-val" style={{ color: '#1E293B', fontWeight: 500, wordBreak: 'break-word' }}>
                        {adv.practiceArea?.trim() ? adv.practiceArea : 'Not specified'}
                      </span>
                    </span>
                  </div>
                  <div className="advocate-meta-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', color: '#0A192F', fontSize: '14px', lineHeight: 1.45, minWidth: 0 }}>
                    <Scale size={15} color="#D4AF37" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', flex: 1, minWidth: 0 }}>
                      <strong style={{ color: '#0A192F', fontWeight: 700 }}>Courts:</strong>
                      <span className="meta-val" style={{ color: '#1E293B', fontWeight: 500, wordBreak: 'break-word' }}>
                        {adv.courts?.trim() ? adv.courts : 'Not specified'}
                      </span>
                    </span>
                  </div>
                  <div className="advocate-meta-item" style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', color: '#0A192F', fontSize: '14px', lineHeight: 1.45, minWidth: 0 }}>
                    <Award size={15} color="#D4AF37" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', flex: 1, minWidth: 0 }}>
                      <strong style={{ color: '#0A192F', fontWeight: 700 }}>Experience:</strong>
                      <span className="meta-val" style={{ color: '#1E293B', fontWeight: 500, wordBreak: 'break-word' }}>
                        {adv.experience?.trim() ? adv.experience : 'Not specified'}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="advocate-footer" style={{ borderTop: '1px solid #E2E8F0', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginTop: 'auto' }}>
                  <button
                    type="button"
                    className="client-link-btn"
                    onClick={() => setShowAdvocateProfileModal(adv)}
                    style={{ fontSize: '13.5px', fontWeight: 600, color: '#0A192F', background: 'none', border: 'none', cursor: 'pointer', padding: '6px 0', textDecoration: 'underline' }}
                  >
                    View Profile & Record
                  </button>
                  <button
                    type="button"
                    className="client-btn-primary"
                    style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
                    onClick={() => {
                      setSelectedAdvocateForBooking(adv.name);
                      if (onNavigate) {
                        onNavigate('client-book-consultation');
                      } else {
                        setShowBookModal(true);
                      }
                    }}
                  >
                    <Calendar size={15} /> Book Consultation
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 4. BOOK CONSULTATION VIEW
  const renderBookConsultation = () => (
    <div className="premium-consult-card">
      {/* Top Header */}
      <div className="premium-consult-header">
        <div className="premium-header-left">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('client-dashboard')}
            className="premium-consult-back-btn"
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft size={19} />
          </button>
          <div className="premium-header-icon-badge">
            <Calendar size={22} color="#D4AF37" />
          </div>
          <div>
            <h2 className="premium-consult-title">
              Book Legal Consultation
            </h2>
            <p className="premium-consult-subtitle">
              Schedule an encrypted 1-on-1 legal consultation with verified counsel.
            </p>
          </div>
        </div>
      </div>

      {/* Redesigned Client Information Profile Card */}
      <div className="premium-client-profile-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div className="premium-profile-avatar">
            {clientName.charAt(0)}
          </div>
          <div>
            <div className="premium-profile-name">
              <span>{clientName}</span>
              <span className="premium-profile-badge">
                ✓ Verified Client Account
              </span>
            </div>
            <div className="premium-profile-meta">
              <span className="premium-profile-meta-item">
                <Mail size={13.5} color="#B8972E" /> {clientEmail}
              </span>
              <span className="premium-profile-meta-item">
                <Phone size={13.5} color="#B8972E" /> {user?.mobile || '+91 98200 12345'}
              </span>
            </div>
          </div>
        </div>
        <span className="premium-profile-pill">
          Linked Client Profile
        </span>
      </div>

      <form onSubmit={handleBookingSubmit} style={{ marginTop: '4px' }}>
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
              const slots = nyaySetuDataService.getAdvocateAvailableSlots(val, clientBookingDate);
              setClientAvailableSlots(slots);
              if (slots && slots.length > 0) {
                setClientSelectedTimeSlot(slots[0].time);
              } else {
                setClientSelectedTimeSlot('');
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
          <div>
            <div className="premium-form-label">
              <span className="premium-form-label-title">
                Consultation Mode <span className="premium-required-star">*</span>
              </span>
            </div>
            <select
              name="mode"
              className="premium-form-control"
              value={clientBookingMode}
              onChange={(e) => setClientBookingMode(e.target.value)}
            >
              <option value="Audio Call">Audio Call (30 Mins • ₹1,500)</option>
              <option value="In-Person Meeting">In-Person Meeting (60 Mins • ₹3,500)</option>
            </select>
          </div>

          <div>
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
              value={clientBookingDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setClientBookingDate(e.target.value)}
            />
          </div>
        </div>

        {/* Preferred Time Slot */}
        <div className="premium-form-group">
          <div className="premium-form-label">
            <span className="premium-form-label-title">
              Preferred Time Slot (12-Hour AM/PM Format) <span className="premium-required-star">*</span>
            </span>
            <span className={clientAvailableSlots.length > 0 ? 'premium-slot-badge-available' : 'premium-slot-badge-booked'}>
              {clientAvailableSlots.length > 0
                ? `✓ ${clientAvailableSlots.length} available slots`
                : `✕ Fully booked on ${clientBookingDate}`}
            </span>
          </div>

          {clientAvailableSlots.length > 0 ? (
            <select
              name="time"
              className="premium-form-control"
              value={clientSelectedTimeSlot}
              onChange={(e) => setClientSelectedTimeSlot(e.target.value)}
              required
            >
              {clientAvailableSlots.map((slot) => (
                <option key={slot.id || slot.time} value={slot.time}>
                  {slot.label || slot.time}
                </option>
              ))}
            </select>
          ) : (
            <div style={{
              padding: '13px 16px',
              background: '#FEF2F2',
              border: '1.5px solid #FCA5A5',
              borderRadius: '10px',
              color: '#991B1B',
              fontSize: '13.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxSizing: 'border-box'
            }}>
              <span>⚠️</span>
              <span>Selected advocate has no open slots on {clientBookingDate}. Please choose another date above.</span>
            </div>
          )}
        </div>

        {/* Brief Note / Matter Details */}
        <div className="premium-form-group">
          <div className="premium-form-label">
            <span className="premium-form-label-title">
              Brief Note / Matter Details <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }}>(Optional)</span>
            </span>
          </div>
          <textarea
            name="purpose"
            rows="3"
            className="premium-form-control"
            placeholder="Describe your legal query, case details or urgent relief required (optional)..."
            defaultValue="Discussion regarding Notice of Motion in Commercial Summary Suit CS/1402/2023."
          />
        </div>

        {/* Attach Case Document / Legal Notice */}
        <div className="premium-form-group">
          <div className="premium-form-label">
            <span className="premium-form-label-title">
              Attach Case Document / Legal Notice <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500 }}>(Optional)</span>
            </span>
            <span className="premium-label-badge">
              PDF, DOC, DOCX, JPG, PNG up to 10MB
            </span>
          </div>
          <div className="premium-doc-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
              <div className="premium-doc-icon-wrap">
                <FileText size={22} color={clientAttachedDoc ? '#16A34A' : '#0A192F'} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className={`premium-doc-title ${clientAttachedDoc ? 'attached' : ''}`}>
                  {clientAttachedDoc ? clientAttachedDoc.name : 'No document attached'}
                </div>
                <div className="premium-doc-desc">
                  {clientAttachedDoc
                    ? `${(clientAttachedDoc.size / 1024).toFixed(1)} KB • Attached for counsel review`
                    : 'Attach agreement, FIR copy, or notice for counsel review prior to consultation'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              {clientAttachedDoc && (
                <button
                  type="button"
                  onClick={() => setClientAttachedDoc(null)}
                  className="premium-doc-remove-btn"
                >
                  Remove
                </button>
              )}
              <label className="premium-doc-btn" style={{ margin: 0 }}>
                <Upload size={15} color="#D4AF37" />
                <span>{clientAttachedDoc ? 'Change Document' : 'Attach Document'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  style={{ display: 'none' }}
                  onChange={handleClientFileAttachment}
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
          <span>All consultations on NyaySetu are privileged under Section 126 of the Evidence Act / BSA 2023 &amp; end-to-end encrypted.</span>
        </div>

        {/* Buttons */}
        <div className="premium-form-actions">
          <button
            type="button"
            className="premium-btn-secondary"
            onClick={() => onNavigate && onNavigate('client-dashboard')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="premium-btn-primary"
            disabled={clientAvailableSlots.length === 0}
          >
            <CheckCircle2 size={18} color="#0A192F" strokeWidth={2.4} />
            <span>Confirm &amp; Send Consultation Request</span>
          </button>
        </div>
      </form>
    </div>
  );

  // 4B. STANDALONE UPLOAD CASE DOCUMENT VIEW
  const renderUploadDocument = () => (
    <div className="upload-doc-card">
      {/* Header */}
      <div className="upload-doc-header">
        <div className="upload-doc-header-left">
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('client-dashboard')}
            className="upload-doc-back-btn"
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft size={19} />
          </button>
          <div>
            <h2 className="upload-doc-title">
              <div className="upload-doc-title-icon">
                <Upload size={18} color="#D6AD45" strokeWidth={2.4} />
              </div>
              <span>Upload Case Document</span>
            </h2>
            <p className="upload-doc-subtitle">
              Upload and securely link legal documents, pleadings, evidence, and filings to your case matter.
            </p>
          </div>
        </div>
      </div>

      {/* 256-Bit Encrypted Storage Security Information Card */}
      <div className="upload-doc-security-banner">
        <div className="upload-doc-security-left">
          <div className="upload-doc-shield-box">
            <Shield size={20} color="#183B65" strokeWidth={2.4} />
          </div>
          <div className="upload-doc-security-text">
            <span className="upload-doc-security-title">256-Bit Encrypted Storage:</span>
            <span className="upload-doc-security-desc">Documents are stored securely and automatically shared with your assigned Advocate.</span>
          </div>
        </div>
        <div className="upload-doc-client-pill">
          <span>Client:</span>
          <strong>{clientName}</strong>
        </div>
      </div>

      <form onSubmit={handleUploadDocumentSubmit} className="upload-doc-form">
        {/* 1. Select Case * */}
        <div className="upload-doc-field">
          <label className="upload-doc-label">
            Select Case <span className="upload-doc-req">*</span>
          </label>
          <div className="upload-doc-input-wrapper">
            <select
              name="caseNumber"
              className="upload-doc-select"
              value={selectedUploadCaseNumber || cases[0]?.caseNumber || ''}
              onChange={(e) => setSelectedUploadCaseNumber(e.target.value)}
              required
            >
              {cases.length === 0 ? (
                <option value="">No registered cases found</option>
              ) : (
                cases.map((c) => (
                  <option key={c.id || c.caseNumber} value={c.caseNumber}>
                    {c.caseNumber} - {c.parties} ({c.court || 'Court'})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* 2-Column Grid: Document Title & Document Category */}
        <div className="upload-doc-grid-2">
          {/* 2. Document Title * */}
          <div className="upload-doc-field">
            <label className="upload-doc-label">
              Document Title <span className="upload-doc-req">*</span>
            </label>
            <input
              type="text"
              name="docTitle"
              className="upload-doc-input"
              placeholder="e.g. Bank Statement / Identity Proof / Resolution"
              required
            />
          </div>

          {/* 3. Document Category * */}
          <div className="upload-doc-field">
            <label className="upload-doc-label">
              Document Category <span className="upload-doc-req">*</span>
            </label>
            <div className="upload-doc-input-wrapper">
              <select
                name="category"
                className="upload-doc-select"
                defaultValue="Evidence & Supporting Documents"
                required
              >
                <option value="Identity & KYC Documents">Identity & KYC Documents</option>
                <option value="Evidence & Supporting Documents">Evidence & Supporting Documents</option>
                <option value="Financial Records">Financial Records</option>
                <option value="Agreements & Contracts">Agreements & Contracts</option>
                <option value="FIR & Police Documents">FIR & Police Documents</option>
                <option value="Legal Notices">Legal Notices</option>
                <option value="Signed Pleadings & Affidavits">Signed Pleadings & Affidavits</option>
                <option value="Court Orders & Judgments">Court Orders & Judgments</option>
                <option value="Other Documents">Other Documents</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4. Select PDF / Scanned File * */}
        <div className="upload-doc-field">
          <div className="upload-doc-label-row">
            <label className="upload-doc-label" style={{ marginBottom: 0 }}>
              Select PDF / Scanned File <span className="upload-doc-req">*</span>
            </label>
            <span className="upload-doc-format-badge">
              PDF, DOC, DOCX, JPG, PNG (Max 10 MB)
            </span>
          </div>

          <div
            className={`upload-doc-dropzone ${isDragActive ? 'drag-active' : ''} ${selectedUploadFile ? 'has-file' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragLeave={() => setIsDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleDirectFileSelection(file);
            }}
            onClick={() => {
              if (!selectedUploadFile) {
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              type="file"
              ref={fileInputRef}
              id="uploadDocFileInput"
              name="docFile"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
              className="upload-doc-file-hidden"
              onChange={handleFileSelection}
            />

            {!selectedUploadFile ? (
              <div className="upload-dropzone-inner">
                <div className="upload-dropzone-icon-box">
                  <Upload size={28} color="#D6AD45" strokeWidth={2.2} />
                </div>
                <div className="upload-dropzone-content">
                  <div className="upload-dropzone-primary">
                    <span>Drag &amp; drop document here, or</span>
                    <button
                      type="button"
                      className="upload-dropzone-browse-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                    >
                      <Upload size={14} color="#D6AD45" />
                      <span>Choose File</span>
                    </button>
                  </div>
                  <p className="upload-dropzone-formats">
                    Supported formats: PDF, DOC, DOCX, JPG, PNG (Maximum 10 MB)
                  </p>
                </div>
              </div>
            ) : (
              <div className="upload-file-selected-card" onClick={(e) => e.stopPropagation()}>
                <div className="upload-file-selected-left">
                  <div className="upload-file-selected-icon">
                    <FileText size={22} color="#15803D" strokeWidth={2.2} />
                  </div>
                  <div className="upload-file-selected-info">
                    <div className="upload-file-selected-name" title={selectedUploadFile.name}>
                      {selectedUploadFile.name}
                    </div>
                    <div className="upload-file-selected-meta">
                      <span>{(selectedUploadFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                      <span>•</span>
                      <span className="upload-file-ready-tag">
                        <CheckCircle2 size={13} color="#15803D" strokeWidth={2.4} /> Ready for upload &amp; counsel review
                      </span>
                    </div>
                  </div>
                </div>
                <div className="upload-file-selected-actions">
                  <button
                    type="button"
                    className="upload-file-change-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Change File
                  </button>
                  <button
                    type="button"
                    className="upload-file-remove-btn"
                    title="Remove selected file"
                    aria-label="Remove selected file"
                    onClick={() => {
                      setSelectedUploadFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 5. Description (Optional) */}
        <div className="upload-doc-field">
          <label className="upload-doc-label">
            Description <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>(Optional)</span>
          </label>
          <textarea
            name="docDescription"
            className="upload-doc-textarea"
            placeholder="Add brief details or notes for your counsel..."
            rows="3"
            value={uploadDescription}
            onChange={(e) => setUploadDescription(e.target.value)}
          />
        </div>

        {/* 6. Cancel & Upload Document Buttons */}
        <div className="upload-doc-actions">
          <button
            type="button"
            className="upload-doc-btn-secondary"
            onClick={() => {
              setSelectedUploadFile(null);
              setUploadDescription('');
              if (onNavigate) {
                onNavigate('client-dashboard');
              }
            }}
            disabled={isUploadingDoc}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="upload-doc-btn-primary"
            disabled={isUploadingDoc}
          >
            {isUploadingDoc ? (
              <span className="upload-doc-btn-loading">
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Uploading to Vault...</span>
              </span>
            ) : (
              <span className="upload-doc-btn-content">
                <Upload size={17} color="#0B1930" strokeWidth={2.4} />
                <span>Upload &amp; Share with Counsel</span>
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );

  // 5. MY APPOINTMENTS VIEW
  const renderAppointments = () => (
    <div className="client-card">
      <div className="client-card-header">
        <div>
          <h2 className="client-card-title" style={{ fontSize: '1.3rem' }}>
            <Calendar size={24} /> My Consultation Appointments
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Review upcoming sessions, completed consultations, and direct connection details.
          </p>
        </div>
        <button
          className="client-btn-primary"
          onClick={() => {
            setSelectedAdvocateForBooking('Adv. Rajeshwar Rao');
            setShowBookModal(true);
          }}
        >
          <Plus size={16} /> Book New Consultation
        </button>
      </div>

      {consultations.length === 0 ? (
        <p style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>No consultation appointments recorded.</p>
      ) : (
        consultations.map((apt) => (
          <div key={apt.id} className="apt-card" style={{ padding: '20px', marginBottom: '16px' }}>
            <div className="apt-left">
              <div className="apt-icon" style={{ width: '50px', height: '50px' }}>
                {apt.mode.includes('Person') ? <Scale size={24} /> : <Phone size={24} />}
              </div>
              <div className="apt-info">
                <h4 style={{ fontSize: '1.05rem', color: '#0A192F' }}>{apt.advocateName}</h4>
                <p style={{ fontSize: '0.88rem', color: '#334155' }}>
                  <strong>{apt.mode}</strong> • {apt.dateTime}
                </p>
                <p style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '4px' }}>
                  Matter: {apt.purpose}
                </p>
                <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  <span className={`status-badge ${apt.status === 'Scheduled' || apt.status === 'Approved' ? 'scheduled' : apt.status === 'Rejected' || apt.status === 'Cancelled' ? 'rejected' : 'pending'}`} style={{ whiteSpace: 'nowrap', ...(apt.status === 'Rejected' || apt.status === 'Cancelled' ? { background: 'rgba(239, 68, 68, 0.12)', color: '#DC2626' } : {}) }}>
                    ● Status: {apt.status === 'Scheduled' ? 'Approved & Scheduled' : apt.status}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: '#64748B' }}>Fee: {apt.fee}</span>
                </div>
              </div>
            </div>

            <div className="apt-right" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
              {(apt.status === 'Scheduled' || apt.status === 'Accepted' || apt.status === 'Confirmed') && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#059669', background: '#ECFDF5', padding: '6px 12px', borderRadius: '8px', fontSize: '0.84rem', fontWeight: 600, border: '1px solid #A7F3D0' }}>
                  <CheckCircle2 size={16} color="#059669" /> Consultation Confirmed
                </div>
              )}
              {apt.status === 'Converted to Case' && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#065F46', background: '#ECFDF5', padding: '6px 12px', borderRadius: '8px', fontSize: '0.84rem', fontWeight: 600, border: '1px solid #A7F3D0' }}>
                  <CheckCircle2 size={16} color="#059669" /> Case Registered in My Cases
                </div>
              )}
              {apt.status === 'Completed' && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#1E3A8A', background: '#EFF6FF', padding: '6px 12px', borderRadius: '8px', fontSize: '0.84rem', fontWeight: 600, border: '1px solid #BFDBFE' }}>
                  <CheckCircle2 size={16} color="#2563EB" /> Consultation Completed
                </div>
              )}
              {apt.status === 'Pending' && (
                <span style={{ fontSize: '0.8rem', color: '#B45309', background: 'rgba(245, 158, 11, 0.12)', padding: '6px 12px', borderRadius: '8px', fontWeight: 600, border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                  Awaiting Advocate Confirmation
                </span>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );

  // 6. DOCUMENTS VIEW (Workflow 4)
  const renderDocuments = () => {
    const q = docSearchQuery.toLowerCase().trim();
    const sharedByAdvCount = documents.filter((d) => d.sharedBy === 'advocate').length;
    const uploadedByClientCount = documents.filter((d) => d.sharedBy !== 'advocate').length;
    const legalNoticeCount = documents.filter((d) => d.isLegalNotice || d.category?.includes('Notice')).length;

    const filteredDocs = documents.filter((doc) => {
      if (docFilterMode === 'From Advocate' && doc.sharedBy !== 'advocate') return false;
      if (docFilterMode === 'My Uploads' && doc.sharedBy === 'advocate') return false;
      if (docFilterMode === 'Legal Notices' && !doc.isLegalNotice && !doc.category?.includes('Notice')) return false;
      if (!q) return true;
      return (
        (doc.title || '').toLowerCase().includes(q) ||
        (doc.category || '').toLowerCase().includes(q) ||
        (doc.caseNumber || '').toLowerCase().includes(q) ||
        (doc.advocateName || '').toLowerCase().includes(q)
      );
    });

    const handleOpenUpload = () => {
      if (onNavigate) {
        onNavigate('client-upload-document');
      } else {
        setShowUploadDocModal(true);
      }
    };

    return (
      <div className="client-vault-page">
        {/* Luxury Navy & Champagne Gold Hero Banner */}
        <div className="client-vault-hero">
          <div className="client-vault-hero-left">
            <div className="client-vault-hero-icon">
              <Shield size={24} />
            </div>
            <div>
              <div className="client-vault-hero-title-row">
                <h2 className="client-vault-hero-title">Case Documents &amp; Secure Vault</h2>
                <span className="client-vault-security-pill">
                  <CheckCircle2 size={12} /> AES-256 Protected
                </span>
              </div>
              <p className="client-vault-hero-subtitle">
                Access court pleadings, plaints, statutory notices, and evidence shared with your counsel under Section 126 BSA 2023 privilege.
              </p>
            </div>
          </div>
          <div className="client-vault-hero-actions">
            <button type="button" className="client-btn-primary" onClick={handleOpenUpload}>
              <Upload size={16} /> Upload Case Document
            </button>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="client-vault-stats-row">
          <div className="client-vault-stat-card">
            <div className="client-vault-stat-icon navy">
              <FileText size={19} />
            </div>
            <div>
              <div className="client-vault-stat-value">{documents.length}</div>
              <div className="client-vault-stat-label">Total Vault Files</div>
            </div>
          </div>
          <div className="client-vault-stat-card">
            <div className="client-vault-stat-icon gold">
              <Scale size={19} />
            </div>
            <div>
              <div className="client-vault-stat-value">{sharedByAdvCount}</div>
              <div className="client-vault-stat-label">Shared by Advocate</div>
            </div>
          </div>
          <div className="client-vault-stat-card">
            <div className="client-vault-stat-icon blue">
              <User size={19} />
            </div>
            <div>
              <div className="client-vault-stat-value">{uploadedByClientCount}</div>
              <div className="client-vault-stat-label">Uploaded by You</div>
            </div>
          </div>
          <div className="client-vault-stat-card">
            <div className="client-vault-stat-icon emerald">
              <Shield size={19} />
            </div>
            <div>
              <div className="client-vault-stat-value">{legalNoticeCount}</div>
              <div className="client-vault-stat-label">Legal Notices</div>
            </div>
          </div>
        </div>

        {/* Filter Toolbar & Documents Grid */}
        <div className="client-vault-panel">
          <div className="client-vault-toolbar">
            <div className="client-vault-filter-pills">
              {['All', 'From Advocate', 'My Uploads', 'Legal Notices'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`client-vault-filter-btn ${docFilterMode === mode ? 'active' : ''}`}
                  onClick={() => setDocFilterMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="client-vault-search-wrap">
              <Search size={15} className="client-vault-search-icon" />
              <input
                type="text"
                className="client-vault-search-input"
                placeholder="Search by document, case no., or category..."
                value={docSearchQuery}
                onChange={(e) => setDocSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredDocs.length === 0 ? (
            <div className="client-vault-empty">
              <FileText size={40} color="#94A3B8" style={{ margin: '0 auto 10px' }} />
              <h4 style={{ margin: '0 0 6px', color: '#0A192F', fontSize: '1.05rem', fontWeight: 700 }}>
                {documents.length === 0 ? 'Your Secure Vault is Empty' : 'No Matching Documents Found'}
              </h4>
              <p style={{ margin: '0 0 16px', fontSize: '0.86rem', color: '#64748B' }}>
                {documents.length === 0
                  ? 'Upload KYC proofs, agreements, or case evidence to share securely with your assigned counsel.'
                  : 'Try clearing your search or switching the category filter above.'}
              </p>
              <button type="button" className="client-btn-primary" onClick={handleOpenUpload}>
                <Upload size={15} /> Upload Case Document
              </button>
            </div>
          ) : (
            <div className="client-vault-grid">
              {filteredDocs.map((doc) => (
                <div key={doc.id} className="client-vault-doc-card">
                  <div>
                    <div className="client-vault-doc-top">
                      <div className="client-vault-doc-identity">
                        <div className="client-vault-doc-icon-box">
                          <FileText size={20} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="client-vault-doc-category">{doc.category || 'Case Document'}</div>
                          <div className="client-vault-doc-case">Case: {doc.caseNumber || 'General'}</div>
                        </div>
                      </div>
                      <span className="client-vault-doc-size">{doc.size || 'File'}</span>
                    </div>

                    <h4 className="client-vault-doc-title">{doc.title}</h4>
                  </div>

                  {(doc.isLegalNotice || doc.category?.includes('Notice')) && (
                    <div style={{ background: 'rgba(212, 175, 55, 0.12)', border: '1px solid rgba(212, 175, 55, 0.38)', borderRadius: '8px', padding: '8px 11px', fontSize: '0.8rem', color: '#854D0E', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                      <span>⚖️ <strong>Category:</strong> {doc.classification || doc.category || 'Legal Notice'} • Ref: <code>{doc.refNo || doc.caseNumber || doc.id}</code></span>
                      <span style={{ background: nyaySetuDataService.getNoticeSharingStatus(doc) === 'Delivered' ? '#DBEAFE' : '#DCFCE7', color: nyaySetuDataService.getNoticeSharingStatus(doc) === 'Delivered' ? '#1D4ED8' : '#15803D', padding: '2px 8px', borderRadius: '10px', fontWeight: 700, fontSize: '0.72rem' }}>
                        ● {nyaySetuDataService.getNoticeSharingStatus(doc)}
                      </span>
                    </div>
                  )}

                  <div className="client-vault-doc-meta">
                    <span>Created: <strong>{doc.date || 'Recently'}</strong></span>
                    <span>Advocate: <strong style={{ color: '#0A192F' }}>{doc.sharedBy === 'advocate' ? (doc.advocateName || 'Assigned Counsel') : 'You (Client)'}</strong></span>
                  </div>

                  <div className="client-vault-doc-footer">
                    <span className="client-vault-encrypted-tag">
                      <Shield size={12} /> 256-bit Encrypted
                    </span>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {(doc.isLegalNotice || doc.category?.includes('Notice')) && (
                        <button
                          type="button"
                          className="client-btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                          onClick={() => setSelectedNoticeForPreview(doc)}
                        >
                          View PDF
                        </button>
                      )}
                      <button
                        type="button"
                        className="client-vault-download-btn"
                        onClick={async () => {
                          if (doc.isLegalNotice || doc.category?.includes('Notice')) {
                            await handleDownloadClientNoticeDirectly(doc);
                          } else {
                            const success = await nyaySetuDataService.downloadDocumentFile(doc);
                            if (success) {
                              showToast(`⬇️ "${doc.title}" downloaded.`);
                            }
                          }
                        }}
                      >
                        <Download size={14} /> {(doc.isLegalNotice || doc.category?.includes('Notice')) ? 'Download PDF' : 'Download'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // 7. PAYMENTS VIEW
  const renderPayments = () => (
    <div className="client-card">
      <div className="client-card-header">
        <div>
          <h2 className="client-card-title" style={{ fontSize: '1.3rem' }}>
            <CreditCard size={24} /> Legal Fees & Payment Records
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            View advocate retainers, court fee schedules, and download instant GST-compliant tax receipts.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
        {payments.map((p) => (
          <div
            key={p.id}
            style={{
              border: '1px solid rgba(10, 25, 47, 0.08)',
              borderRadius: '12px',
              padding: '16px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
              background: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ flex: '1 1 260px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                <h4 style={{ margin: 0, fontSize: '1.02rem', color: '#0A192F', lineHeight: 1.35 }}>{p.title}</h4>
                <span
                  className={`status-badge ${p.status === 'SUCCESS' ? 'disposed' : 'pending'}`}
                  style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                >
                  ● {p.status}
                </span>
              </div>
              <div style={{ fontSize: '0.84rem', color: '#64748B', lineHeight: 1.45 }}>
                Receipt / Inv No: <strong style={{ color: '#0A192F' }}>{p.receiptNo}</strong> • Date: {p.date} • {p.method}
              </div>
              {p.subtitle && (
                <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '4px', lineHeight: 1.4 }}>
                  {p.subtitle}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: p.status === 'SUCCESS' ? '#0A192F' : '#B45309' }}>
                {p.amount}
              </div>
              {p.status === 'PENDING' ? (
                <button
                  type="button"
                  className="client-btn-primary"
                  onClick={() => setShowPaymentModal(p)}
                >
                  Pay Now
                </button>
              ) : (
                <button
                  type="button"
                  className="client-btn-secondary"
                  style={{
                    color: '#0A192F',
                    background: '#FFFFFF',
                    border: '1.5px solid #CBD5E1',
                    borderRadius: '8px',
                    padding: '7px 14px',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                  onClick={() => {
                    setSelectedReceiptModal(p);
                    handleDownloadReceiptPdf(p);
                  }}
                >
                  <Download size={14} /> Receipt
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // 8. MESSAGES VIEW (Advocate Communication)
  const renderMessages = () => (
    <div className="client-card" style={{ padding: '0', overflow: 'hidden' }}>
      <div className="chat-container">
        {/* Top Header matching reference dark navy luxury theme */}
        <div className="chat-header">
          <div className="chat-partner">
            <div className="chat-partner-avatar">
              {assignedAdvocateName ? assignedAdvocateName.replace(/^Adv\.?\s*/i, '').charAt(0) : 'R'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h4 style={{ margin: 0, fontSize: '1rem', color: '#FFFFFF', fontWeight: 700 }}>
                  {assignedAdvocateName}
                </h4>
                <span style={{ fontSize: '0.68rem', backgroundColor: 'rgba(212, 175, 55, 0.2)', color: '#F3E5AB', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(212, 175, 55, 0.4)' }}>
                  Assigned Counsel
                </span>
              </div>
              <span style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>
                {activeChatCase.court || 'Bombay High Court'} • Case: {effectiveCaseNumber}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {clientConversations && clientConversations.length > 1 && (
              <select
                value={assignedAdvocateEmail}
                onChange={(e) => {
                  const newAdvEmail = e.target.value;
                  setSelectedAdvocateEmail(newAdvEmail);
                  const matched = clientConversations.find((c) => c.advocateEmail === newAdvEmail);
                  if (matched && matched.caseNumber) {
                    setActiveChatCaseNumber(matched.caseNumber);
                  }
                }}
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  color: '#F3E5AB',
                  border: '1px solid rgba(212, 175, 55, 0.5)',
                  borderRadius: '6px',
                  padding: '5px 10px',
                  fontSize: '0.8rem',
                  outline: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
                title="Select Advocate Channel"
              >
                {clientConversations.map((conv) => (
                  <option key={conv.key} value={conv.advocateEmail} style={{ background: '#0A192F', color: '#FFFFFF' }}>
                    {conv.advocateName} ({conv.caseNumber || 'General'})
                  </option>
                ))}
              </select>
            )}

            {(!clientConversations || clientConversations.length <= 1) && cases && cases.length > 1 && (
              <select
                value={effectiveCaseNumber}
                onChange={(e) => setActiveChatCaseNumber(e.target.value)}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#F3E5AB',
                  border: '1px solid rgba(212, 175, 55, 0.4)',
                  borderRadius: '6px',
                  padding: '5px 8px',
                  fontSize: '0.78rem',
                  outline: 'none',
                  cursor: 'pointer',
                }}
                title="Select case conversation"
              >
                {cases.map((c) => (
                  <option key={c.id || c.caseNumber} value={c.caseNumber} style={{ background: '#0A192F', color: '#FFFFFF' }}>
                    {c.caseNumber} - {c.matterType || c.title || 'Case'}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              className="client-btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
              onClick={() => {
                setSelectedAdvocateForBooking(assignedAdvocateName);
                setShowBookModal(true);
              }}
            >
              <Calendar size={14} /> Book Consultation
            </button>
          </div>
        </div>

        {/* Chat message history container */}
        <div className="chat-messages-area" ref={chatScrollRef}>
          {messages.length === 0 ? (
            <div style={{ margin: 'auto', textAlign: 'center', padding: '50px 20px', color: '#64748B' }}>
              <MessageSquare size={40} color="#CBD5E1" style={{ margin: '0 auto 10px' }} />
              <h4 style={{ margin: '0 0 6px', color: '#0A192F', fontSize: '1rem', fontWeight: 700 }}>
                No messages yet. Start your conversation.
              </h4>
              <p style={{ margin: 0, fontSize: '0.85rem' }}>
                {assignedAdvocateEmail || assignedAdvocateUid ? (
                  <>
                    Direct Legal Channel with {assignedAdvocateName} • Case <strong>{effectiveCaseNumber}</strong>.
                  </>
                ) : (
                  'No assigned counsel yet. Book a consultation or wait for case assignment to message your advocate.'
                )}
              </p>
            </div>
          ) : (
            deduplicateMessages(messages).map((m) => {
              const isMine =
                m.senderEmail?.toLowerCase() === clientEmail.toLowerCase() ||
                m.senderRole === 'client' ||
                m.senderUid === clientUid;

              return (
                <div key={m.id || m.timestamp} className={`message-bubble ${isMine ? 'mine' : 'theirs'}`}>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: '700',
                      marginBottom: '4px',
                      color: isMine ? '#F3E5AB' : '#0A192F',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <span>{isMine ? 'You (Client)' : `${m.senderName || assignedAdvocateName} (Assigned Counsel)`}</span>
                    {!isMine && (
                      <span style={{ fontSize: '0.68rem', backgroundColor: '#E0F2FE', color: '#0369A1', padding: '1px 6px', borderRadius: '4px', fontWeight: 600 }}>
                        Verified Counsel
                      </span>
                    )}
                  </div>

                  {m.text && (
                    <div style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                      {m.text}
                    </div>
                  )}

                  {/* Document Attachment Preview Card */}
                  {m.attachment && (
                    <div style={{ marginTop: m.text ? '8px' : '0' }}>
                      {(m.attachment.fileType === 'image' || m.attachment.type?.includes('image')) && (m.attachment.url || m.attachment.dataUrl) && (
                        <div style={{ marginBottom: '6px', maxWidth: '280px', borderRadius: '8px', overflow: 'hidden' }}>
                          <img
                            src={m.attachment.dataUrl || m.attachment.url}
                            alt={m.attachment.name || 'Attachment'}
                            style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', display: 'block', borderRadius: '8px', cursor: 'pointer' }}
                            onClick={async (e) => {
                              e.preventDefault();
                              try {
                                await nyaySetuDataService.downloadChatAttachment(m.attachment, m);
                              } catch (_) {
                                window.open(m.attachment.downloadUrl || m.attachment.url || m.fileUrl, '_blank');
                              }
                            }}
                          />
                        </div>
                      )}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={async (e) => {
                          e.preventDefault();
                          try {
                            await nyaySetuDataService.downloadChatAttachment(m.attachment, m);
                          } catch (err) {
                            showToast('⚠️ Opening file in browser...');
                            window.open(m.attachment.downloadUrl || m.attachment.url || m.fileUrl, '_blank');
                          }
                        }}
                        className="chat-attachment-card"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          backgroundColor: isMine ? 'rgba(255, 255, 255, 0.12)' : '#F1F5F9',
                          border: isMine ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid #CBD5E1',
                          color: isMine ? '#FFFFFF' : '#0A192F',
                          textDecoration: 'none',
                          cursor: 'pointer',
                        }}
                        title={`Click to download ${m.attachment.name || 'document'}`}
                      >
                        {m.attachment.fileType === 'image' || m.attachment.type?.includes('image') ? (
                          <ImageIcon size={20} color={isMine ? '#D4AF37' : '#1E3A8A'} />
                        ) : (
                          <FileText size={20} color={isMine ? '#D4AF37' : '#1E3A8A'} />
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '0.84rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {m.attachment.name || m.fileName || 'Attachment'}
                          </div>
                          <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>
                            {m.attachment.sizeFormatted || (m.attachment.size ? `${Math.round(m.attachment.size / 1024)} KB` : 'Document')}
                          </div>
                        </div>
                        <Download size={15} />
                      </div>
                    </div>
                  )}

                  {/* Timestamp and WhatsApp-like checkmarks */}
                  <div
                    className="message-meta"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: isMine ? 'flex-end' : 'flex-start',
                      gap: '4px',
                      marginTop: '6px',
                      fontSize: '0.72rem',
                      opacity: 0.85,
                    }}
                  >
                    <span>{m.timestamp}</span>
                    {isMine && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', marginLeft: '2px' }}>
                        {m.isRead || m.status === 'read' ? (
                          <CheckCheck size={14} color="#38BDF8" title="Read by Advocate" />
                        ) : m.status === 'delivered' ? (
                          <CheckCheck size={14} color="#94A3B8" title="Delivered" />
                        ) : (
                          <Check size={14} color="#94A3B8" title="Sent" />
                        )}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Upload Progress Bar (while uploading) */}
        {isUploadingClientChatDoc && (
          <div
            style={{
              padding: '10px 16px',
              backgroundColor: '#EFF6FF',
              borderTop: '1px solid #BFDBFE',
              fontSize: '0.82rem',
              color: '#1E40AF',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontWeight: 600 }}>Uploading document...</span>
              <span style={{ fontWeight: 700 }}>{clientChatUploadProgress}%</span>
            </div>
            <div style={{ width: '100%', height: '6px', backgroundColor: '#DBEAFE', borderRadius: '4px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${clientChatUploadProgress}%`,
                  height: '100%',
                  backgroundColor: '#2563EB',
                  transition: 'width 0.2s ease',
                  borderRadius: '4px',
                }}
              />
            </div>
          </div>
        )}

        {/* Attachment preview chip before sending */}
        {!isUploadingClientChatDoc && clientChatAttachedDoc && (
          <div
            className="chat-attachment-preview"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 16px',
              backgroundColor: '#FEF3C7',
              borderTop: '1px solid #FDE68A',
              fontSize: '0.82rem',
              color: '#92400E',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
              {(clientChatAttachedDoc.fileType === 'image' || clientChatAttachedDoc.type?.includes('image')) && (clientChatAttachedDoc.previewUrl || clientChatAttachedDoc.dataUrl) ? (
                <img
                  src={clientChatAttachedDoc.previewUrl || clientChatAttachedDoc.dataUrl}
                  alt="preview"
                  style={{ width: '28px', height: '28px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #D97706', flexShrink: 0 }}
                />
              ) : (
                <FileText size={16} color="#B45309" style={{ flexShrink: 0 }} />
              )}
              <span style={{ fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {clientChatAttachedDoc.name}
              </span>
              <span style={{ fontSize: '0.72rem', opacity: 0.85, flexShrink: 0 }}>
                ({clientChatAttachedDoc.sizeFormatted || `${Math.round(clientChatAttachedDoc.size / 1024)} KB`})
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setClientChatAttachedDoc(null);
                if (clientChatFileRef.current) clientChatFileRef.current.value = '';
              }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#92400E', padding: '2px 6px' }}
              title="Remove attachment"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* Chat input bar */}
        <form onSubmit={handleSendMessage} className="chat-input-bar">
          <input
            type="file"
            ref={clientChatFileRef}
            style={{ display: 'none' }}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.xlsx,.xls,.pptx,.ppt,.zip"
            onClick={(e) => { e.target.value = null; }}
            onChange={handleClientChatFileSelect}
          />
          <button
            type="button"
            className="chat-attach-btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (clientChatFileRef.current) {
                clientChatFileRef.current.value = null;
                clientChatFileRef.current.click();
              }
            }}
            disabled={isUploadingClientChatDoc || (!assignedAdvocateEmail && !assignedAdvocateUid)}
            title="Attach Legal Document (PDF, DOC, DOCX, JPG, JPEG, PNG up to 25MB)"
            style={{
              background: 'none',
              border: 'none',
              cursor: (isUploadingClientChatDoc || (!assignedAdvocateEmail && !assignedAdvocateUid)) ? 'not-allowed' : 'pointer',
              color: (isUploadingClientChatDoc || (!assignedAdvocateEmail && !assignedAdvocateUid)) ? '#94A3B8' : '#1E3A8A',
              padding: '8px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}
          >
            <Paperclip size={18} />
          </button>
          <input
            type="text"
            className="chat-input"
            placeholder={assignedAdvocateEmail || assignedAdvocateUid ? `Type your message to ${assignedAdvocateName}...` : 'Assigned counsel required to start messaging...'}
            value={newMessageText}
            onChange={(e) => setNewMessageText(e.target.value)}
            disabled={isSendingMessage || isUploadingClientChatDoc || (!assignedAdvocateEmail && !assignedAdvocateUid)}
          />
          <button
            type="submit"
            className="client-btn-primary chat-send-btn"
            style={{ padding: '10px 16px', display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
            disabled={isSendingMessage || isUploadingClientChatDoc || (!assignedAdvocateEmail && !assignedAdvocateUid) || (!newMessageText.trim() && !clientChatAttachedDoc)}
          >
            <Send size={16} />
            <span>{isSendingMessage ? 'Sending...' : isUploadingClientChatDoc ? 'Uploading...' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );

  // 9. NOTIFICATIONS VIEW
  const renderNotifications = () => {
    const filteredNotifs = notifications.filter((n) => {
      if (notifFilter === 'all') return true;
      return n.category === notifFilter;
    });

    return (
      <div className="client-card">
        <div className="client-card-header">
          <div>
            <h2 className="client-card-title" style={{ fontSize: '1.3rem' }}>
              <Bell size={24} /> Hearing & Case Notifications
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
              Real-time legal alerts, cause list changes, and advocate messages.
            </p>
          </div>
          <button
            className="client-link-btn"
            onClick={() => {
              nyaySetuDataService.markAllAsRead(clientUid, clientEmail, 'client');
              setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
              showToast('All notifications marked as read.');
            }}
          >
            Mark All as Read
          </button>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
          {['all', 'messages', 'hearings', 'consultations', 'ecourts'].map((f) => (
            <button
              key={f}
              onClick={() => setNotifFilter(f)}
              style={{
                padding: '6px 14px',
                borderRadius: '16px',
                border: '1px solid',
                borderColor: notifFilter === f ? '#0A192F' : '#CBD5E1',
                background: notifFilter === f ? '#0A192F' : '#FFFFFF',
                color: notifFilter === f ? '#FFFFFF' : '#334155',
                fontSize: '0.8rem',
                fontWeight: '600',
                textTransform: 'capitalize',
                cursor: 'pointer',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredNotifs.length === 0 ? (
            <p style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>No notifications found.</p>
          ) : (
            filteredNotifs.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  nyaySetuDataService.markAsRead(n.id, clientUid, clientEmail, 'client');
                  setNotifications((prev) => prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item)));
                  if (n.notificationType === 'message' || n.category === 'messages' || n.type === 'message' || (n.title && n.title.toLowerCase().includes('message'))) {
                    if (n.senderEmail) setSelectedAdvocateEmail(n.senderEmail.toLowerCase().trim());
                    if (onNavigate) onNavigate('client-messages');
                  } else if (n.category === 'hearings' || n.route === '/cases') {
                    if (onNavigate) onNavigate('client-cases');
                  } else if (n.category === 'consultations' || n.route === '/consultations') {
                    if (onNavigate) onNavigate('client-appointments');
                  } else if (n.category === 'ecourts' || n.category === 'documents' || n.route === '/documents') {
                    if (onNavigate) onNavigate('client-documents');
                  } else if (n.route === '/payments') {
                    if (onNavigate) onNavigate('client-payments');
                  }
                }}
                style={{
                  padding: '16px',
                  borderRadius: '10px',
                  border: '1px solid',
                  borderColor: n.isRead ? '#F1F5F9' : 'rgba(212, 175, 55, 0.4)',
                  background: n.isRead ? '#FFFFFF' : 'rgba(212, 175, 55, 0.05)',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '0.98rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {!n.isRead && <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#D4AF37' }} />}
                    {n.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569' }}>{n.message}</p>
                </div>
                <span style={{ fontSize: '0.78rem', color: '#94A3B8', whiteSpace: 'nowrap', marginLeft: '14px' }}>
                  {n.time}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  // 10. MY PROFILE VIEW
  const renderProfile = () => (
    <ProfileRedesignedView
      user={user}
      role="client"
      updateUserProfile={updateUserProfile}
      onBackToDashboard={() => onNavigate && onNavigate('client-dashboard')}
      showToast={showToast}
    />
  );

  // Match menu to subview
  let content;
  if (selectedMenu === 'client-cases' || selectedMenu === 'cases') {
    content = renderMyCases();
  } else if (selectedMenu === 'client-find-advocate') {
    content = renderFindAdvocate();
  } else if (selectedMenu === 'client-book-consultation') {
    content = renderBookConsultation();
  } else if (selectedMenu === 'client-upload-document' || selectedMenu === 'upload-case-document' || selectedMenu === 'upload-document') {
    content = renderUploadDocument();
  } else if (selectedMenu === 'client-appointments') {
    content = renderAppointments();
  } else if (selectedMenu === 'client-documents') {
    content = renderDocuments();
  } else if (selectedMenu === 'client-payments') {
    content = renderPayments();
  } else if (selectedMenu === 'client-messages') {
    content = renderMessages();
  } else if (selectedMenu === 'client-notifications') {
    content = renderNotifications();
  } else if (selectedMenu === 'client-profile') {
    content = renderProfile();
  } else {
    content = renderDashboard();
  }

  return (
    <div className="client-view-container">
      {content}

      {/* MODAL 1: Case Detail & History Modal */}
      {selectedCaseDetail && (
        <div className="client-modal-backdrop" onClick={() => setSelectedCaseDetail(null)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="client-modal-header">
              <h3>Case Record: {selectedCaseDetail.caseNumber}</h3>
              <button className="client-modal-close" onClick={() => setSelectedCaseDetail(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="client-modal-body">
              <div style={{ marginBottom: '16px' }}>
                <span className={`status-badge ${selectedCaseDetail.statusType || 'scheduled'}`}>
                  ● {selectedCaseDetail.status}
                </span>
                <span style={{ marginLeft: '10px', fontSize: '0.8rem', color: '#64748B', fontFamily: 'monospace' }}>
                  CNR: {selectedCaseDetail.cnrNumber}
                </span>
              </div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#0A192F' }}>
                {selectedCaseDetail.parties}
              </h4>
              <p style={{ fontSize: '0.88rem', color: '#475569', marginBottom: '16px', lineHeight: '1.5' }}>
                {selectedCaseDetail.summary}
              </p>

              <div style={{ background: '#F8FAFC', padding: '14px', borderRadius: '8px', marginBottom: '18px', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div><strong>Case Type:</strong> {selectedCaseDetail.caseType || selectedCaseDetail.matterType}</div>
                <div><strong>Court:</strong> {selectedCaseDetail.court || selectedCaseDetail.designatedCourt}</div>
                <div><strong>Assigned Counsel:</strong> {selectedCaseDetail.advocateName || selectedCaseDetail.advocate}</div>
                <div><strong>Current Status:</strong> <span style={{ fontWeight: 700, color: '#1E3A8A' }}>{selectedCaseDetail.status}</span></div>
                <div><strong>Filing Date:</strong> {selectedCaseDetail.filingDate || 'Pending Court Filing'}</div>
                <div><strong>Next Hearing Date:</strong> <strong style={{ color: '#B45309' }}>{selectedCaseDetail.nextHearingDate || 'Pending / TBD'}</strong></div>
                {selectedCaseDetail.stage && <div><strong>Current Hearing Stage:</strong> {selectedCaseDetail.stage}</div>}
                {selectedCaseDetail.courtHall && <div><strong>Court Hall:</strong> {selectedCaseDetail.courtHall}</div>}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '18px' }}>
                <button
                  type="button"
                  className="client-btn-primary"
                  style={{ fontSize: '0.85rem', flex: '1 1 140px', minWidth: 0 }}
                  onClick={() => {
                    setSelectedUploadCaseNumber(selectedCaseDetail.caseNumber);
                    setSelectedCaseDetail(null);
                    setShowUploadDocModal(true);
                  }}
                >
                  <Upload size={14} /> Upload Case Document
                </button>
                <button
                  type="button"
                  className="client-btn-secondary"
                  style={{ color: '#065F46', background: '#ECFDF5', border: '1px solid #A7F3D0', fontSize: '0.85rem', fontWeight: 600, flex: '1 1 140px', minWidth: 0 }}
                  onClick={() => {
                    setSelectedAdvocateEmail((selectedCaseDetail.advocateEmail || 'rajeshwar.rao@nyaysetu.in').toLowerCase().trim());
                    setActiveChatCaseNumber(selectedCaseDetail.caseNumber);
                    setSelectedCaseDetail(null);
                    if (onNavigate) {
                      onNavigate('client-messages');
                    }
                  }}
                >
                  <MessageSquare size={14} /> Message Advocate
                </button>
              </div>

              <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem', color: '#0A192F' }}>
                Chronological Case History & Orders
              </h4>
              <div style={{ borderLeft: '2px solid #D4AF37', paddingLeft: '14px', marginLeft: '6px' }}>
                {selectedCaseDetail.history?.map((h, i) => (
                  <div key={i} style={{ marginBottom: '12px', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '-20px', top: '4px', width: '10px', height: '10px', borderRadius: '50%', background: '#0A192F', border: '2px solid #D4AF37' }} />
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#B8972E' }}>{h.date}</div>
                    <div style={{ fontSize: '0.85rem', color: '#1E293B' }}>{h.event}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Book Consultation Modal - Redesigned Premium Schedule 1-on-1 Legal Consultation */}
      {showBookModal && (
        <div className="client-modal-backdrop" onClick={() => setShowBookModal(false)}>
          <div
            className="client-modal-card client-consult-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Navy & Gold */}
            <div
              className="client-modal-header"
              style={{
                background: 'linear-gradient(135deg, #061325 0%, #0A192F 100%)',
                padding: '18px 22px',
                borderBottom: '2px solid #D4AF37',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'rgba(212, 175, 55, 0.15)',
                  border: '1px solid #D4AF37',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D4AF37',
                  flexShrink: 0,
                }}>
                  <Calendar size={19} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: 'clamp(1.02rem, 2.5vw, 1.22rem)', fontWeight: 800, color: '#FAF8F5', letterSpacing: '-0.01em', lineHeight: 1.25 }}>
                    {t('consultationModalTitle', 'Schedule 1-on-1 Legal Consultation')}
                  </h3>
                  <div style={{ fontSize: '12px', color: '#CBD5E1', marginTop: '3px', lineHeight: 1.35 }}>
                    Select verified counsel and reserve an encrypted privileged appointment
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="client-modal-close"
                onClick={() => setShowBookModal(false)}
                aria-label="Close"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#CBD5E1',
                  cursor: 'pointer',
                  padding: '7px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.2s',
                  flexShrink: 0,
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="client-modal-body client-consult-modal-body">
              <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Litigant Identity Card / Profile Linked */}
                <div style={{
                  background: '#F0F9FF',
                  border: '1px solid #BAE6FD',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
                    <User size={16} color="#0284C7" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F' }}>
                      {clientName}
                    </span>
                    <span style={{ fontSize: '13px', color: '#0284C7', fontWeight: 600 }}>•</span>
                    <span style={{ fontSize: '13px', color: '#0284C7', wordBreak: 'break-word' }}>
                      {clientEmail}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '11.5px',
                    backgroundColor: '#DCFCE7',
                    color: '#15803D',
                    padding: '3px 9px',
                    borderRadius: '6px',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}>
                    ✓ Profile Linked
                  </span>
                </div>

                {/* SEARCHABLE SELECT ADVOCATE DROPDOWN */}
                <div className="client-form-group" style={{ margin: 0, position: 'relative' }} ref={advocateSelectRef}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                      {t('selectedAdvocateLabel', 'Selected Advocate *')}
                    </label>
                    <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {filteredAdvocates.length} Registered Advocates
                    </span>
                  </div>

                  {/* Hidden form input so handleBookingSubmit gets the advocate value */}
                  <input type="hidden" name="advocate" value={selectedAdvocateForBooking} />

                  {/* Custom Searchable Select Trigger */}
                  <div className="searchable-advocate-container">
                    <button
                      type="button"
                      className={`searchable-advocate-trigger ${advocateDropdownOpen ? 'active' : ''}`}
                      onClick={() => setAdvocateDropdownOpen((prev) => !prev)}
                      aria-haspopup="listbox"
                      aria-expanded={advocateDropdownOpen}
                    >
                      <div className="searchable-advocate-info">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span className="searchable-advocate-name">
                            {selectedAdvObj ? selectedAdvObj.name : selectedAdvocateForBooking}
                          </span>
                          {selectedAdvObj?.barEnrolment && (
                            <span className="searchable-advocate-enrolment">
                              {selectedAdvObj.barEnrolment}
                            </span>
                          )}
                          <span style={{ fontSize: '11px', color: '#15803D', background: '#DCFCE7', padding: '1px 7px', borderRadius: '5px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                            ✓ Active &amp; Verified
                          </span>
                        </div>
                        <div className="searchable-advocate-details">
                          <span className="searchable-advocate-spec">
                            {selectedAdvObj?.practiceArea || 'Civil & Commercial Litigation'}
                          </span>
                          {selectedAdvObj?.courts && (
                            <>
                              <span style={{ color: '#94A3B8' }}>•</span>
                              <span className="searchable-advocate-court">{selectedAdvObj.courts}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <ChevronDown
                        size={18}
                        color="#0A192F"
                        style={{
                          transform: advocateDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                          flexShrink: 0,
                        }}
                      />
                    </button>

                    {/* Dropdown Menu with Search Input */}
                    {advocateDropdownOpen && (
                      <div className="searchable-advocate-menu">
                        <div className="searchable-advocate-search-box">
                          <div className="searchable-advocate-search-inner">
                            <Search size={15} color="#64748B" style={{ flexShrink: 0 }} />
                            <input
                              type="text"
                              className="searchable-advocate-search-input"
                              placeholder="Search by name, bar ID, or area..."
                              value={advocateFilterQuery}
                              onChange={(e) => setAdvocateFilterQuery(e.target.value)}
                              autoFocus
                              onClick={(e) => e.stopPropagation()}
                            />
                            {advocateFilterQuery && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setAdvocateFilterQuery('');
                                }}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: '#94A3B8',
                                  cursor: 'pointer',
                                  padding: '2px',
                                  display: 'flex',
                                  flexShrink: 0,
                                }}
                              >
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="searchable-advocate-list" role="listbox">
                          {filteredAdvocates.length === 0 ? (
                            <div className="searchable-advocate-empty">
                              No active advocates found matching "{advocateFilterQuery}"
                            </div>
                          ) : (
                            filteredAdvocates.map((adv) => {
                              const isSelected =
                                adv.name === selectedAdvocateForBooking ||
                                (selectedAdvObj && selectedAdvObj.id === adv.id);
                              return (
                                <div
                                  key={adv.id || adv.uid || adv.name}
                                  className={`searchable-advocate-item ${isSelected ? 'selected' : ''}`}
                                  onClick={() => {
                                    setSelectedAdvocateForBooking(adv.name);
                                    setAdvocateDropdownOpen(false);
                                    setAdvocateFilterQuery('');
                                    const slots = nyaySetuDataService.getAdvocateAvailableSlots(adv.name, clientBookingDate);
                                    setClientAvailableSlots(slots);
                                    if (slots && slots.length > 0) {
                                      setClientSelectedTimeSlot(slots[0].time);
                                    } else {
                                      setClientSelectedTimeSlot('');
                                    }
                                  }}
                                  role="option"
                                  aria-selected={isSelected}
                                >
                                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', minWidth: 0, flex: 1 }}>
                                    <div style={{
                                      width: '32px',
                                      height: '32px',
                                      borderRadius: '8px',
                                      background: isSelected ? '#0A192F' : '#F1F5F9',
                                      color: isSelected ? '#D4AF37' : '#0A192F',
                                      fontWeight: 800,
                                      fontSize: '13px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      border: isSelected ? '1px solid #D4AF37' : '1px solid #CBD5E1',
                                      flexShrink: 0,
                                      marginTop: '2px',
                                    }}>
                                      {(adv.name || 'A').replace(/^(adv\.|advocate)\s*/i, '').charAt(0)}
                                    </div>
                                    <div style={{ minWidth: 0, flex: 1 }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                        <span style={{ fontWeight: 700, fontSize: '13.5px', color: '#0A192F' }}>
                                          {adv.name}
                                        </span>
                                        {(adv.barEnrolment || adv.enrollmentNumber) && (
                                          <span style={{
                                            fontSize: '10.5px',
                                            color: '#9A7414',
                                            backgroundColor: '#FEF9C3',
                                            border: '1px solid #FDE68A',
                                            padding: '1px 6px',
                                            borderRadius: '4px',
                                            fontWeight: 700,
                                            whiteSpace: 'nowrap',
                                          }}>
                                            {adv.barEnrolment || adv.enrollmentNumber}
                                          </span>
                                        )}
                                        {adv.verificationStatus !== 'Pending' && (
                                          <span style={{
                                            fontSize: '10.5px',
                                            fontWeight: 700,
                                            color: '#059669',
                                            backgroundColor: '#ECFDF5',
                                            padding: '1px 6px',
                                            borderRadius: '4px',
                                            whiteSpace: 'nowrap',
                                          }}>
                                            ✓ Verified
                                          </span>
                                        )}
                                      </div>
                                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '3px', lineHeight: 1.35, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        <span style={{ fontWeight: 600, color: '#334155' }}>{adv.practiceArea || 'General Legal Practice'}</span>
                                        {adv.courts && <span> • {adv.courts}</span>}
                                      </div>
                                    </div>
                                  </div>
                                  {isSelected && (
                                    <CheckCircle2 size={17} color="#059669" style={{ flexShrink: 0 }} />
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
                  <div className="client-form-group" style={{ margin: 0, minWidth: 0 }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px', display: 'block' }}>
                      {t('consultationModeLabel', 'Consultation Mode *')}
                    </label>
                    <select
                      name="mode"
                      className="client-form-select premium-form-control"
                      value={clientBookingMode}
                      onChange={(e) => setClientBookingMode(e.target.value)}
                      style={{
                        height: '46px',
                        padding: '0 40px 0 14px',
                        fontSize: '14px',
                        fontWeight: 600,
                      }}
                    >
                      <option value="Audio Call">{t('modeAudioCall', 'Audio Call (30 Mins • ₹1,500)')}</option>
                      <option value="In-Person Meeting">{t('modeInPerson', 'In-Person Meeting (60 Mins • ₹3,500)')}</option>
                    </select>
                  </div>

                  {/* Preferred Date */}
                  <div className="client-form-group" style={{ margin: 0, minWidth: 0 }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px', display: 'block' }}>
                      {t('preferredDateLabel', 'Preferred Date *')}
                    </label>
                    <input
                      type="date"
                      name="date"
                      className="client-form-input premium-form-control"
                      required
                      value={clientBookingDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setClientBookingDate(e.target.value)}
                      style={{
                        height: '46px',
                        padding: '0 14px',
                        fontSize: '14px',
                        fontWeight: 600,
                        lineHeight: '44px',
                      }}
                    />
                  </div>
                </div>

                {/* Consultation Mode Helper Pill */}
                <div style={{
                  fontSize: '12.5px',
                  color: '#0A192F',
                  background: '#FAF8F5',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #EAE3D2',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  lineHeight: 1.4,
                }}>
                  {clientBookingMode === 'Audio Call' ? (
                    <>
                      <Phone size={15} color="#B8972E" style={{ flexShrink: 0 }} />
                      <span><strong>Audio Call:</strong> 30 Mins • ₹1,500 (Direct telephonic advisory)</span>
                    </>
                  ) : (
                    <>
                      <Scale size={15} color="#B8972E" style={{ flexShrink: 0 }} />
                      <span><strong>In-Person Meeting:</strong> 60 Mins • ₹3,500 (Court chambers / complex)</span>
                    </>
                  )}
                </div>

                {/* Preferred Time Slot */}
                <div className="client-form-group" style={{ margin: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                      {t('preferredTimeSlotLabel', 'Preferred Time Slot (12-Hour AM/PM) *')}
                    </label>
                    <span style={{
                      fontSize: '11.5px',
                      color: clientAvailableSlots.length > 0 ? '#15803D' : '#DC2626',
                      fontWeight: 700,
                      backgroundColor: clientAvailableSlots.length > 0 ? '#DCFCE7' : '#FEE2E2',
                      padding: '2px 9px',
                      borderRadius: '20px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}>
                      {clientAvailableSlots.length > 0 ? `✓ ${clientAvailableSlots.length} available slots` : '✕ Fully booked on this date'}
                    </span>
                  </div>
                  {clientAvailableSlots.length > 0 ? (
                    <select
                      name="time"
                      className="client-form-select premium-form-control"
                      value={clientSelectedTimeSlot}
                      onChange={(e) => setClientSelectedTimeSlot(e.target.value)}
                      required
                      style={{
                        height: '46px',
                        padding: '0 40px 0 14px',
                        borderColor: '#D4AF37',
                        fontSize: '14px',
                        fontWeight: 600,
                      }}
                    >
                      {clientAvailableSlots.map((slot) => (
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
                      <span>No slots available for {selectedAdvocateForBooking} on {clientBookingDate}. Please pick another date above.</span>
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
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                    <label style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                      {t('attachDocOptionalLabel', 'Attach Document / Notice (Optional)')}
                    </label>
                    <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500, whiteSpace: 'nowrap' }}>Up to 10MB</span>
                  </div>
                  <div style={{
                    border: '1.5px dashed #CBD5E1',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    background: clientAttachedDoc ? '#F0FDF4' : '#F8FAFC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                    boxSizing: 'border-box',
                  }}>
                    <span style={{ fontSize: '13px', color: clientAttachedDoc ? '#15803D' : '#64748B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: '1 1 160px', minWidth: 0 }}>
                      {clientAttachedDoc ? `📎 ${clientAttachedDoc.name}` : t('noDocAttached', 'No document attached')}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      {clientAttachedDoc && (
                        <button
                          type="button"
                          onClick={() => setClientAttachedDoc(null)}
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
                        borderRadius: '8px',
                        padding: '7px 14px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        margin: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 6px rgba(10, 25, 47, 0.18)',
                        whiteSpace: 'nowrap',
                      }}>
                        <Upload size={14} color="#D4AF37" />
                        <span>{t('browseFiles', 'Browse')}</span>
                        <input type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={handleClientFileAttachment} />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', flexWrap: 'wrap', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
                  <button
                    type="button"
                    className="client-btn-secondary"
                    style={{
                      backgroundColor: '#FFFFFF',
                      color: '#0A192F',
                      border: '1.5px solid #CBD5E1',
                      height: '44px',
                      padding: '0 22px',
                      borderRadius: '10px',
                      fontWeight: 600,
                      fontSize: '14px',
                      cursor: 'pointer',
                      minWidth: '100px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    onClick={() => setShowBookModal(false)}
                  >
                    {t('cancel', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    className="citizen-btn-primary"
                    disabled={clientAvailableSlots.length === 0}
                    style={{
                      background: 'linear-gradient(135deg, #D4AF37 0%, #B8972E 100%)',
                      color: '#0A192F',
                      border: 'none',
                      height: '44px',
                      padding: '0 22px',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: clientAvailableSlots.length === 0 ? 'not-allowed' : 'pointer',
                      opacity: clientAvailableSlots.length === 0 ? 0.6 : 1,
                      boxShadow: '0 4px 14px rgba(212, 175, 55, 0.35)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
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
                    flexWrap: 'wrap',
                    gap: '6px 12px',
                    paddingBottom: '10px',
                    borderBottom: '1px solid #E2E8F0',
                  }}
                >
                  <span style={{ color: '#64748B', fontWeight: 600, minWidth: 0 }}>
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
                    onNavigate('client-appointments');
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
                    onNavigate('client-dashboard');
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

      {/* MODAL 3: Upload Case Document */}
      {showUploadDocModal && (
        <div className="client-modal-backdrop" onClick={() => !isUploadingDoc && setShowUploadDocModal(false)}>
          <div
            className="client-modal-card upload-doc-modal-card"
            style={{ maxWidth: '620px', padding: '24px 28px', borderRadius: '16px', borderTop: '3.5px solid #D6AD45' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="client-modal-header" style={{ marginBottom: '16px', paddingBottom: '12px', borderBottom: '1.5px solid #EAEFF5' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="upload-doc-title-icon" style={{ width: '32px', height: '32px' }}>
                  <Upload size={17} color="#D6AD45" strokeWidth={2.4} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0B1930' }}>
                    Upload Document for Case
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                    Securely upload and share with assigned counsel
                  </p>
                </div>
              </div>
              <button
                className="client-modal-close"
                onClick={() => !isUploadingDoc && setShowUploadDocModal(false)}
                disabled={isUploadingDoc}
                style={{ background: '#F1F5F9', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}
              >
                <X size={18} color="#64748B" />
              </button>
            </div>

            <div className="client-modal-body" style={{ padding: 0 }}>
              <form onSubmit={handleUploadDocumentSubmit} className="upload-doc-form" style={{ marginTop: 0 }}>
                {/* 1. Select Case * */}
                <div className="upload-doc-field" style={{ marginBottom: '14px' }}>
                  <label className="upload-doc-label">
                    Select Case <span className="upload-doc-req">*</span>
                  </label>
                  <select
                    name="caseNumber"
                    className="upload-doc-select"
                    value={selectedUploadCaseNumber || cases[0]?.caseNumber || ''}
                    onChange={(e) => setSelectedUploadCaseNumber(e.target.value)}
                    required
                  >
                    {cases.length === 0 ? (
                      <option value="">No registered cases found</option>
                    ) : (
                      cases.map((c) => (
                        <option key={c.id || c.caseNumber} value={c.caseNumber}>
                          {c.caseNumber} - {c.parties} ({c.court || 'Court'})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* 2-Column Grid: Title & Category */}
                <div className="upload-doc-grid-2" style={{ marginBottom: '14px', gap: '12px' }}>
                  <div className="upload-doc-field" style={{ marginBottom: 0 }}>
                    <label className="upload-doc-label">
                      Document Title <span className="upload-doc-req">*</span>
                    </label>
                    <input
                      type="text"
                      name="docTitle"
                      className="upload-doc-input"
                      placeholder="e.g. Bank Statement / Resolution"
                      required
                    />
                  </div>

                  <div className="upload-doc-field" style={{ marginBottom: 0 }}>
                    <label className="upload-doc-label">
                      Document Category <span className="upload-doc-req">*</span>
                    </label>
                    <select
                      name="category"
                      className="upload-doc-select"
                      defaultValue="Evidence & Supporting Documents"
                      required
                    >
                      <option value="Identity & KYC Documents">Identity & KYC Documents</option>
                      <option value="Evidence & Supporting Documents">Evidence & Supporting Documents</option>
                      <option value="Financial Records">Financial Records</option>
                      <option value="Agreements & Contracts">Agreements & Contracts</option>
                      <option value="FIR & Police Documents">FIR & Police Documents</option>
                      <option value="Legal Notices">Legal Notices</option>
                      <option value="Signed Pleadings & Affidavits">Signed Pleadings & Affidavits</option>
                      <option value="Court Orders & Judgments">Court Orders & Judgments</option>
                      <option value="Other Documents">Other Documents</option>
                    </select>
                  </div>
                </div>

                {/* 4. Select PDF / Scanned File * */}
                <div className="upload-doc-field" style={{ marginBottom: '14px' }}>
                  <div className="upload-doc-label-row">
                    <label className="upload-doc-label" style={{ marginBottom: 0 }}>
                      Select PDF / Scanned File <span className="upload-doc-req">*</span>
                    </label>
                    <span className="upload-doc-format-badge">
                      PDF, DOC, DOCX, JPG, PNG (Max 10 MB)
                    </span>
                  </div>

                  <div
                    className={`upload-doc-dropzone ${selectedUploadFile ? 'has-file' : ''}`}
                    style={{ padding: selectedUploadFile ? '12px 16px' : '18px 14px' }}
                    onClick={() => {
                      if (!selectedUploadFile) {
                        fileInputRef.current?.click();
                      }
                    }}
                  >
                    {!selectedUploadFile ? (
                      <div className="upload-dropzone-inner" style={{ gap: '8px' }}>
                        <div className="upload-dropzone-icon-box" style={{ width: '44px', height: '44px' }}>
                          <Upload size={20} color="#D6AD45" strokeWidth={2.2} />
                        </div>
                        <div className="upload-dropzone-primary" style={{ fontSize: '13.5px' }}>
                          <span>Click to browse document</span>
                        </div>
                      </div>
                    ) : (
                      <div className="upload-file-selected-card" onClick={(e) => e.stopPropagation()}>
                        <div className="upload-file-selected-left">
                          <div className="upload-file-selected-icon" style={{ width: '36px', height: '36px' }}>
                            <FileText size={20} color="#15803D" />
                          </div>
                          <div className="upload-file-selected-info">
                            <div className="upload-file-selected-name" style={{ maxWidth: '280px', fontSize: '13.5px' }}>
                              {selectedUploadFile.name}
                            </div>
                            <div className="upload-file-selected-meta" style={{ fontSize: '11.5px' }}>
                              <span>{(selectedUploadFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                              <span className="upload-file-ready-tag">
                                • <CheckCircle2 size={12} color="#15803D" /> Ready
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="upload-file-selected-actions">
                          <button
                            type="button"
                            className="upload-file-remove-btn"
                            onClick={() => {
                              setSelectedUploadFile(null);
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. Description (Optional) */}
                <div className="upload-doc-field" style={{ marginBottom: '16px' }}>
                  <label className="upload-doc-label">
                    Description <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>(Optional)</span>
                  </label>
                  <textarea
                    name="docDescription"
                    className="upload-doc-textarea"
                    placeholder="Add brief details or notes for your counsel..."
                    rows="2"
                    value={uploadDescription}
                    onChange={(e) => setUploadDescription(e.target.value)}
                    style={{ minHeight: '70px' }}
                  />
                </div>

                {/* 6. Cancel & Upload Document Buttons */}
                <div className="upload-doc-actions" style={{ marginTop: '16px' }}>
                  <button
                    type="button"
                    className="upload-doc-btn-secondary"
                    onClick={() => {
                      setShowUploadDocModal(false);
                      setSelectedUploadFile(null);
                      setUploadDescription('');
                    }}
                    disabled={isUploadingDoc}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="upload-doc-btn-primary"
                    disabled={isUploadingDoc}
                  >
                    {isUploadingDoc ? (
                      <span className="upload-doc-btn-loading">
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        <span>Uploading to Vault...</span>
                      </span>
                    ) : (
                      <span className="upload-doc-btn-content">
                        <Upload size={16} color="#0B1930" strokeWidth={2.4} />
                        <span>Upload &amp; Share with Counsel</span>
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Payment Simulation Modal */}
      {showPaymentModal && (
        <div className="client-modal-backdrop" onClick={() => setShowPaymentModal(null)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="client-modal-header">
              <h3>Secure Legal Payment</h3>
              <button className="client-modal-close" onClick={() => setShowPaymentModal(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="client-modal-body">
              <div style={{ textAlign: 'center', padding: '16px', background: '#F8FAFC', borderRadius: '10px', marginBottom: '20px' }}>
                <div style={{ fontSize: '0.85rem', color: '#64748B' }}>Paying for: {showPaymentModal.title}</div>
                <div style={{ fontSize: '2rem', fontWeight: '800', color: '#0A192F', margin: '6px 0' }}>
                  {showPaymentModal.amount}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#059669' }}>🔒 Secured by UPI / BBPS Payment Gateway</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <button
                  className="client-btn-primary"
                  style={{ justifyContent: 'center', padding: '12px' }}
                  onClick={() => handleProcessPayment(showPaymentModal.id, 'UPI (Google Pay / PhonePe)')}
                >
                  Pay via UPI (Instant Verification)
                </button>
                <button
                  className="client-btn-secondary"
                  style={{ color: '#0A192F', justifyContent: 'center', padding: '12px' }}
                  onClick={() => handleProcessPayment(showPaymentModal.id, 'Netbanking (HDFC / SBI / ICICI)')}
                >
                  Pay via Netbanking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Official Tax Invoice & Receipt Modal */}
      {selectedReceiptModal && (() => {
        const meta = getReceiptMeta(selectedReceiptModal);
        return (
          <div className="client-modal-backdrop" onClick={() => setSelectedReceiptModal(null)}>
            <div
              className="client-modal-card client-consult-modal-card"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '560px' }}
            >
              {/* Navy & Gold Receipt Header */}
              <div
                className="client-modal-header"
                style={{
                  background: 'linear-gradient(135deg, #061325 0%, #0A192F 100%)',
                  padding: '18px 22px',
                  borderBottom: '2px solid #D4AF37',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexShrink: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: 'rgba(212, 175, 55, 0.16)',
                      border: '1px solid #D4AF37',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Receipt size={19} color="#D4AF37" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 800, color: '#FAF8F5', lineHeight: 1.25 }}>
                      Official Tax Invoice &amp; Receipt
                    </h3>
                    <div style={{ fontSize: '12px', color: '#D4AF37', fontFamily: 'monospace', fontWeight: 700, marginTop: '2px' }}>
                      {meta.receiptNo}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="client-modal-close"
                  onClick={() => setSelectedReceiptModal(null)}
                  aria-label="Close Receipt"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#CBD5E1',
                    cursor: 'pointer',
                    padding: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="client-modal-body client-consult-modal-body">
                {/* Verification Banner */}
                <div
                  style={{
                    background: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '16px',
                  }}
                >
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#15803D', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Check size={15} strokeWidth={2.8} /> Payment Verified &amp; Cleared
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#166534' }}>
                    {selectedReceiptModal.date}
                  </span>
                </div>

                {/* Meta Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))',
                    gap: '12px',
                    background: '#FAF8F5',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    border: '1px solid #EAE3D2',
                    marginBottom: '18px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Billed To</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0A192F', marginTop: '2px', overflowWrap: 'anywhere' }}>
                      {selectedReceiptModal.clientName || clientName}
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#475569', overflowWrap: 'anywhere' }}>
                      {selectedReceiptModal.clientEmail || clientEmail}
                    </div>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Payment Mode</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#0A192F', marginTop: '2px' }}>
                      {selectedReceiptModal.method || 'Online / UPI'}
                    </div>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Transaction Ref / UTR</div>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#0A192F', marginTop: '2px', fontFamily: 'monospace', overflowWrap: 'anywhere' }}>
                      {meta.txRef}
                    </div>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>Case / Reference</div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#9A7414', marginTop: '2px' }}>
                      {selectedReceiptModal.caseNumber || 'Legal Advisory'}
                    </div>
                  </div>
                </div>

                {/* Line Items */}
                <div style={{ marginBottom: '18px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#0A192F', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                    Itemized Fee Breakdown
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '10px 0',
                      borderBottom: '1px solid #E2E8F0',
                      fontSize: '13.5px',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, color: '#0A192F' }}>{selectedReceiptModal.title}</div>
                      {selectedReceiptModal.subtitle && (
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{selectedReceiptModal.subtitle}</div>
                      )}
                    </div>
                    <div style={{ fontWeight: 700, color: '#0A192F', whiteSpace: 'nowrap' }}>{meta.baseAmountFormatted}</div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: '1px solid #E2E8F0',
                      fontSize: '12.5px',
                      color: '#64748B',
                    }}
                  >
                    <span>Integrated GST (18% Included)</span>
                    <span style={{ fontWeight: 600 }}>{meta.gstAmountFormatted}</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 0 0',
                      fontSize: '16px',
                      fontWeight: 800,
                      color: '#0A192F',
                    }}
                  >
                    <span>Total Paid</span>
                    <span style={{ color: '#15803D', fontSize: '1.15rem' }}>{meta.totalAmountFormatted}</span>
                  </div>
                </div>

                {/* Footer Actions */}
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap', borderTop: '1px solid #F1F5F9', paddingTop: '14px' }}>
                  <button
                    type="button"
                    style={{
                      height: '42px',
                      padding: '0 16px',
                      borderRadius: '10px',
                      border: '1.5px solid #CBD5E1',
                      background: '#FFFFFF',
                      color: '#0A192F',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                    onClick={() => window.print()}
                  >
                    <Printer size={15} />
                    <span>Print</span>
                  </button>
                  <button
                    type="button"
                    style={{
                      height: '42px',
                      padding: '0 20px',
                      borderRadius: '10px',
                      border: '1px solid #D4AF37',
                      background: '#0A192F',
                      color: '#F3E5AB',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(10, 25, 47, 0.18)',
                    }}
                    onClick={() => handleDownloadReceiptPdf(selectedReceiptModal)}
                  >
                    <Download size={15} color="#D4AF37" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL 6: Advocate Profile Modal */}
      {showAdvocateProfileModal && (
        <div className="client-modal-backdrop" onClick={() => setShowAdvocateProfileModal(null)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="client-modal-header">
              <h3>Advocate Profile</h3>
              <button className="client-modal-close" onClick={() => setShowAdvocateProfileModal(null)}>
                <X size={20} />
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

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  className="client-btn-primary"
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

      {/* MODAL 7: Client Legal Notice Full Preview Modal */}
      {selectedNoticeForPreview && (
        <div className="notice-modal-backdrop" onClick={() => setSelectedNoticeForPreview(null)}>
          <div className="notice-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="notice-modal-header">
              <div className="notice-modal-title-left">
                <FileText size={20} color="#D4AF37" strokeWidth={2.2} />
                <h2>Statutory Legal Notice (Client Verified Copy)</h2>
              </div>
              <button
                type="button"
                className="notice-modal-close-btn"
                onClick={() => setSelectedNoticeForPreview(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="notice-modal-scroll-body">
              <div className="legal-notice-paper" id="client-printable-legal-notice">
                {/* Status Alert Banner */}
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '8px', padding: '10px 16px', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} color="#059669" />
                    <span style={{ fontSize: '0.85rem', color: '#065F46', fontWeight: '600' }}>
                      Status: {nyaySetuDataService.getNoticeSharingStatus(selectedNoticeForPreview)} • Shared by {selectedNoticeForPreview.advocateName || 'Assigned Counsel'}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: '#047857', background: '#FFFFFF', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(16, 185, 129, 0.2)', fontWeight: '600' }}>
                    Ref: {selectedNoticeForPreview.refNo || selectedNoticeForPreview.caseNumber || selectedNoticeForPreview.id}
                  </span>
                </div>

                {/* Letterhead */}
                <div className="letterhead-block">
                  <div className="letterhead-icon-circle">
                    <Scale size={28} color="#D4AF37" strokeWidth={2.2} />
                  </div>
                  <h1 className="letterhead-firm-title">
                    {(selectedNoticeForPreview.advocateName || 'ASSIGNED COUNSEL').toUpperCase()} &amp; ASSOCIATES
                  </h1>
                  <p className="letterhead-firm-sub">
                    ADVOCATES & LEGAL CONSULTANTS | HIGH COURT OF JUDICATURE AT BOMBAY
                  </p>
                  <p className="letterhead-firm-meta">
                    Bar Council Enrolment No: <strong>{selectedNoticeForPreview.advocateBarEnrolment || 'MAH/4829/2012'}</strong> | Ph: +91 98200 12345
                  </p>
                  <p className="letterhead-firm-address">
                    Chambers: 402, Lawyers Chambers, Fort, Mumbai - 400001
                  </p>
                  <div className="letterhead-gold-rule" />
                </div>

                {/* Reference & Date */}
                <div className="notice-doc-header-row">
                  <div>
                    <strong>REF NO:</strong> {selectedNoticeForPreview.refNo || selectedNoticeForPreview.caseNumber || 'NYAY/LN/2026/8450'}
                  </div>
                  <div>
                    <strong>DATE:</strong> {selectedNoticeForPreview.date || '24 November 2026'}
                  </div>
                </div>

                <div className="dispatch-badge">
                  <span>SENT VIA: REGISTERED SPEED POST WITH ACKNOWLEDGEMENT DUE (RPAD) & HAND DELIVERY</span>
                </div>

                {/* Addresses */}
                <div className="notice-addresses-box">
                  <div className="notice-to-pane">
                    <span className="address-label">TO (RECIPIENT / DEFAULTER):</span>
                    <strong className="address-name">{selectedNoticeForPreview.opponentName || 'Apex Infra Projects Ltd (MD: R. C. Singhania)'}</strong>
                    <p className="address-text">{selectedNoticeForPreview.opponentAddress || 'Sector 18, BKC, Bandra East, Mumbai 400051'}</p>
                  </div>

                  <div className="notice-from-pane">
                    <span className="address-label">UNDER PEREMPTORY INSTRUCTIONS FROM (CLAIMANT):</span>
                    <strong className="address-name">{selectedNoticeForPreview.clientName || 'Sunil Patil (M/s Vardhaman Logistics)'}</strong>
                    <p className="address-text">{clientEmail}</p>
                  </div>
                </div>

                {/* Subject */}
                <div className="notice-subject-section">
                  <strong>SUBJECT: </strong>
                  <u>
                    STATUTORY LEGAL DEMAND NOTICE UNDER APPLICABLE COMMERCIAL LAWS AND SECTION 138 OF THE NEGOTIABLE INSTRUMENTS ACT FOR IMMEDIATE RECOVERY OF {(selectedNoticeForPreview.claimAmount || '₹5,00,000').toUpperCase()} WITH STATUTORY CURE PERIOD OF {(selectedNoticeForPreview.statutoryCurePeriod || '15 Days').toUpperCase()}.
                  </u>
                </div>

                {/* Body */}
                <div className="notice-formal-body">
                  <p><strong>Sir / Madam,</strong></p>
                  <p>
                    Under explicit, peremptory instructions and authority from my client, <strong>{selectedNoticeForPreview.clientName || 'Sunil Patil'}</strong>, I hereby issue and serve upon you this Statutory Legal Demand Notice on the following grounds:
                  </p>
                  <p>
                    <strong>1. Commercial Engagement & Debt:</strong> That in the ordinary course of business, my client rendered commercial transport and logistics services to your entity, <em>{selectedNoticeForPreview.opponentName || 'Opponent Party'}</em>, under valid verified tax invoices.
                  </p>
                  <p className="highlighted-narrative-paragraph">
                    <strong>2. Specific Ground of Breach:</strong><br />
                    "{selectedNoticeForPreview.factualNarrative || 'Default in liquidating legally enforceable debt for transport and supply chain operations.'}"
                  </p>
                  <p className="statutory-demand-paragraph">
                    <strong>3. STATUTORY DEMAND & REQUISITION:</strong><br />
                    You are hereby formally called upon and required to make payment of the entire outstanding sum of <strong>{selectedNoticeForPreview.claimAmount || '₹5,00,000'}</strong> together with statutory interest within a mandatory cure period of <strong>{selectedNoticeForPreview.statutoryCurePeriod || '15 Days'}</strong>.
                  </p>
                  <p>
                    <strong>4. Peremptory Warning:</strong> Take notice that in case of non-compliance within the stipulated period, my client will initiate summary recovery proceedings under Order XXXVII CPC and criminal prosecution without further reference.
                  </p>
                </div>

                {/* Signatory */}
                <div className="notice-signatory-box">
                  <p className="signatory-salutation">Yours faithfully,</p>
                  <div className="signatory-signature-line">
                    <span className="signatory-name-script">{selectedNoticeForPreview.advocateName || 'Adv. Rajeshwar Rao'}</span>
                  </div>
                  <strong className="signatory-advocate-title">{selectedNoticeForPreview.advocateName || 'Adv. Rajeshwar Rao'}</strong>
                  <p className="signatory-advocate-meta">
                    Advocate for Claimant<br />
                    Bar Council Enrolment No: <strong>{selectedNoticeForPreview.advocateBarEnrolment || 'MAH/4829/2012'}</strong><br />
                    High Court of Judicature at Bombay
                  </p>
                </div>
              </div>
            </div>

            <div className="notice-modal-footer">
              <button
                type="button"
                className="notice-modal-print-btn"
                onClick={() => window.print()}
              >
                <Printer size={16} />
                <span>Print Copy</span>
              </button>
              <button
                type="button"
                className="notice-modal-download-btn"
                onClick={handleDownloadClientNoticePdf}
                disabled={isGeneratingClientNoticePdf}
                title="Download PDF Notice"
              >
                {isGeneratingClientNoticePdf ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" style={{ width: '14px', height: '14px', borderWidth: '2px', display: 'inline-block' }}></span>
                    <span>Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    <span>Download PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS CONFIRMATION MODAL: Upload Case Document */}
      {showUploadSuccessModal && uploadSuccessData && (
        <div
          className="client-modal-backdrop"
          onClick={() => setShowUploadSuccessModal(false)}
          style={{ zIndex: 10001 }}
        >
          <div
            className="client-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '520px',
              width: '100%',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(10, 25, 47, 0.35)',
              border: '1px solid #E2E8F0',
            }}
          >
            {/* Modal Header with Close Button */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                padding: '16px 20px 0 20px',
              }}
            >
              <button
                type="button"
                onClick={() => setShowUploadSuccessModal(false)}
                className="client-modal-close"
                aria-label="Close success popup"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '0 28px 28px 28px', textAlign: 'center' }}>
              {/* Green Success Checkmark Icon */}
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  background: '#DCFCE7',
                  border: '3px solid #86EFAC',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px auto',
                  boxShadow: '0 8px 16px rgba(22, 163, 74, 0.15)',
                }}
              >
                <CheckCircle2 size={42} color="#16A34A" strokeWidth={2.5} />
              </div>

              {/* Heading */}
              <h3
                style={{
                  fontSize: '1.4rem',
                  fontWeight: 700,
                  color: '#0A192F',
                  margin: '0 0 8px 0',
                  letterSpacing: '-0.02em',
                }}
              >
                Document Uploaded Successfully!
              </h3>

              {/* Message */}
              <p
                style={{
                  fontSize: '0.92rem',
                  color: '#475569',
                  lineHeight: '1.5',
                  margin: '0 0 22px 0',
                }}
              >
                Your case document has been securely uploaded and shared with your assigned Advocate.
              </p>

              {/* Document Summary Card */}
              <div
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  padding: '16px 20px',
                  textAlign: 'left',
                  marginBottom: '24px',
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
                  {/* Document Title */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '6px 12px',
                      paddingBottom: '10px',
                      borderBottom: '1px solid #E2E8F0',
                    }}
                  >
                    <span style={{ color: '#64748B', fontWeight: 500, minWidth: 0 }}>
                      Document Title
                    </span>
                    <span
                      style={{
                        color: '#0A192F',
                        fontWeight: 600,
                        textAlign: 'right',
                        wordBreak: 'break-word',
                      }}
                    >
                      {uploadSuccessData.title}
                    </span>
                  </div>

                  {/* Case Number */}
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
                    <span style={{ color: '#64748B', fontWeight: 500 }}>Case Number</span>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        color: '#0A192F',
                        fontWeight: 700,
                        background: '#EEF2F6',
                        padding: '2px 8px',
                        borderRadius: '6px',
                        border: '1px solid #CBD5E1',
                      }}
                    >
                      {uploadSuccessData.caseNumber}
                    </span>
                  </div>

                  {/* Document Category */}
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
                    <span style={{ color: '#64748B', fontWeight: 500 }}>Document Category</span>
                    <span style={{ color: '#1E293B', fontWeight: 600, textAlign: 'right' }}>
                      {uploadSuccessData.category}
                    </span>
                  </div>

                  {/* Upload Date and Time */}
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
                    <span style={{ color: '#64748B', fontWeight: 500 }}>Upload Date and Time</span>
                    <span style={{ color: '#1E293B', fontWeight: 600 }}>
                      {uploadSuccessData.uploadDateTime}
                    </span>
                  </div>

                  {/* Status */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <span style={{ color: '#64748B', fontWeight: 500 }}>Status</span>
                    <span
                      style={{
                        background: '#DCFCE7',
                        color: '#15803D',
                        border: '1px solid #86EFAC',
                        borderRadius: '20px',
                        padding: '3px 10px',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          background: '#16A34A',
                        }}
                      />
                      {uploadSuccessData.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  gap: '12px',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadSuccessModal(false);
                    if (onNavigate) {
                      onNavigate('client-documents');
                    }
                  }}
                  style={{
                    flex: '1 1 180px',
                    padding: '12px 20px',
                    background: '#0A192F',
                    border: '1px solid #D4AF37',
                    borderRadius: '8px',
                    color: '#F3E5AB',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    boxShadow: '0 4px 10px rgba(10, 25, 47, 0.25)',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#1E3A5F')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = '#0A192F')}
                >
                  <FileText size={16} color="#D4AF37" />
                  <span>View My Documents</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowUploadSuccessModal(false);
                    if (onNavigate) {
                      onNavigate('client-dashboard');
                    }
                  }}
                  style={{
                    flex: '1 1 180px',
                    padding: '12px 20px',
                    background: '#F1F5F9',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    color: '#1E293B',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#E2E8F0')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = '#F1F5F9')}
                >
                  <ArrowLeft size={16} />
                  <span>Back to Dashboard</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
