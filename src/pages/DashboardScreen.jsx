import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../localization/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { AppConstants } from '../utils/constants';
import {
  sanitizeMobileInput,
  isValidMobileNumber,
  blockNonNumericKeys,
} from '../utils/validation';
import '../styles/DashboardScreen.css';
import {
  Bell,
  Building2,
  Folder,
  Gavel,
  Calendar as CalendarIcon,
  AlertCircle,
  Wallet,
  ChevronRight,
  ChevronLeft,
  PlusCircle,
  FileEdit,
  SquarePen,
  FileUp,
  RefreshCw,
  LayoutGrid,
  User,
  Scale,
  FolderOpen,
  FileText,
  BookOpen,
  BookMarked,
  Bot,
  CreditCard,
  Paperclip,
  Check,
  CheckCheck,
  X,
  Menu,
  ShieldCheck,
  CheckCircle2,
  Search,
  Phone,
  Globe,
  ChevronDown,
  Shield,
  ArrowLeft,
  Briefcase,
  MoreVertical,
  Eye,
  Download,
  Trash2,
  Plus,
  Lock,
  Cloud,
  Image as ImageIcon,
  Mail,
  MapPin,
  Camera,
  Mic,
  MicOff,
  PhoneOff,
  Clock,
  Sparkles,
  Share2,
  Volume2,
  Settings,
  LogOut,
  Receipt,
  Award,
  Printer,
  ArrowRight,
  Copy,
  MessageSquare,
  MessageCircle,
  Send,
  UserCheck,
  History,
  Edit3,
} from 'lucide-react';
import Sidebar from '../components/dashboard/Sidebar';
import AILegalAssistantView from '../components/ai/AILegalAssistantView';
import ProfileRedesignedView from '../components/profile/ProfileRedesignedView';
import AdvocateSettingsView from '../components/settings/AdvocateSettingsView';
import RegisterNewCaseView from '../components/cases/RegisterNewCaseView';
import ECourtsServicesView from '../components/ecourts/ECourtsServicesView';
import JudgmentsPrecedentsView from '../components/judgments/JudgmentsPrecedentsView';
import IndianLawsAndCodesView from '../components/legal/IndianLawsAndCodesView';
import AdvocateManagementView from '../components/admin/AdvocateManagementView';
import ClientManagementView from '../components/admin/ClientManagementView';
import CitizenManagementView from '../components/admin/CitizenManagementView';
import ClientDashboardView from '../components/client/ClientDashboardView';
import CitizenDashboardView from '../components/citizen/CitizenDashboardView';
import AdminDashboardView from '../components/admin/AdminDashboardView';
import AdvocateLegalAidAssignmentsView from '../components/advocate/AdvocateLegalAidAssignmentsView';
import nyaySetuDataService, { DATA_CHANGE_EVENT, deduplicateMessages, buildCanonicalConversationId } from '../services/nyaySetuDataService';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import {
  getPanelText,
  translateMatterType,
  translateCaseStatus,
  translateDocCategory,
} from '../localization/panelTranslations';


export const INITIAL_CASES_LIST = [
  {
    id: 'case-1',
    caseNumber: 'CS/1402/2023',
    cnrNumber: 'MHCC010048292023',
    matterType: 'Commercial Summary Suit',
    status: 'Hearing Scheduled',
    statusType: 'scheduled',
    parties: 'M/s Vardhaman Logistics Pvt Ltd v. Apex Infra Projects Ltd',
    court: 'High Court of Judicature at Bombay (Commercial ...',
    client: 'M/s Vardhaman Logistics Pvt Ltd',
    clientMobile: '+91 98201 44521',
    nextHearingDate: '10 Dec 2026',
    stage: 'Final Arguments on Notice of Motion',
    acts: 'Section 9 CPC, Order 37 Rule 2',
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
    clientMobile: '+91 98210 55432',
    nextHearingDate: '28 Nov 2026',
    stage: 'Admissibility Hearing & Bail Revision',
    acts: 'Section 397/401 CrPC r/w Sec 482',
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
    clientMobile: '+91 97654 32109',
    nextHearingDate: '22 Nov 2026',
    stage: 'Cross Examination of Complainant (CW-1)',
    acts: 'Section 138 NI Act, 1881',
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
    clientMobile: '+91 99887 66543',
    nextHearingDate: '15 Oct 2026',
    stage: 'Recovery Warrant Executed Successfully',
    acts: 'Section 40(1) RERA Act, 2016',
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
    clientMobile: '+91 98334 22110',
    nextHearingDate: '18 Dec 2026',
    stage: 'Notice Returnable & Counter Reply',
    acts: 'Section 241/242 Companies Act, 2013',
  },
  {
    id: 'case-6',
    caseNumber: 'ARB/901/2021',
    cnrNumber: 'MHCC010090122021',
    matterType: 'Arbitration Petition',
    status: 'Judgment Delivered',
    statusType: 'disposed',
    parties: 'Apex Buildcon Ltd v. Mumbai Metro Rail Corp',
    court: 'High Court of Judicature at Bombay (Commercial Division)',
    client: 'Apex Buildcon Ltd',
    clientMobile: '+91 97200 88991',
    nextHearingDate: 'Concluded',
    stage: 'Final Arbitral Award Decreed',
    acts: 'Section 34 Arbitration & Conciliation Act, 1996',
  },
];

const NOTICE_I18N = {
  mr: {
    pageTitle: 'वैधानिक कायदेशीर नोटीस जनरेटर',
    newNoticeTab: 'नवीन नोटीस',
    historyTab: 'नोटीस इतिहास',
    resetForm: 'रीसेट करा',
    reviewBannerTitle: 'वकील पडताळणी सूचना',
    sectionClientCase: 'पक्षकार व संबंधित प्रकरण निवडा',
    clientsAvailable: 'जोडलेले पक्षकार उपलब्ध',
    selectClientLabel: 'पक्षकार निवडा',
    selectClientDefault: '-- तुमच्या जोडलेल्या पक्षकारांमधून निवडा --',
    selectCaseLabel: 'संबंधित प्रकरण',
    selectCaseDefault: '-- दावा दाखलपूर्व नोटीस / अद्याप प्रकरण नाही --',
    sectionCategory: 'प्रवर्ग',
    categoryLabel: 'प्रवर्ग',
    catRecovery: 'पैसे वसुली / रक्कम मागणी',
    catChequeBounce: 'धनादेश अनादर (कलम १३८ एन.आय. अ‍ॅक्ट)',
    catBreach: 'कराराचा भंग व नुकसान भरपाई',
    catEviction: 'जागा रिकामी करणे व भाडेकरार समाप्ती',
    catDefamation: 'अब्रूनुकसानी व प्रतिबंधक नोटीस',
    catConsumer: 'ग्राहक तक्रार व सेवा त्रुटी',
    sectionSender: 'नोटीस पाठवणाऱ्याचा तपशील',
    petitionerLabel: 'अर्जदार / तक्रारदार',
    petitionerPlaceholder: 'अर्जदार / तक्रारदार *',
    mobileLabel: 'मोबाईल नंबर (१० अंकी)',
    addressLabel: 'जिल्हा / पत्ता',
    addressPlaceholder: 'जिल्हा / पत्ता *',
    sectionRecipient: 'नोटीस स्वीकारणाऱ्याचा तपशील',
    opponentLabel: 'सामनावाला / प्रतिवादी',
    opponentPlaceholder: 'सामनावाला / प्रतिवादी *',
    opponentAddressLabel: 'सामनावाल्याचा पत्ता',
    opponentAddressPlaceholder: 'सामनावाल्याचा पत्ता *',
    sectionAdvocate: 'वकील',
    advocateLabel: 'वकील',
    advocatePlaceholder: 'वकील *',
    enrolmentLabel: 'सनद क्रमांक',
    enrolmentPlaceholder: 'सनद क्रमांक *',
    sectionDescription: 'तपशील',
    descriptionLabel: 'तपशील',
    descriptionPlaceholder: 'तपशील *',
    claimAmountLabel: 'मागणी रक्कम (₹)',
    claimAmountPlaceholder: 'मागणी रक्कम (₹)',
    demandPeriodLabel: 'मुदत कालावधी',
    days15: '१५ दिवस',
    days30: '३० दिवस',
    days60: '६० दिवस',
    generateNoticeBtn: 'नोटीस तयार करा',
    historyTitle: 'नोटीस इतिहास व प्रेषण स्थिती',
    createNoticeBtn: 'नवीन नोटीस तयार करा',
    noNoticesTitle: 'अद्याप कोणत्याही कायदेशीर नोटिसा तयार केलेल्या नाहीत',
    noNoticesDesc: 'नवीन नोटीस तयार करण्यासाठी "नवीन नोटीस तयार करा" वर क्लिक करा.',
    viewDraft: 'मसुदा पहा',
    editBtn: 'संपादित करा',
    sendToClient: 'पक्षकाराला पाठवा',
    sentToClientBadge: 'पक्षकाराला पाठवले',
    underReviewBadge: 'पुनरावलोकनाधीन',
    modalTitle: 'वैधानिक कायदेशीर नोटीस अधिकृत मसुदा',
    editDraftBtn: 'मसुदा संपादित करा',
    viewPreviewBtn: 'पूर्वावलोकन पहा',
    copyDraftBtn: 'मसुदा कॉपी करा',
    copiedDraftBtn: 'कॉपी झाले',
    saveDraftBtn: 'मसुदा सेव्ह करा',
    downloadPdfBtn: 'PDF डाऊनलोड करा',
    generatingPdf: 'PDF तयार होत आहे...',
    sentBanner: 'नोटीस पडताळली आणि पक्षकाराला पाठवली',
    underReviewBanner: 'सेवापूर्व कायदेशीर नोटीस मसुदा (वकील पुनरावलोकनाधीन)',
    cancelBtn: 'रद्द करा',
    saveEditsBtn: 'बदल सेव्ह करा',
    recentNoticesTitle: 'नुकत्याच तयार केलेल्या कायदेशीर नोटिसा',
    openVaultBtn: 'दस्तऐवज व्हॉल्ट उघडा →',
    viewDraftBtn: 'मसुदा पहा',
    openInVaultBtn: 'व्हॉल्टमध्ये उघडा',
    savedInVaultBadge: '● व्हॉल्टमध्ये सेव्ह केले आणि पक्षकारासोबत शेअर केले',
    refLabel: 'संदर्भ:',
    dateLabel: 'दिनांक:',
    demandLabel: 'मागणी:',
    clientLabel: 'पक्षकार:',
    advocateMetaLabel: 'वकील:',
    reviewAndSend: 'तपासा आणि पक्षकाराला पाठवा',
    sending: 'पाठवत आहे...',
  },
  hi: {
    pageTitle: 'सांविधिक विधिक नोटिस जनरेटर',
    newNoticeTab: 'नया नोटिस',
    historyTab: 'नोटिस इतिहास',
    resetForm: 'रीसेट करें',
    reviewBannerTitle: 'अधिवक्ता समीक्षा सूचना',
    sectionClientCase: 'मुवक्किल और संबंधित मामला चुनें',
    clientsAvailable: 'जुड़े हुए मुवक्किल उपलब्ध',
    selectClientLabel: 'मुवक्किल चुनें',
    selectClientDefault: '-- अपने जुड़े हुए मुवक्किलों में से चुनें --',
    selectCaseLabel: 'संबंधित मामला',
    selectCaseDefault: '-- वाद पूर्व नोटिस / अभी तक कोई मामला दायर नहीं --',
    sectionCategory: 'श्रेणी',
    categoryLabel: 'श्रेणी',
    catRecovery: 'धन वसूली / भुगतान मांग',
    catChequeBounce: 'चेक बाउंस (धारा १३८ एन.आई. एक्ट)',
    catBreach: 'अनुबंध उल्लंघन एवं क्षतिपूर्ति',
    catEviction: 'बेदखली एवं किरायेदारी समाप्ति',
    catDefamation: 'मानहानि एवं रोक नोटिस',
    catConsumer: 'उपभोक्ता विवाद एवं सेवा में कमी',
    sectionSender: 'प्रेषक का विवरण',
    petitionerLabel: 'याचिकाकर्ता / शिकायतकर्ता',
    petitionerPlaceholder: 'याचिकाकर्ता / शिकायतकर्ता *',
    mobileLabel: 'मोबाइल नंबर (१० अंक)',
    addressLabel: 'जिला / पता',
    addressPlaceholder: 'जिला / पता *',
    sectionRecipient: 'प्राप्तकर्ता का विवरण',
    opponentLabel: 'प्रतिवादी / अभियुक्त',
    opponentPlaceholder: 'प्रतिवादी / अभियुक्त *',
    opponentAddressLabel: 'विपक्षी पार्टी का पता',
    opponentAddressPlaceholder: 'विपक्षी पार्टी का पता *',
    sectionAdvocate: 'अधिवक्ता',
    advocateLabel: 'अधिवक्ता',
    advocatePlaceholder: 'अधिवक्ता *',
    enrolmentLabel: 'सनद संख्या',
    enrolmentPlaceholder: 'सनद संख्या *',
    sectionDescription: 'विवरण',
    descriptionLabel: 'विवरण',
    descriptionPlaceholder: 'विवरण *',
    claimAmountLabel: 'दावा राशि (₹)',
    claimAmountPlaceholder: 'दावा राशि (₹)',
    demandPeriodLabel: 'मांग अवधि',
    days15: '१५ दिन',
    days30: '३० दिन',
    days60: '६० दिन',
    generateNoticeBtn: 'नोटिस जनरेट करें',
    historyTitle: 'नोटिस इतिहास एवं प्रेषण स्थिति',
    createNoticeBtn: 'नया नोटिस बनाएं',
    noNoticesTitle: 'अभी तक कोई विधिक नोटिस जनरेट नहीं किया गया है',
    noNoticesDesc: 'नया नोटिस बनाने के लिए "नया नोटिस बनाएं" पर क्लिक करें।',
    viewDraft: 'प्रारूप देखें',
    editBtn: 'संपादित करें',
    sendToClient: 'मुवक्किल को भेजें',
    sentToClientBadge: 'मुवक्किल को भेजा गया',
    underReviewBadge: 'समीक्षाधीन',
    modalTitle: 'सांविधिक विधिक नोटिस औपचारिक प्रारूप',
    editDraftBtn: 'प्रारूप संपादित करें',
    viewPreviewBtn: 'पूर्वावलोकन देखें',
    copyDraftBtn: 'प्रारूप कॉपी करें',
    copiedDraftBtn: 'कॉपी हो गया',
    saveDraftBtn: 'प्रारूप सहेजें',
    downloadPdfBtn: 'PDF डाउनलोड करें',
    generatingPdf: 'PDF तैयार हो रहा है...',
    sentBanner: 'नोटिस सत्यापित और मुवक्किल को भेजा गया',
    underReviewBanner: 'सेवा-पूर्व विधिक नोटिस प्रारूप (अधिवक्ता समीक्षाधीन)',
    cancelBtn: 'रद्द करें',
    saveEditsBtn: 'बदलाव सहेजें',
    recentNoticesTitle: 'हाल ही में जनरेट किए गए विधिक नोटिस',
    openVaultBtn: 'दस्तावेज़ वॉल्ट खोलें →',
    viewDraftBtn: 'प्रारूप देखें',
    openInVaultBtn: 'वॉल्ट में खोलें',
    savedInVaultBadge: '● वॉल्ट में सहेजा गया और मुवक्किल से साझा किया गया',
    refLabel: 'संदर्भ:',
    dateLabel: 'दिनांक:',
    demandLabel: 'मांग:',
    clientLabel: 'मुवक्किल:',
    advocateMetaLabel: 'अधिवक्ता:',
    reviewAndSend: 'समीक्षा करें और मुवक्किल को भेजें',
    sending: 'भेज रहे हैं...',
  },
  en: {
    pageTitle: 'Statutory Legal Notice Generator',
    newNoticeTab: 'New Notice',
    historyTab: 'Notice History',
    resetForm: 'Reset Form',
    reviewBannerTitle: 'Mandatory Advocate Review Notice',
    sectionClientCase: 'Select Client & Linked Court Matter',
    clientsAvailable: 'Linked Clients Available',
    selectClientLabel: 'Select Client',
    selectClientDefault: '-- Choose from your linked clients --',
    selectCaseLabel: 'Select Case',
    selectCaseDefault: '-- Pre-Litigation Notice / No Case Filed Yet --',
    sectionCategory: 'Category',
    categoryLabel: 'Category',
    catRecovery: 'Recovery of Money / Payment Demand',
    catChequeBounce: 'Cheque Bounce u/s 138 NI Act',
    catBreach: 'Breach of Contract & Damages',
    catEviction: 'Eviction & Tenancy Termination',
    catDefamation: 'Defamation & Cease and Desist',
    catConsumer: 'Consumer Dispute & Service Deficiency',
    sectionSender: 'Sender Details',
    petitionerLabel: 'Petitioner / Complainant',
    petitionerPlaceholder: 'Petitioner / Complainant *',
    mobileLabel: 'Mobile Number (10 Digits)',
    addressLabel: 'District / Address',
    addressPlaceholder: 'District / Address *',
    sectionRecipient: 'Recipient Details',
    opponentLabel: 'Respondent / Accused',
    opponentPlaceholder: 'Respondent / Accused *',
    opponentAddressLabel: 'Opponent Party Address',
    opponentAddressPlaceholder: 'Opponent Party Address *',
    sectionAdvocate: 'Advocate',
    advocateLabel: 'Advocate',
    advocatePlaceholder: 'Advocate *',
    enrolmentLabel: 'Enrolment No',
    enrolmentPlaceholder: 'Enrolment No *',
    sectionDescription: 'Description',
    descriptionLabel: 'Description',
    descriptionPlaceholder: 'Description *',
    claimAmountLabel: 'Claim Amount (₹)',
    claimAmountPlaceholder: 'Claim Amount (₹)',
    demandPeriodLabel: 'Demand Period',
    days15: '15 Days',
    days30: '30 Days',
    days60: '60 Days',
    generateNoticeBtn: 'Generate Notice',
    historyTitle: 'Notice History & Dispatch Status',
    createNoticeBtn: 'Create New Notice',
    noNoticesTitle: 'No Legal Notices Generated Yet',
    noNoticesDesc: 'Click "Create New Notice" to generate your first professional statutory legal demand notice.',
    viewDraft: 'View Draft',
    editBtn: 'Edit',
    sendToClient: 'Share with Client',
    sentToClientBadge: 'Shared',
    underReviewBadge: 'Not Shared',
    deliveredBadge: 'Delivered',
    markDeliveredBtn: 'Mark Delivered',
    modalTitle: 'Statutory Legal Notice Formal Draft',
    editDraftBtn: 'Edit Draft',
    viewPreviewBtn: 'View Preview',
    copyDraftBtn: 'Copy Draft',
    copiedDraftBtn: 'Copied Draft',
    saveDraftBtn: 'Save Notice Draft',
    downloadPdfBtn: 'Download PDF',
    generatingPdf: 'Generating PDF...',
    sentBanner: 'Sharing Status: Shared with Client',
    deliveredBanner: 'Delivery Confirmed',
    underReviewBanner: 'Sharing Status: Not Shared (Private to Advocate)',
    cancelBtn: 'Cancel',
    saveEditsBtn: 'Save Draft Edits',
    recentNoticesTitle: 'Recently Generated Legal Notices',
    openVaultBtn: 'Open Document Vault →',
    viewDraftBtn: 'View Draft',
    openInVaultBtn: 'Open in Vault',
    savedInVaultBadge: '● Shared with Client',
    privateVaultBadge: '● Not Shared (Private Draft)',
    refLabel: 'Ref:',
    dateLabel: 'Date:',
    demandLabel: 'Demand:',
    clientLabel: 'Client:',
    advocateMetaLabel: 'Advocate:',
    reviewAndSend: 'Share with Client',
    sending: 'Sharing...',
  },
};

export default function DashboardScreen({ initialMenu }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, resetFlow, selectRole, updateUserProfile, enableRoleForUser } = useAuth();
  const { currentLocale, setLanguage, t } = useLanguage();
  const noticeStrings = NOTICE_I18N[currentLocale] || NOTICE_I18N.en;
  const [selectedMenu, setSelectedMenu] = useState(() => {
    if (initialMenu && initialMenu !== 'notifications') return initialMenu;
    if (typeof window !== 'undefined') {
      if (window.location.pathname === '/cases') return 'cases-my';
      if (window.location.pathname === '/profile') return 'profile';
      if (window.location.pathname === '/settings') return 'settings';
      if (window.location.pathname === '/documents') return 'documents-panel';
      if (window.location.pathname === '/calendar') return 'calendar';
      if (window.location.pathname === '/consultations') return 'consultation';
      if (window.location.pathname === '/payments') return 'payments';
      if (window.location.pathname === '/notice-generator') return 'notice-generator';
      if (window.location.pathname === '/ai-assistant') return 'ai-assistant';
      if (window.location.pathname === '/acts-browser' || window.location.pathname === '/legal-library') return 'legal-library';
      const params = new URLSearchParams(window.location.search);
      const menu = params.get('menu');
      if (menu && menu !== 'notifications') return menu;
    }
    return 'dashboard';
  });

  useEffect(() => {
    const isClient = selectedPersona === 'client';
    const isCitizen = selectedPersona === 'citizen';
    const isAdmin = selectedPersona === 'admin';
    if (location?.pathname === '/notifications' || initialMenu === 'notifications') {
      setShowNotificationsModal(true);
    } else if (location?.pathname === '/cases') {
      setSelectedMenu((prev) =>
        isClient
          ? 'client-cases'
          : isCitizen
          ? 'citizen-dashboard'
          : isAdmin
          ? 'admin-cases'
          : prev && prev.startsWith('cases-')
          ? prev
          : 'cases-my'
      );
    } else if (location?.pathname === '/dashboard') {
      setSelectedMenu(isClient ? 'client-dashboard' : isCitizen ? 'citizen-dashboard' : isAdmin ? 'admin-dashboard' : 'dashboard');
    } else if (location?.pathname === '/documents') {
      setSelectedMenu((prev) =>
        isClient
          ? 'client-documents'
          : isCitizen
          ? 'citizen-dashboard'
          : isAdmin
          ? 'admin-documents'
          : prev && (prev === 'documents' || prev.startsWith('documents-') || prev.startsWith('docs-'))
          ? prev
          : 'documents-panel'
      );
    } else if (location?.pathname === '/profile') {
      setSelectedMenu(isClient ? 'client-profile' : isCitizen ? 'citizen-profile' : isAdmin ? 'admin-profile' : 'profile');
    } else if (location?.pathname === '/settings') {
      setSelectedMenu(isCitizen ? 'citizen-profile' : isAdmin ? 'admin-settings' : 'settings');
    } else if (location?.pathname === '/calendar' || location?.pathname === '/consultations') {
      setSelectedMenu((prev) =>
        isClient
          ? 'client-appointments'
          : isCitizen
          ? 'citizen-appointments'
          : isAdmin
          ? 'admin-consultations'
          : prev && (prev.startsWith('calendar-') || prev.startsWith('consultation-'))
          ? prev
          : 'calendar-appointments'
      );
    } else if (location?.pathname === '/payments') {
      setSelectedMenu((prev) =>
        isClient ? 'client-payments' : isCitizen ? 'citizen-dashboard' : isAdmin ? 'admin-payments' : prev && prev.startsWith('payments-') ? prev : 'payments-transactions'
      );
    } else if (location?.pathname === '/notice-generator') {
      setSelectedMenu(isCitizen ? 'citizen-dashboard' : isAdmin ? 'admin-dashboard' : 'notice-generator');
    } else if (location?.pathname === '/add-case') {
      setSelectedMenu(isCitizen ? 'citizen-find-advocate' : isAdmin ? 'admin-cases' : 'add-case');
    } else if (location?.pathname === '/ai-assistant') {
      setSelectedMenu(isCitizen ? 'citizen-ai-assistant' : isAdmin ? 'admin-dashboard' : 'ai-assistant');
    } else if (location?.pathname === '/judgments' || location?.pathname === '/judgments-precedents') {
      setSelectedMenu(isCitizen ? 'citizen-library' : isAdmin ? 'admin-dashboard' : 'judgments');
    } else if (location?.pathname === '/ecourts-search' || location?.pathname === '/ecourts-services') {
      setSelectedMenu(isCitizen ? 'citizen-dashboard' : isAdmin ? 'admin-cases' : 'ecourts-services');
    } else if (location?.pathname === '/admin-advocates' || location?.pathname === '/admin/advocates' || location?.pathname === '/admin-cms' || location?.pathname === '/admin') {
      setSelectedMenu('admin-advocates');
    } else if (location?.pathname === '/admin-clients' || location?.pathname === '/admin/clients') {
      setSelectedMenu('admin-clients');
    } else if (location?.pathname === '/admin-citizens' || location?.pathname === '/admin/citizens') {
      setSelectedMenu('admin-citizens');
    } else if (location?.pathname === '/acts-browser' || location?.pathname === '/legal-library') {
      setSelectedMenu(isCitizen ? 'citizen-library' : isAdmin ? 'admin-dashboard' : 'legal-library');
    } else if (initialMenu && initialMenu !== 'notifications') {
      setSelectedMenu(initialMenu);
    }
  }, [location?.pathname, initialMenu]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return sessionStorage.getItem('nyaysetu_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem('nyaysetu_sidebar_collapsed', String(isSidebarCollapsed));
    } catch {
      // ignore storage errors
    }
  }, [isSidebarCollapsed]);

  useEffect(() => {
    const handleViewportResize = () => {
      if (window.innerWidth >= 1024 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleViewportResize);
    return () => window.removeEventListener('resize', handleViewportResize);
  }, [isMobileMenuOpen]);
  const [isOnline, setIsOnline] = useState(true);
  const [showAddCaseModal, setShowAddCaseModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const initialPersona = user?.role ? (user.role === 'ADMIN' ? 'admin' : user.role === 'ADVOCATE' ? 'advocate' : user.role === 'CLIENT' ? 'client' : user.role === 'CITIZEN' ? 'citizen' : user.role.toLowerCase()) : 'advocate';
  const [selectedPersona, setSelectedPersona] = useState(initialPersona);

  // Sync selectedPersona automatically when user logs in or switches accounts
  useEffect(() => {
    if (user?.role) {
      const mappedRole = user.role === 'ADMIN' ? 'admin' : user.role === 'ADVOCATE' ? 'advocate' : user.role === 'CLIENT' ? 'client' : user.role === 'CITIZEN' ? 'citizen' : user.role.toLowerCase();
      setSelectedPersona(mappedRole);
    }
  }, [user?.id, user?.role]);

  // Ensure Advocate Settings is accessible only to authenticated Advocates
  useEffect(() => {
    if (selectedMenu === 'settings') {
      const isAdv = selectedPersona === 'advocate' || user?.role?.toUpperCase() === 'ADVOCATE';
      if (!isAdv) {
        setSelectedMenu('dashboard');
        navigate('/dashboard');
      }
    }
  }, [selectedMenu, selectedPersona, user?.role, navigate]);

  // Sync casesList for Advocate persona with strict advocate filtering
  useEffect(() => {
    const syncAdvocateCases = () => {
      if (selectedPersona === 'advocate') {
        const advocateIdentifier = user?.email || user?.name || '';
        const advocateUid = user?.uid || user?.id || '';
        if (advocateIdentifier || advocateUid) {
          const loaded = nyaySetuDataService.getCasesForAdvocate(advocateIdentifier, advocateUid);
          setCasesList(loaded);
        } else {
          setCasesList([]);
        }
      }
    };
    syncAdvocateCases();
    window.addEventListener(DATA_CHANGE_EVENT, syncAdvocateCases);
    window.addEventListener('storage', syncAdvocateCases);
    return () => {
      window.removeEventListener(DATA_CHANGE_EVENT, syncAdvocateCases);
      window.removeEventListener('storage', syncAdvocateCases);
    };
  }, [user?.id, user?.uid, user?.email, user?.name, selectedPersona]);

  // Sync real-time notifications across ALL personas strictly scoped by logged-in UID & email
  useEffect(() => {
    const activeUid = user?.uid || user?.id || '';
    const activeEmail = (user?.email || '').toLowerCase().trim();

    // Clear previous session notifications immediately on account / role switch
    setNotificationsList([]);

    if (!activeUid && !activeEmail && selectedPersona !== 'admin') {
      return;
    }

    const unsubscribe = nyaySetuDataService.subscribeToUserNotifications(
      {
        userId: activeUid || (selectedPersona === 'admin' ? 'admin_1' : ''),
        userEmail: activeEmail || (selectedPersona === 'admin' ? 'admin@nyaysetu.in' : ''),
        role: selectedPersona,
      },
      (notifs) => {
        setNotificationsList(Array.isArray(notifs) ? notifs : []);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [selectedPersona, user?.email, user?.role, user?.id, user?.uid]);

  const [notificationsFilter, setNotificationsFilter] = useState('all');
  const [notificationsList, setNotificationsList] = useState([]);
  const unreadCount = notificationsList.filter((n) => !n.isRead).length;

  // Advocate Reply to Client Messages states
  const [showAdvocateChatModal, setShowAdvocateChatModal] = useState(false);
  const [activeChatPartner, setActiveChatPartner] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [advocateReplyText, setAdvocateReplyText] = useState('');
  const [advocateAttachedDoc, setAdvocateAttachedDoc] = useState(null);
  const [advocateUploadProgress, setAdvocateUploadProgress] = useState(0);
  const [isUploadingAdvocateDoc, setIsUploadingAdvocateDoc] = useState(false);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const isSendingReplyRef = useRef(false);
  const [advocateConversations, setAdvocateConversations] = useState([]);
  const [conversationSearchTerm, setConversationSearchTerm] = useState('');
  const chatScrollRef = useRef(null);
  const advocateFileRef = useRef(null);
  const advocateModalFileRef = useRef(null);

  const isAdvocateRole = user?.role?.toUpperCase() === 'ADVOCATE' || user?.enabledRoles?.includes('ADVOCATE');
  const advocateEmail = (isAdvocateRole ? (user?.email || '') : '').toLowerCase().trim();
  const advocateUid = isAdvocateRole ? (user?.uid || user?.id || '') : '';
  const advocateName = isAdvocateRole ? (user?.name || 'Advocate') : '';

  // Reset chat state whenever the logged-in advocate account changes (prevents cross-session leakage)
  useEffect(() => {
    setActiveChatPartner(null);
    setChatMessages([]);
    setAdvocateReplyText('');
    setAdvocateAttachedDoc(null);
    setShowAdvocateChatModal(false);
    setAdvocateConversations([]);
  }, [advocateEmail, advocateUid]);

  // Load and subscribe to conversations for this advocate (strict role isolation)
  useEffect(() => {
    if (!isAdvocateRole || (!advocateEmail && !advocateUid)) {
      setAdvocateConversations([]);
      return;
    }

    const loadConversations = () => {
      const convs = nyaySetuDataService.getConversationsForAdvocate(advocateEmail, advocateUid);
      setAdvocateConversations(convs);
      if (!activeChatPartner && convs.length > 0) {
        const first = convs[0];
        setActiveChatPartner({
          clientName: first.clientName,
          clientEmail: first.clientEmail,
          clientUid: first.clientUid,
          caseNumber: first.caseNumber,
          conversationId: first.conversationId,
          advocateName,
          advocateEmail,
          advocateUid,
        });
        const initialMsgs = nyaySetuDataService.getMessages(first.clientEmail, first.clientUid, first.conversationId, 'advocate', first.caseNumber, advocateEmail, advocateUid);
        setChatMessages(initialMsgs);
      } else if (activeChatPartner) {
        const refreshedMsgs = nyaySetuDataService.getMessages(
          activeChatPartner.clientEmail,
          activeChatPartner.clientUid,
          activeChatPartner.conversationId,
          'advocate',
          activeChatPartner.caseNumber,
          advocateEmail,
          advocateUid
        );
        setChatMessages(refreshedMsgs);
      }
    };

    loadConversations();
    const handleDataSync = () => loadConversations();
    window.addEventListener(DATA_CHANGE_EVENT, handleDataSync);
    window.addEventListener('storage', handleDataSync);
    return () => {
      window.removeEventListener(DATA_CHANGE_EVENT, handleDataSync);
      window.removeEventListener('storage', handleDataSync);
    };
  }, [isAdvocateRole, advocateEmail, advocateUid, advocateName, activeChatPartner?.conversationId, activeChatPartner?.clientEmail, activeChatPartner?.caseNumber]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if ((showAdvocateChatModal || selectedMenu === 'messages') && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, showAdvocateChatModal, selectedMenu]);

  // Live Firestore subscription and read receipts when chat modal or messages page is open
  useEffect(() => {
    if ((!showAdvocateChatModal && selectedMenu !== 'messages') || !activeChatPartner || !isAdvocateRole) return;

    const unsubscribe = nyaySetuDataService.subscribeToMessages(
      {
        role: 'advocate',
        conversationId: activeChatPartner.conversationId,
        clientEmail: activeChatPartner.clientEmail,
        clientUid: activeChatPartner.clientUid,
        advocateEmail,
        advocateUid,
        peerEmail: activeChatPartner.clientEmail,
        peerUid: activeChatPartner.clientUid,
        caseNumber: activeChatPartner.caseNumber,
      },
      (updated) => {
        const deduped = deduplicateMessages(updated);
        setChatMessages(deduped);
        const hasUnreadFromClient = deduped.some((m) => {
          const mSender = (m.senderEmail || '').toLowerCase().trim();
          const isFromOther =
            (m.senderRole && m.senderRole !== 'advocate') ||
            (advocateEmail && mSender && mSender !== advocateEmail);
          return isFromOther && !m.isRead && m.status !== 'read';
        });
        if (hasUnreadFromClient) {
          nyaySetuDataService.markMessagesAsRead(
            activeChatPartner.conversationId,
            advocateEmail,
            advocateUid
          );
        }
      }
    );

    // Mark client messages as read in real-time
    nyaySetuDataService.markMessagesAsRead(
      activeChatPartner.conversationId,
      advocateEmail,
      advocateUid
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [isAdvocateRole, showAdvocateChatModal, selectedMenu, activeChatPartner?.conversationId, activeChatPartner?.clientEmail, activeChatPartner?.clientUid, activeChatPartner?.caseNumber, advocateEmail, advocateUid]);

  const handleOpenClientChat = (clientName, clientEmail, clientUid, caseNumber) => {
    const cNumber = caseNumber || 'General';
    const cEmail = (clientEmail || '').toLowerCase().trim();
    const cUid = clientUid || cEmail || 'client';
    const cName = clientName || 'Client';

    const conversationId = buildCanonicalConversationId(advocateEmail || advocateUid, cEmail || cUid);

    const partner = {
      clientName: cName,
      clientEmail: cEmail,
      clientUid: cUid,
      caseNumber: cNumber,
      conversationId,
      advocateName,
      advocateEmail,
      advocateUid,
    };

    setActiveChatPartner(partner);
    const msgs = nyaySetuDataService.getMessages(cEmail, cUid, conversationId, 'advocate', cNumber, advocateEmail, advocateUid);
    setChatMessages(deduplicateMessages(msgs));
    nyaySetuDataService.markMessagesAsRead(conversationId, advocateEmail, advocateUid);
    setSelectedMenu('messages');
    showToast(`💬 Opened chat with ${cName}`);
  };

  const handleAdvocateFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      showToast('⚠️ File size exceeds 25MB limit.');
      if (advocateFileRef.current) advocateFileRef.current.value = '';
      if (advocateModalFileRef.current) advocateModalFileRef.current.value = '';
      return;
    }
    setIsUploadingAdvocateDoc(true);
    setAdvocateUploadProgress(0);
    try {
      const convId = activeChatPartner?.conversationId || 'general';
      const att = await nyaySetuDataService.uploadChatAttachment(file, convId, (pct) => {
        setAdvocateUploadProgress(pct);
      });
      setAdvocateAttachedDoc(att);
      showToast(`📎 Ready to send: "${file.name}"`);
    } catch (err) {
      console.error('Advocate upload error:', err);
      showToast(`❌ Upload failed: ${err.message || 'Please retry'}`);
    } finally {
      setIsUploadingAdvocateDoc(false);
    }
  };

  const handleSendAdvocateReply = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isSendingReplyRef.current || isSendingReply || isUploadingAdvocateDoc) return;
    const textToSend = advocateReplyText.trim();
    const docToSend = advocateAttachedDoc;
    if ((!textToSend && !docToSend) || !activeChatPartner) return;

    isSendingReplyRef.current = true;
    setIsSendingReply(true);
    setAdvocateReplyText('');
    setAdvocateAttachedDoc(null);
    setAdvocateUploadProgress(0);
    if (advocateFileRef.current) advocateFileRef.current.value = '';
    if (advocateModalFileRef.current) advocateModalFileRef.current.value = '';

    try {
      const replyMsg = await nyaySetuDataService.sendMessage({
        senderRole: 'advocate',
        senderName: advocateName,
        senderEmail: advocateEmail,
        senderUid: advocateUid,
        advocateName,
        advocateEmail,
        advocateUid,
        receiverRole: activeChatPartner.partyRole || 'client',
        partyRole: activeChatPartner.partyRole || 'client',
        receiverName: activeChatPartner.clientName,
        receiverEmail: activeChatPartner.clientEmail,
        receiverUid: activeChatPartner.clientUid,
        clientName: activeChatPartner.clientName,
        clientEmail: activeChatPartner.clientEmail,
        clientUid: activeChatPartner.clientUid,
        caseNumber: activeChatPartner.caseNumber,
        conversationId: activeChatPartner.conversationId,
        text: textToSend,
        attachment: docToSend,
      });

      setChatMessages((prev) => deduplicateMessages([...prev, replyMsg]));
      showToast(`💬 Reply sent to ${activeChatPartner.clientName}`);
    } catch (err) {
      setAdvocateReplyText(textToSend);
      setAdvocateAttachedDoc(docToSend);
      showToast(`❌ Failed to send reply: ${err.message}`);
    } finally {
      isSendingReplyRef.current = false;
      setIsSendingReply(false);
    }
  };

  const formatNotificationDateTime = (item) => {
    if (!item) return '';
    const dateVal = item.createdAt || item.date;
    if (dateVal) {
      try {
        const d = new Date(dateVal);
        if (!isNaN(d.getTime())) {
          const dateStr = d.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          });
          const timeStr = d.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
          return `${dateStr} • ${timeStr}`;
        }
      } catch (e) {}
    }
    return item.time || 'Recently';
  };

  const handleNotificationClick = (item) => {
    const currentUid = user?.uid || user?.id || '';
    const currentEmail = (user?.email || '').toLowerCase().trim();

    // 1. Mark as read immediately
    if (nyaySetuDataService?.markAsRead) {
      nyaySetuDataService.markAsRead(item.id || item.notificationId, currentUid, currentEmail, selectedPersona);
    }
    setNotificationsList((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
    );

    // 2. Message Notification -> Open exact conversation for the logged-in persona
    const isMessageNotif =
      item.notificationType === 'message' ||
      item.category === 'messages' ||
      item.type === 'message' ||
      Boolean(item.relatedConversationId || item.conversationId) ||
      (item.title && (item.title.toLowerCase().includes('message') || item.title.toLowerCase().includes('संदेश')));

    if (isMessageNotif && item.notificationType !== 'consultation_request') {
      setShowNotificationsModal(false);

      if (selectedPersona === 'client') {
        setSelectedMenu('client-messages');
        showToast(`💬 Opening messages with ${item.senderName || 'Counsel'}`);
        return;
      }

      if (selectedPersona === 'citizen') {
        window.dispatchEvent(
          new CustomEvent('nyaysetu_open_citizen_chat', {
            detail: {
              advocateName: item.advocateName || item.senderName || 'Advocate',
              advocateEmail: (item.advocateEmail || item.senderEmail || '').toLowerCase().trim(),
              advocateUid: item.advocateUid || item.senderUserId || item.senderUid || '',
              conversationId: item.relatedConversationId || item.conversationId || '',
              caseNumber: item.caseNumber || item.relatedCaseId || 'Consultation',
            },
          })
        );
        showToast(`💬 Opening conversation with ${item.advocateName || item.senderName || 'Advocate'}`);
        return;
      }

      const activeAdvUid = currentUid || advocateUid;
      const activeAdvEmail = currentEmail || (advocateEmail || '').toLowerCase().trim();
      const activeAdvName = user?.name || advocateName || 'Assigned Counsel';

      const partyEmail = (item.clientEmail || item.senderEmail || '').toLowerCase().trim();
      const partyName = item.clientName || item.senderName || (item.title ? item.title.replace(/New Message from\s*/i, '').trim() : 'Client');
      const partyUid = item.clientUid || item.senderUserId || item.senderUid || item.clientId || partyEmail || 'client';
      const partyRole = item.senderRole === 'citizen' ? 'citizen' : 'client';
      const caseNumber = item.caseNumber || item.caseNo || 'General';
      const conversationId =
        item.relatedConversationId ||
        item.conversationId ||
        buildCanonicalConversationId(activeAdvEmail || activeAdvUid, partyEmail || partyUid);

      const partner = {
        clientName: partyName,
        clientEmail: partyEmail,
        clientUid: partyUid,
        partyRole,
        caseNumber,
        conversationId,
        notificationId: item.id,
        advocateName: activeAdvName,
        advocateEmail: activeAdvEmail,
        advocateUid: activeAdvUid,
      };

      setActiveChatPartner(partner);

      const msgs = nyaySetuDataService.getMessages(partyEmail, partyUid, conversationId, 'advocate', caseNumber, activeAdvEmail, activeAdvUid);
      setChatMessages(deduplicateMessages(msgs));
      nyaySetuDataService.markMessagesAsRead(conversationId, activeAdvEmail, activeAdvUid);
      setShowAdvocateChatModal(true);

      showToast(`💬 Opened conversation with ${partyName}`);
      return;
    }

    // 3. Navigate cleanly to relevant section
    setShowNotificationsModal(false);
    if (
      item.route === '/documents' ||
      item.type === 'document' ||
      item.category === 'documents' ||
      item.notificationType === 'document_upload' ||
      item.notificationType === 'document_status' ||
      item.notificationType === 'legal_notice'
    ) {
      if (selectedPersona === 'client') {
        setSelectedMenu('client-documents');
      } else if (selectedPersona === 'admin') {
        setSelectedMenu('admin-documents');
      } else if (selectedPersona === 'citizen') {
        setSelectedMenu('citizen-appointments');
      } else {
        setSelectedMenu('documents-panel');
        navigate('/documents');
      }
    } else if (item.category === 'hearings' || item.route === '/cases') {
      if (selectedPersona === 'client') {
        setSelectedMenu('client-cases');
      } else if (selectedPersona === 'admin') {
        setSelectedMenu('admin-cases');
      } else {
        setSelectedMenu('cases-my');
        navigate('/cases');
      }
    } else if (item.category === 'consultations' || item.route === '/consultations') {
      if (selectedPersona === 'client') {
        setSelectedMenu('client-appointments');
      } else if (selectedPersona === 'citizen') {
        setSelectedMenu('citizen-appointments');
      } else if (selectedPersona === 'admin') {
        setSelectedMenu('admin-consultations');
      } else {
        setSelectedMenu('calendar-appointments');
        navigate('/consultations');
      }
    } else if (item.category === 'ecourts' || item.route === '/ecourts-search') {
      if (selectedPersona === 'client') {
        setSelectedMenu('client-documents');
      } else if (selectedPersona === 'citizen') {
        setSelectedMenu('citizen-legal-aid');
      } else {
        setSelectedMenu('ecourts-services');
        navigate('/ecourts-search');
      }
    } else if (item.route === '/judgments') {
      if (selectedPersona === 'citizen') {
        setSelectedMenu('citizen-library');
      } else {
        setSelectedMenu('judgments');
        navigate('/judgments');
      }
    } else if (item.route && item.route !== '/dashboard' && item.route !== '/notifications') {
      navigate(item.route);
    }
    showToast(`🔔 ${item.title}`);
  };

  const handleMarkSingleNotificationRead = (notifId, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const activeUid = user?.uid || user?.id || '';
    const activeEmail = (user?.email || '').toLowerCase().trim();
    if (nyaySetuDataService?.markAsRead) {
      nyaySetuDataService.markAsRead(notifId, activeUid, activeEmail, selectedPersona);
    }
    setNotificationsList((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
    );
    showToast('✓ Notification marked as read');
  };

  const handleMarkAllNotificationsRead = () => {
    const activeUid = user?.uid || user?.id || (selectedPersona === 'admin' ? 'admin_1' : '');
    const activeEmail = (user?.email || (selectedPersona === 'admin' ? 'admin@nyaysetu.in' : '')).toLowerCase().trim();
    if (nyaySetuDataService?.markAllAsRead) {
      nyaySetuDataService.markAllAsRead(activeUid, activeEmail, selectedPersona);
    }
    setNotificationsList((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast('✓ All notifications marked as read');
  };

  const handleClearAllNotifications = () => {
    const activeUid = user?.uid || user?.id || (selectedPersona === 'admin' ? 'admin_1' : '');
    const activeEmail = (user?.email || (selectedPersona === 'admin' ? 'admin@nyaysetu.in' : '')).toLowerCase().trim();
    if (nyaySetuDataService?.clearUserNotifications) {
      nyaySetuDataService.clearUserNotifications(activeUid, activeEmail, selectedPersona);
    }
    setNotificationsList([]);
    showToast('🗑 Notifications cleared');
  };
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notificationPrefs, setNotificationPrefs] = useState({
    hearingAlerts: true,
    caseUpdates: true,
    consultationReminders: true,
    whatsappSync: true,
  });
  const [caseFilter, setCaseFilter] = useState('all');

  // Cases State (Matches Reference Screenshot 4: My Legal Cases दावे)
  const [casesList, setCasesList] = useState(INITIAL_CASES_LIST);
  const [casesSearchQuery, setCasesSearchQuery] = useState('');
  const [selectedCaseDetail, setSelectedCaseDetail] = useState(null);
  const [editingCaseStatus, setEditingCaseStatus] = useState(false);
  const [editCaseStatusValue, setEditCaseStatusValue] = useState('');
  const [editCaseHearingDate, setEditCaseHearingDate] = useState('');
  const [editCaseStage, setEditCaseStage] = useState('');
  const [casesStatusFilter, setCasesStatusFilter] = useState('All Matters');
  const [searchLawQuery, setSearchLawQuery] = useState('');

  // Form State for Add Case Modal (Exact Match to Screenshot 2)
  const [newCaseNumber, setNewCaseNumber] = useState('CS/1402/2023');
  const [newCnrNumber, setNewCnrNumber] = useState('MHCC010048292023');
  const [newMatterType, setNewMatterType] = useState('Commercial Summary Suit');
  const [newCaseStatus, setNewCaseStatus] = useState('Hearing Scheduled');
  const [newCourt, setNewCourt] = useState('High Court of Judicature at Bombay');
  const [newClientName, setNewClientName] = useState('');
  const [newClientMobile, setNewClientMobile] = useState('-91');
  const [newOpponentName, setNewOpponentName] = useState('');
  const [newOpponentAdvocate, setNewOpponentAdvocate] = useState('Adv. M. K. Kothari & Co.');
  const [newHearingDate, setNewHearingDate] = useState('10-12-2026');
  const [newStatutes, setNewStatutes] = useState('Commercial Courts Act, 2015 - Sec 12A, CPC 19');
  const [newCaseBrief, setNewCaseBrief] = useState('');
  const [newStrategyNotes, setNewStrategyNotes] = useState('');

  // Encrypted Legal Vault State (Strictly scoped to logged-in user/cases — never preloaded with other users' demo files)
  const [documentsList, setDocumentsList] = useState([]);
  const [docsSearchQuery, setDocsSearchQuery] = useState('');
  const [docsCategoryFilter, setDocsCategoryFilter] = useState('All Files');

  // Real-time user-scoped synchronization of documents from nyaySetuDataService & Firestore
  useEffect(() => {
    const activeUid = user?.uid || user?.id || '';
    const activeEmail = (user?.email || '').toLowerCase().trim();
    const activeName = user?.name || '';
    const activeRole = selectedPersona || 'advocate';

    if (!activeUid && !activeEmail && activeRole !== 'admin') {
      setDocumentsList([]);
      return;
    }

    const scopeOpts = {
      role: activeRole,
      userId: activeUid,
      userEmail: activeEmail,
      userName: activeName,
    };

    const syncDocs = () => {
      const list = nyaySetuDataService.getDocuments(scopeOpts);
      setDocumentsList(Array.isArray(list) ? list : []);
    };

    syncDocs();
    const unsubscribeDocs = nyaySetuDataService.subscribeToDocuments(scopeOpts, (scopedDocs) => {
      setDocumentsList(Array.isArray(scopedDocs) ? scopedDocs : []);
    });

    window.addEventListener(DATA_CHANGE_EVENT, syncDocs);
    window.addEventListener('storage', syncDocs);
    return () => {
      if (typeof unsubscribeDocs === 'function') unsubscribeDocs();
      window.removeEventListener(DATA_CHANGE_EVENT, syncDocs);
      window.removeEventListener('storage', syncDocs);
    };
  }, [user?.uid, user?.id, user?.email, user?.name, selectedPersona, casesList.length]);
  const [showUploadDocModal, setShowUploadDocModal] = useState(false);
  const [selectedDocForPreview, setSelectedDocForPreview] = useState(null);
  const [activeDocMenuId, setActiveDocMenuId] = useState(null);
  const [docToDelete, setDocToDelete] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Upload Form State
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocCategory, setNewDocCategory] = useState('Case Documents');
  const [isDocCategoryDropdownOpen, setIsDocCategoryDropdownOpen] = useState(false);
  const categoryDropdownRef = useRef(null);
  const docFileInputRef = useRef(null);
  const [newDocCaseNumber, setNewDocCaseNumber] = useState('');
  const [newDocType, setNewDocType] = useState('pdf');
  const [newDocFileName, setNewDocFileName] = useState('');
  const [newDocCourt, setNewDocCourt] = useState('High Court of Judicature at Bombay');
  const [newDocDescription, setNewDocDescription] = useState('');

  // Close active document 3-dot menu on outside click
  useEffect(() => {
    if (!activeDocMenuId) return;
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.vault-doc-actions')) {
        setActiveDocMenuId(null);
      }
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [activeDocMenuId]);

  // Draft Notice State (for docs-draft subview)
  const [draftNoticeType, setDraftNoticeType] = useState('Section 138 NI Act (Cheque Dishonour)');
  const [draftSenderName, setDraftSenderName] = useState('M/s Vardhaman Logistics Pvt Ltd');
  const [draftRecipientName, setDraftRecipientName] = useState('Apex Infra Projects Ltd');
  const [draftAmount, setDraftAmount] = useState('45,00,000');
  const [draftChequeNo, setDraftChequeNo] = useState('CHQ-890214');
  const [draftBankName, setDraftBankName] = useState('State Bank of India, Fort Branch');
  const [draftGeneratedNotice, setDraftGeneratedNotice] = useState('');

  // Profile Panel Interactive States
  const profilePhotoInputRef = useRef(null);
  const [profileAvatarUrl, setProfileAvatarUrl] = useState(() => {
    try {
      return localStorage.getItem('nyaysetu_profile_avatar') || null;
    } catch (_) {
      return null;
    }
  });
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    if (currentLocale === 'mr') return 'मराठी';
    if (currentLocale === 'hi') return 'हिंदी';
    return 'English';
  });

  // Profile Edit Form States
  const [editProfileName, setEditProfileName] = useState(user?.name || 'Adv. Rajeshwar Rao');
  const [editProfileMobile, setEditProfileMobile] = useState(user?.mobile || '7057064412');
  const [editProfileEmail, setEditProfileEmail] = useState(user?.email || 'rajeshwar.rao@nyaysetu.in');
  const [editProfileDistrict, setEditProfileDistrict] = useState(user?.district || 'Mumbai');

  // Keep state in sync with user changes
  useEffect(() => {
    if (user) {
      if (user.name) setEditProfileName(user.name);
      if (user.mobile) setEditProfileMobile(user.mobile);
      if (user.email) setEditProfileEmail(user.email);
      if (user.district) setEditProfileDistrict(user.district);
    }
  }, [user]);

  // Keep selectedLanguage label synced with currentLocale
  useEffect(() => {
    if (currentLocale === 'mr') setSelectedLanguage('मराठी');
    else if (currentLocale === 'hi') setSelectedLanguage('हिंदी');
    else setSelectedLanguage('English');
  }, [currentLocale]);

  // Advocate monogram initials generator
  const getAdvocateInitials = (name) => {
    if (!name) return 'AD';
    const clean = name.replace(/^(Adv\.|Advocate|Dr\.|Mr\.|Mrs\.|Ms\.)\s*/i, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'AD';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Initial Appointments & Consultations (Exact match to Reference Screenshot 2)
  const INITIAL_APPOINTMENTS = [];

  const INITIAL_CONSULTATION_HISTORY = [];

  // Payments & Transactions (Exact match to Reference Screenshot 2)
  const INITIAL_PAYMENTS_TRANSACTIONS = [
    {
      id: 'tx-1',
      status: 'SUCCESS',
      date: '22 Nov 2026, 10:09 AM',
      title: 'Consultation with Adv. Rajeshwar Rao',
      amount: '₹2500',
      amountNum: 2500,
      subtitle: '30-Min Audio Legal Advisory session',
      method: 'Method: UPI (Google Pay)',
      methodRaw: 'UPI (Google Pay)',
      receiptNo: 'NYAY-REC-2026-8921',
      category: 'Consultation',
      utr: 'UPI/20261122/89042139',
      advocate: 'Adv. Rajeshwar Rao',
      billedTo: 'M/s Vardhaman Logistics Pvt Ltd',
      gst: '₹381.35',
      baseAmount: '₹2118.65',
    },
    {
      id: 'tx-2',
      status: 'SUCCESS',
      date: '09 Nov 2026, 10:09 AM',
      title: 'Advocate Professional Plan Subscription',
      amount: '₹14999',
      amountNum: 14999,
      subtitle: 'Annual practice management, unlimited eCourts sync',
      method: 'Method: HDFC Corporate Net Banking',
      methodRaw: 'HDFC Corporate Net Banking',
      receiptNo: 'NYAY-REC-2026-7410',
      category: 'Subscription',
      utr: 'HDFC-NET-491209341',
      advocate: 'Adv. Rajeshwar Rao',
      billedTo: 'Rajeshwar Legal Chambers',
      gst: '₹2287.98',
      baseAmount: '₹12711.02',
    },
    {
      id: 'tx-3',
      status: 'SUCCESS',
      date: '27 Oct 2026, 10:09 AM',
      title: 'Legal Notice Generation Fee',
      amount: '₹999',
      amountNum: 999,
      subtitle: 'Commercial Recovery Notice formal draft',
      method: 'Method: Credit Card (Visa)',
      methodRaw: 'Credit Card (Visa)',
      receiptNo: 'NYAY-REC-2026-6188',
      category: 'Legal Notice',
      utr: 'CARD-VISA-902183490',
      advocate: 'Adv. Rajeshwar Rao',
      billedTo: 'Apex Infra Projects Ltd',
      gst: '₹152.39',
      baseAmount: '₹846.61',
    },
    {
      id: 'tx-4',
      status: 'SUCCESS',
      date: '15 Oct 2026, 04:30 PM',
      title: 'Encrypted Legal Vault 50GB Expansion',
      amount: '₹1499',
      amountNum: 1499,
      subtitle: 'Zero-Knowledge AES-256 cloud vault storage tier',
      method: 'Method: UPI (PhonePe)',
      methodRaw: 'UPI (PhonePe)',
      receiptNo: 'NYAY-REC-2026-5502',
      category: 'Vault Storage',
      utr: 'UPI/20261015/77892143',
      advocate: 'Adv. Rajeshwar Rao',
      billedTo: 'Rajeshwar Legal Chambers',
      gst: '₹228.66',
      baseAmount: '₹1270.34',
    },
  ];

  // NyaySetu Membership & Plans (Exact match to Reference Screenshots 3 & 4)
  const MEMBERSHIP_PLANS = [
    {
      id: 'plan-basic',
      name: 'Citizen Basic',
      badge: null,
      target: 'Citizens & General Public',
      priceMonthly: 'Free',
      priceAnnual: 'Free',
      periodMonthly: '',
      periodAnnual: '',
      features: [
        'Full access to Constitution & Indian Acts',
        'Directory of verified Advocates',
        'Basic AI legal information queries',
        'Emergency 24x7 legal helpline directory',
        '1 encrypted document in vault',
      ],
      buttonText: 'Current Plan',
      buttonType: 'current',
      isCurrent: true,
    },
    {
      id: 'plan-advocate',
      name: 'Advocate Professional',
      badge: 'MOST POPULAR',
      target: 'Individual Advocates & Litigators',
      priceMonthly: '₹1499',
      priceAnnual: '₹14999',
      periodMonthly: '/month',
      periodAnnual: '/year',
      features: [
        'Unlimited Case & CNR Management',
        'Automatic eCourts Hearing Tracking',
        'Encrypted Document Vault (50 GB)',
        'Legal Notice Generator with Word/PDF export',
        'Advocate Directory Verified Gold Badge',
        'Secure Client Audio & Advisory Rooms',
      ],
      buttonText: 'Subscribe to Advocate',
      buttonType: 'gold',
      isCurrent: false,
    },
    {
      id: 'plan-enterprise',
      name: 'Law Firm & Enterprise',
      badge: null,
      target: 'Multi-Partner Firms & Corporate Counsel',
      priceMonthly: '₹4999',
      priceAnnual: '₹49999',
      periodMonthly: '/month',
      periodAnnual: '/year',
      features: [
        'Up to 15 Associate Accounts & Role Controls',
        'Practice Revenue & Billing Invoicing',
        'Centralized Court Cause List Monitor',
        'Custom Letterhead & Watermarking',
        'Dedicated Priority Relationship Manager',
        'Full Audit Logs & Compliance Export',
      ],
      buttonText: 'Subscribe to Law Firm & Enterprise',
      buttonType: 'navy',
      isCurrent: false,
    },
  ];

  // Payments State
  const [paymentsList, setPaymentsList] = useState(INITIAL_PAYMENTS_TRANSACTIONS);
  const [billingCycle, setBillingCycle] = useState('annual'); // 'annual' | 'monthly'
  const [selectedReceiptForModal, setSelectedReceiptForModal] = useState(null);
  const [paymentSearchQuery, setPaymentSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [subscribedPlanModal, setSubscribedPlanModal] = useState(null);

  // Statutory Legal Notice Generator State (Matches Reference Screenshot 2 & User Requirements)
  const [noticeClassification, setNoticeClassification] = useState('Recovery of Money / Payment Demand');
  const [statutoryCurePeriod, setStatutoryCurePeriod] = useState('15 Days');
  const [selectedNoticeClientId, setSelectedNoticeClientId] = useState('');
  const [selectedNoticeCaseId, setSelectedNoticeCaseId] = useState('');
  const [claimantName, setClaimantName] = useState('');
  const [claimantPhone, setClaimantPhone] = useState('');
  const [claimantAddress, setClaimantAddress] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [opponentName, setOpponentName] = useState('');
  const [opponentAddress, setOpponentAddress] = useState('');
  const [claimAmount, setClaimAmount] = useState('');
  const [factualNarrative, setFactualNarrative] = useState('');
  const [advocateSignatoryName, setAdvocateSignatoryName] = useState(() => user?.name || '');
  const [advocateBarEnrolment, setAdvocateBarEnrolment] = useState(() => user?.barRegistrationNumber || user?.barEnrolment || '');
  const [showNoticePreviewModal, setShowNoticePreviewModal] = useState(false);
  const [copiedNoticeSuccess, setCopiedNoticeSuccess] = useState(false);
  const [latestGeneratedNotice, setLatestGeneratedNotice] = useState(null);
  const [isEditingNoticeDraft, setIsEditingNoticeDraft] = useState(false);
  const [editableDraftContent, setEditableDraftContent] = useState('');
  const [isSendingNoticeToClient, setIsSendingNoticeToClient] = useState(false);
  const [shareNoticeConfirmTarget, setShareNoticeConfirmTarget] = useState(null);
  const [linkedClientsRefreshTick, setLinkedClientsRefreshTick] = useState(0);
  const [noticeActiveTab, setNoticeActiveTab] = useState('generator'); // 'generator' | 'history'
  const [noticesHistory, setNoticesHistory] = useState(() => {
    return nyaySetuDataService.getNotices('advocate', user?.id || user?.uid, user?.email);
  });

  // Dynamic list of clients linked to or selectable by the logged-in Advocate
  const advocateLinkedClients = useMemo(() => {
    return nyaySetuDataService.getAdvocateLinkedClients(user?.email, user?.id || user?.uid);
  }, [user?.email, user?.id, user?.uid, casesList, linkedClientsRefreshTick]);

  // Synchronize Advocate profile credentials
  useEffect(() => {
    if (user?.role === 'ADVOCATE' || selectedPersona === 'advocate') {
      if (user?.name) {
        setAdvocateSignatoryName(user.name);
      }
      if (user?.barRegistrationNumber || user?.barEnrolment || user?.enrollmentNumber) {
        setAdvocateBarEnrolment(user.barRegistrationNumber || user.barEnrolment || user.enrollmentNumber);
      }
    }
  }, [user, selectedPersona]);

  // Sync notices history & linked clients from Firebase in real time
  useEffect(() => {
    const uidTerm = user?.uid || user?.id || '';
    const emailTerm = user?.email || '';
    setNoticesHistory([]);

    const loadNotices = () => {
      const list = nyaySetuDataService.getNotices('advocate', uidTerm, emailTerm);
      setNoticesHistory(Array.isArray(list) ? list : []);
    };
    loadNotices();

    if (nyaySetuDataService.fetchClientsFromFirebase) {
      nyaySetuDataService.fetchClientsFromFirebase().then(() => {
        setLinkedClientsRefreshTick((t) => t + 1);
      });
    }

    const handleSync = (e) => {
      if (e.detail?.type === 'notices') {
        loadNotices();
      }
      if (e.detail?.type === 'clients' || e.detail?.type === 'cases' || e.detail?.type === 'consultations') {
        setLinkedClientsRefreshTick((t) => t + 1);
      }
    };
    window.addEventListener(DATA_CHANGE_EVENT, handleSync);
    const unsubNotices = nyaySetuDataService.subscribeToNotices
      ? nyaySetuDataService.subscribeToNotices(
          { role: 'advocate', userId: uidTerm, userEmail: emailTerm },
          (remoteList) => {
            setNoticesHistory(Array.isArray(remoteList) ? remoteList : []);
          }
        )
      : () => {};
    return () => {
      window.removeEventListener(DATA_CHANGE_EVENT, handleSync);
      if (unsubNotices) unsubNotices();
    };
  }, [user?.id, user?.uid, user?.email]);

  // Client Selection Handler: Auto-populates Client details from record
  const handleSelectNoticeClient = (clientId) => {
    setSelectedNoticeClientId(clientId);
    if (!clientId) {
      setSelectedNoticeCaseId('');
      return;
    }
    const client = advocateLinkedClients.find((c) => c.id === clientId || c.uid === clientId);
    if (client) {
      setClaimantName(client.name || '');
      setClaimantPhone(sanitizeMobileInput(client.mobile || ''));
      setClaimantAddress(client.address || client.district || '');
      setClaimantEmail(client.email || '');

      // Select first linked case if client has linked cases
      if (client.cases && client.cases.length > 0) {
        setSelectedNoticeCaseId(client.cases[0].caseNumber || client.cases[0].id);
      } else {
        setSelectedNoticeCaseId('');
      }
    }
  };

  // Cases belonging to the selected client
  const clientAvailableCases = useMemo(() => {
    if (!selectedNoticeClientId) return [];
    const client = advocateLinkedClients.find((c) => c.id === selectedNoticeClientId || c.uid === selectedNoticeClientId);
    if (client && client.cases && client.cases.length > 0) {
      return client.cases;
    }
    const term = (client?.email || client?.name || '').toLowerCase();
    if (!term) return [];
    return casesList.filter((c) =>
      (c.clientEmail && c.clientEmail.toLowerCase() === term) ||
      (c.client && c.client.toLowerCase().includes(term)) ||
      (c.clientName && c.clientName.toLowerCase().includes(term))
    ).map((c) => ({
      id: c.id || c.internalCaseId,
      caseNumber: c.caseNumber || 'General',
      title: c.title || c.caseTitle || c.caseNumber,
    }));
  }, [selectedNoticeClientId, advocateLinkedClients, casesList]);

  // Generates statutory legal notice with initial status "Not Shared" (Private to Advocate; zero Client notification!)
  const handleGenerateNotice = async () => {
    const selectedClientObj = advocateLinkedClients.find(
      (c) => c.id === selectedNoticeClientId || c.uid === selectedNoticeClientId
    );
    if (!selectedClientObj && !selectedNoticeClientId) {
      showToast('⚠️ Please select a Client from "Select Client" before generating the Legal Notice.');
      return;
    }
    if (!claimantName.trim()) {
      showToast('⚠️ Please enter Petitioner / Complainant Name.');
      return;
    }
    if (!claimantAddress.trim()) {
      showToast('⚠️ Please enter Claimant District / Address.');
      return;
    }
    if (!opponentName.trim()) {
      showToast('⚠️ Please enter Respondent / Opponent Name.');
      return;
    }
    if (!opponentAddress.trim()) {
      showToast('⚠️ Please enter Opponent Party Address.');
      return;
    }
    if (!advocateSignatoryName.trim()) {
      showToast('⚠️ Please enter Advocate Name.');
      return;
    }
    if (!factualNarrative.trim()) {
      showToast('⚠️ Please enter Description of breach / factual narrative.');
      return;
    }

    const resolvedAdvUid = String(user?.uid || user?.id || '').trim();
    if (!resolvedAdvUid) {
      showToast('⚠️ Unable to verify your Advocate UID. Please sign in again.');
      return;
    }
    const resolvedClientUid = String(selectedNoticeClientId || selectedClientObj?.uid || selectedClientObj?.id || '').trim();
    if (!resolvedClientUid) {
      showToast('⚠️ Selected Client UID could not be verified.');
      return;
    }
    const resolvedClientEmail = String(claimantEmail || selectedClientObj?.email || '').toLowerCase().trim();

    const oppName = opponentName.trim();
    const oppAddr = opponentAddress.trim();
    const narrative = factualNarrative.trim();
    const cleanAmt = claimAmount ? claimAmount.replace(/[^0-9]/g, '') : '500000';
    const finalAmount = cleanAmt ? `₹${parseInt(cleanAmt, 10).toLocaleString('en-IN')}` : '₹5,00,000';
    const noticeId = `notice-${Date.now()}`;
    const refNo = `NYAY/LN/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    // Standardized Formal Legal Draft Content
    const generatedDraftText = `LEGAL DEMAND NOTICE UNDER ${noticeClassification.toUpperCase()}
REF NO: ${refNo}
DATE: ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
SENT VIA: REGISTERED SPEED POST WITH ACKNOWLEDGEMENT DUE (RPAD) & HAND DELIVERY

TO:
${oppName}
${oppAddr}

UNDER INSTRUCTIONS FROM MY CLIENT:
${claimantName}
${claimantAddress}
Contact: ${claimantPhone}

SUBJECT: STATUTORY LEGAL NOTICE REGARDING ${noticeClassification.toUpperCase()} FOR IMMEDIATE DEMAND OF ${formatIndianCurrencyHelper(claimAmount || '500000').toUpperCase()} WITHIN A MANDATORY CURE PERIOD OF ${statutoryCurePeriod.toUpperCase()}.

Sir / Madam,

Under peremptory instructions and lawful authority from my client, ${claimantName}, residing/having place of business at ${claimantAddress}, I hereby issue and serve upon you this Statutory Legal Demand Notice:

1. Commercial Engagement & Transactions: That my client is a bona fide lawful party who has rendered services, supplied goods, or entered into a binding contractual relationship with your entity, ${oppName}.
2. Tax Invoices & Verified Obligations: That pursuant to agreed terms, relevant deliverables/orders were performed and timely tax invoices and statement of accounts raised.
3. Specific Factual Ground of Breach:
"${narrative}"
4. Default in Liquidating Liability: That despite repeated formal reminders, verbal requisitions, and account reconciliation, you have willfully defaulted in clearing the admitted and legally enforceable sum of ${finalAmount}.
5. STATUTORY REQUISITION: You are hereby called upon and demanded to pay the principal sum of ${finalAmount} together with statutory commercial interest at 18% p.a. within a mandatory cure period of ${statutoryCurePeriod} from the date of receipt of this notice.
6. Peremptory Warning: Take notice that failure or neglect to comply within ${statutoryCurePeriod} will compel my client to institute appropriate civil suits for recovery (Order XXXVII CPC), criminal proceedings (Section 138 NI Act / BNS), or NCLT insolvency petitions entirely at your cost, risk, and consequences.

Yours faithfully,
${advocateSignatoryName}
Advocate for Claimant
Bar Council Enrolment No: ${advocateBarEnrolment}
High Court of Judicature at Bombay`;

    // Generate authentic PDF Blob & store PDF URL
    let generatedPdfUrl = '';
    let generatedStoragePath = '';
    let formattedSize = '240 KB';
    try {
      const pdfDoc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      pdfDoc.setFont('times', 'bold');
      pdfDoc.setFontSize(14);
      pdfDoc.text(`${advocateSignatoryName.toUpperCase()} & ASSOCIATES`, 105, 18, { align: 'center' });
      pdfDoc.setFont('times', 'normal');
      pdfDoc.setFontSize(10);
      pdfDoc.text(`Bar Council Enrolment: ${advocateBarEnrolment || 'Verified'}`, 105, 24, { align: 'center' });
      pdfDoc.line(15, 28, 195, 28);
      pdfDoc.setFontSize(11);
      const wrappedLines = pdfDoc.splitTextToSize(generatedDraftText, 178);
      let cursorY = 36;
      wrappedLines.forEach((line) => {
        if (cursorY > 278) {
          pdfDoc.addPage();
          cursorY = 20;
        }
        pdfDoc.text(line, 16, cursorY);
        cursorY += 5.5;
      });
      const pdfBlob = pdfDoc.output('blob');
      formattedSize = pdfBlob.size < 1024 * 1024
        ? `${Math.max(1, Math.round(pdfBlob.size / 1024))} KB`
        : `${(pdfBlob.size / (1024 * 1024)).toFixed(1)} MB`;
      const cleanRef = refNo.replace(/[^a-zA-Z0-9_-]/g, '_');
      const uploadMeta = await nyaySetuDataService.uploadNoticePdfToStorage(pdfBlob, {
        advocateUid: resolvedAdvUid,
        clientUid: resolvedClientUid,
        noticeId,
        fileName: `Statutory_Legal_Notice_${cleanRef}.pdf`,
        sharingStatus: 'Not Shared',
      });
      generatedPdfUrl = uploadMeta.pdfUrl || '';
      generatedStoragePath = uploadMeta.storagePath || '';
    } catch (pdfErr) {
      console.warn('Notice PDF generation fallback:', pdfErr.message);
    }

    const newNotice = {
      id: noticeId,
      noticeId: noticeId,
      refNo: refNo,
      title: `Statutory Legal Demand Notice: ${claimantName} vs ${oppName}`,
      category: noticeClassification,
      noticeClassification: noticeClassification,
      size: formattedSize,
      type: 'pdf',
      pdfUrl: generatedPdfUrl,
      fileUrl: generatedPdfUrl,
      fileURL: generatedPdfUrl,
      storagePath: generatedStoragePath,
      caseId: selectedNoticeCaseId || '',
      caseNumber: selectedNoticeCaseId || `LN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      clientUid: resolvedClientUid,
      clientId: resolvedClientUid,
      clientName: claimantName.trim(),
      clientEmail: resolvedClientEmail,
      clientPhone: claimantPhone,
      clientAddress: claimantAddress,
      advocateUid: resolvedAdvUid,
      advocateId: resolvedAdvUid,
      advocateName: advocateSignatoryName,
      advocateEmail: String(user?.email || '').toLowerCase().trim(),
      advocateBarEnrolment: advocateBarEnrolment,
      opponentName: oppName,
      opponentAddress: oppAddr,
      claimAmount: finalAmount,
      statutoryCurePeriod: statutoryCurePeriod,
      factualNarrative: narrative,
      draftContent: generatedDraftText,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      createdAt: nowIso,
      court: 'High Court of Judicature at Bombay',
      sharedBy: 'advocate',
      isSharedWithClient: false,
      isLegalNotice: true,
      encrypted: true,
      sharingStatus: 'Not Shared',
      noticeStatus: 'draft', // Explicitly private ("Not Shared") until Advocate confirms "Share with Client"
    };

    // Save privately in Firebase (Not Shared - visible only to Advocate)
    const saved = await nyaySetuDataService.saveNotice(newNotice);
    setLatestGeneratedNotice(saved);
    setEditableDraftContent(saved.draftContent || generatedDraftText);
    setIsEditingNoticeDraft(false);
    setNoticesHistory((prev) => [saved, ...prev.filter((n) => n.id !== saved.id)]);
    setShowNoticePreviewModal(true);
    showToast(`📜 Notice (${refNo}) saved with status "Not Shared". Click "Share with Client" to share it with ${claimantName}.`);
  };

  // Opens confirmation popup before sharing Legal Notice with Client
  const handleSendNoticeToClient = (noticeObj = null) => {
    const rawTarget = noticeObj || latestGeneratedNotice;
    if (!rawTarget) return;

    const targetId = String(rawTarget.id || '').startsWith('doc-') ? rawTarget.id.replace(/^doc-/, '') : rawTarget.id;
    const matchedHistory = noticesHistory.find((n) => n.id === targetId || n.noticeId === targetId) || rawTarget;
    const target = {
      ...matchedHistory,
      ...rawTarget,
      id: matchedHistory.id || targetId,
      noticeId: matchedHistory.noticeId || targetId,
    };

    const targetClientUid = String(target.clientUid || target.clientId || '').trim();
    if (!targetClientUid) {
      showToast('⚠️ Selected Client UID is missing. Assign a valid linked Client before sharing.');
      return;
    }

    setShareNoticeConfirmTarget(target);
  };

  // Confirms sharing after Advocate clicks "Confirm Share"
  const handleConfirmShareNoticeWithClient = async () => {
    const target = shareNoticeConfirmTarget;
    if (!target || isSendingNoticeToClient) return;

    setIsSendingNoticeToClient(true);
    try {
      const updated = await nyaySetuDataService.shareNoticeWithClient(target.id, user?.uid || user?.id);
      if (updated) {
        if (latestGeneratedNotice && (latestGeneratedNotice.id === updated.id || latestGeneratedNotice.noticeId === updated.id)) {
          setLatestGeneratedNotice(updated);
        }
        setNoticesHistory((prev) => [updated, ...prev.filter((n) => n.id !== updated.id && n.noticeId !== updated.id)]);
        const advUid = user?.uid || user?.id || '';
        const scopedDocs = nyaySetuDataService.getDocuments({
          role: 'advocate',
          userId: advUid,
          userEmail: user?.email || '',
          userName: user?.name || '',
        });
        setDocumentsList(Array.isArray(scopedDocs) ? scopedDocs : []);
        if (selectedDocForPreview && (selectedDocForPreview.id === `doc-${updated.id}` || selectedDocForPreview.id === updated.id)) {
          setSelectedDocForPreview((prev) => (prev ? { ...prev, sharingStatus: 'Shared', isSharedWithClient: true, noticeStatus: 'sent_to_client', status: 'Shared' } : null));
        }
        setShareNoticeConfirmTarget(null);
        showToast(`✅ Legal Notice shared with Client ${updated.clientName}! Status is now "Shared".`);
      }
    } catch (err) {
      showToast(`❌ Error sharing notice with client: ${err?.message || err}`);
    } finally {
      setIsSendingNoticeToClient(false);
    }
  };

  // Confirms external dispatch delivery status ONLY when delivered through a supported method
  const handleMarkNoticeDelivered = async (noticeObj) => {
    if (!noticeObj) return;
    const targetId = String(noticeObj.id || '').startsWith('doc-') ? noticeObj.id.replace(/^doc-/, '') : noticeObj.id;
    const method = window.prompt('Enter confirmed delivery method (e.g. Registered Speed Post (RPAD), Verified Email Dispatch, Hand Delivery):', 'Registered Speed Post (RPAD)');
    if (!method || !method.trim()) return;
    try {
      const updated = await nyaySetuDataService.markNoticeDelivered(targetId, method.trim(), user?.uid || user?.id);
      if (updated) {
        if (latestGeneratedNotice && latestGeneratedNotice.id === updated.id) {
          setLatestGeneratedNotice(updated);
        }
        setNoticesHistory((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
        showToast(`📮 Delivery confirmed via ${method.trim()}. Status updated to "Delivered".`);
      }
    } catch (err) {
      showToast(`❌ ${err?.message || err}`);
    }
  };

  // Save edits to notice draft
  const handleSaveNoticeDraftEdits = async () => {
    if (!latestGeneratedNotice) return;
    try {
      const updatedNotice = {
        ...latestGeneratedNotice,
        draftContent: editableDraftContent,
        noticeStatus: latestGeneratedNotice.noticeStatus === 'sent_to_client' ? 'sent_to_client' : 'reviewed',
        updatedAt: new Date().toISOString(),
      };
      const saved = await nyaySetuDataService.saveNotice(updatedNotice);
      setLatestGeneratedNotice(saved);
      setIsEditingNoticeDraft(false);
      setNoticesHistory((prev) => prev.map((n) => (n.id === saved.id ? saved : n)));
      showToast('💾 Notice draft edits saved successfully.');
    } catch (err) {
      showToast(`❌ Error saving draft edits: ${err?.message || err}`);
    }
  };

  // Delete draft notice
  const handleDeleteNoticeDraft = async (noticeId) => {
    if (!window.confirm('Are you sure you want to delete this draft notice?')) return;
    try {
      await nyaySetuDataService.deleteNotice(noticeId, user?.id || user?.uid);
      setNoticesHistory((prev) => prev.filter((n) => n.id !== noticeId));
      if (latestGeneratedNotice?.id === noticeId) {
        setShowNoticePreviewModal(false);
        setLatestGeneratedNotice(null);
      }
      showToast('🗑️ Notice draft deleted.');
    } catch (err) {
      showToast(`❌ Error deleting notice: ${err?.message || err}`);
    }
  };

  // Download PDF / Print Notice
  const [isGeneratingNoticePdf, setIsGeneratingNoticePdf] = useState(false);

  const handleDownloadNoticePdf = async () => {
    if (isGeneratingNoticePdf) return;

    // If currently in edit mode, switch back to preview mode so the printable legal notice sheet is rendered
    if (isEditingNoticeDraft) {
      setIsEditingNoticeDraft(false);
      await new Promise((resolve) => setTimeout(resolve, 180));
    }

    const element = document.getElementById('printable-legal-notice-paper');
    if (!element) {
      showToast('⚠️ Notice sheet not found, opening system print dialog...');
      window.print();
      return;
    }

    try {
      setIsGeneratingNoticePdf(true);
      showToast('⏳ Generating official Statutory Legal Notice PDF...');

      const canvas = await html2canvas(element, {
        scale: 2, // High resolution for crisp, professional text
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

      const pdfWidth = 210; // A4 standard width in mm
      const pageHeight = 297; // A4 standard height in mm
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Add page 1
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      // Add subsequent pages if the notice runs over multiple pages
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      const cleanRef = (latestGeneratedNotice?.refNo || 'NYAY_LN_2026').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `Statutory_Legal_Notice_${cleanRef}.pdf`;
      pdf.save(fileName);

      showToast(`✅ Legal Notice PDF downloaded: ${fileName}`);
    } catch (err) {
      console.error('PDF generation error:', err);
      showToast('⚠️ Direct PDF export issue, opening system print dialog...');
      window.print();
    } finally {
      setIsGeneratingNoticePdf(false);
    }
  };

  // Helper: Format Indian currency with commas and text
  const formatIndianCurrencyHelper = (val) => {
    if (!val) return '';
    const clean = String(val).replace(/[^0-9]/g, '');
    if (!clean) return '';
    const num = parseInt(clean, 10);
    if (isNaN(num)) return '';
    return `₹${num.toLocaleString('en-IN')} Rupees only`;
  };

  const filteredPayments = useMemo(() => {
    let list = paymentsList;
    if (paymentFilter !== 'All') {
      list = list.filter((tx) => tx.category === paymentFilter);
    }
    if (paymentSearchQuery.trim()) {
      const q = paymentSearchQuery.toLowerCase();
      list = list.filter((tx) =>
        tx.title.toLowerCase().includes(q) ||
        tx.subtitle.toLowerCase().includes(q) ||
        tx.method.toLowerCase().includes(q) ||
        tx.amount.toLowerCase().includes(q) ||
        tx.receiptNo.toLowerCase().includes(q)
      );
    }
    return list;
  }, [paymentsList, paymentFilter, paymentSearchQuery]);

  // Calendar & Appointments State - Isolated per logged-in Advocate
  const [appointmentsList, setAppointmentsList] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [isLoadingConsultations, setIsLoadingConsultations] = useState(true);
  const [consultationsError, setConsultationsError] = useState('');
  const [consultationAdvocatesList, setConsultationAdvocatesList] = useState(() => {
    const initial = nyaySetuDataService.getAdvocates?.() || [];
    return initial;
  });
  const [selectedConsultationForNewCase, setSelectedConsultationForNewCase] = useState(null);
  const [calendarSubTab, setCalendarSubTab] = useState('appointments'); // 'appointments' | 'hearings'
  const [appointmentFilter, setAppointmentFilter] = useState('All');
  const [appointmentSearchQuery, setAppointmentSearchQuery] = useState('');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState('All');
  const [selectedAppointmentForDetails, setSelectedAppointmentForDetails] = useState(null);
  const [activeAppointmentRoom, setActiveAppointmentRoom] = useState(null);
  const [showBookAppointmentModal, setShowBookAppointmentModal] = useState(false);

  const normalizeConsultationStatusLabel = (rawStatus) => {
    const s = String(rawStatus || 'Pending').trim();
    const lower = s.toLowerCase();
    if (lower === 'scheduled' || lower === 'confirmed' || lower === 'approved') return 'Approved';
    if (lower === 'requested' || lower === 'pending') return 'Pending';
    if (lower === 'rejected' || lower === 'declined') return 'Rejected';
    if (lower === 'cancelled' || lower === 'canceled') return 'Cancelled';
    if (lower === 'completed') return 'Completed';
    if (lower === 'converted to case' || lower === 'case created') return 'Converted to Case';
    return s;
  };

  const formatConsultationModeLabel = (modeValue) => {
    const raw = String(modeValue || 'Audio Consultation').trim();
    const lower = raw.toLowerCase();
    if (lower.includes('person') || lower.includes('offline') || lower.includes('chamber') || lower.includes('office')) {
      return `Offline • ${raw}`;
    }
    return `Online • ${raw}`;
  };

  const buildConsultationCardModel = (item, advocateNameFallback = '') => {
    const rawStatus = item.status || 'Pending';
    const displayStatus = normalizeConsultationStatusLabel(rawStatus);
    const modeLabel = item.mode || 'Audio Consultation';
    const isOffline = /person|offline|chamber|office/i.test(modeLabel);
    const preferredTime = item.timeRaw || (item.dateTime && item.dateTime.includes('•') ? item.dateTime.split('•')[1]?.trim() : '');
    const formattedDateTime = item.dateTime || [item.dateRaw, preferredTime].filter(Boolean).join(' • ') || 'Date TBD';

    return {
      id: item.id,
      type: modeLabel,
      modeCategory: isOffline ? 'Offline' : 'Online',
      modeDisplay: formatConsultationModeLabel(modeLabel),
      status: displayStatus,
      rawStatus,
      advocateId: item.advocateId || '',
      advocateUid: item.advocateUid || '',
      advocateName: item.advocateName || advocateNameFallback || 'Assigned Counsel',
      advocateEmail: item.advocateEmail || '',
      clientName: item.clientName || 'Litigant Client',
      clientEmail: item.clientEmail || '',
      clientMobile: item.clientMobile || '',
      citizenUid: item.citizenUid || item.clientId || '',
      requesterRole: item.requesterRole || 'Client',
      dateTime: formattedDateTime,
      dateRaw: item.dateRaw || '',
      timeRaw: preferredTime || '',
      description: item.purpose || item.description || 'Legal consultation session',
      fee: item.fee ? (String(item.fee).startsWith('Fee:') ? item.fee : `Fee: ${item.fee}`) : 'Fee: ₹2,500',
      amount: item.fee || '₹2,500',
      caseNo: item.caseNumber || item.caseNo || 'Pre-Litigation',
      roomId: item.meetingLink ? item.meetingLink.split('/').pop() : `NYAY-ROOM-${String(item.id || '').slice(-4).toUpperCase() || '4092'}`,
      enrolment: item.enrolment || user?.barRegistrationNumber || user?.barEnrolment || '',
      court: item.court || (Array.isArray(user?.practiceCourts) ? user.practiceCourts[0] : (user?.courts || '')),
      documentAttachment: item.documentAttachment || null,
      meetingLink: item.meetingLink || '',
      duration: item.duration || '45 mins',
      notes: item.advocateNotes || item.rejectionReason || item.notes || 'Consultation record processed.',
      createdAt: item.createdAt || '',
      updatedAt: item.updatedAt || '',
    };
  };

  const refreshConsultationsFromService = () => {
    try {
      const advocateEmail = user?.email || '';
      const advocateId = user?.id || user?.uid || '';
      const advocateUid = user?.uid || user?.id || '';
      const advocateName = user?.name || '';

      const all = nyaySetuDataService.getConsultations('advocate', advocateEmail, advocateId, advocateName, advocateUid) || [];

      const pending = all.filter((c) => {
        const st = String(c.status || '').toLowerCase();
        return st === 'pending' || st === 'requested';
      });

      const seen = new Set();
      const uniquePending = [];
      for (const p of pending) {
        const key = p.id || `${p.clientEmail}_${p.dateTime}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniquePending.push(p);
        }
      }
      setIncomingRequests(uniquePending);

      // Show all Advocate consultations (Pending, Approved/Scheduled, Rejected, Completed, Cancelled, Converted to Case)
      const mappedAll = all.map((item) => buildConsultationCardModel(item, advocateName));
      setAppointmentsList(mappedAll);

      // Consultation History: all previously processed consultation requests (Approved/Scheduled, Rejected, Completed, Cancelled, Converted to Case)
      const historyStatuses = new Set([
        'approved',
        'scheduled',
        'confirmed',
        'rejected',
        'declined',
        'completed',
        'cancelled',
        'canceled',
        'converted to case',
        'case created',
      ]);
      const processedHistory = all
        .filter((c) => historyStatuses.has(String(c.status || '').trim().toLowerCase()))
        .map((item) => buildConsultationCardModel(item, advocateName));

      setConsultationHistoryList(processedHistory);
      setConsultationsError('');
    } catch (err) {
      console.error('Error processing consultation records:', err);
      setConsultationsError(err?.message || 'Unable to load consultation records from Firebase.');
    }
  };

  // Sync consultations & incoming requests with strict logged-in Advocate isolation
  useEffect(() => {
    let isMounted = true;
    const advocateEmail = user?.email || '';
    const advocateId = user?.id || user?.uid || '';
    const advocateUid = user?.uid || user?.id || '';

    // Clear previous user's consultation state before syncing
    setIncomingRequests([]);
    setAppointmentsList([]);
    setConsultationHistoryList([]);
    setConsultationsError('');
    setIsLoadingConsultations(true);

    const loadAdvocates = async () => {
      try {
        const remoteAdvs = await nyaySetuDataService.fetchAdvocatesFromFirebase?.();
        const mergedAdvs = (remoteAdvs && remoteAdvs.length > 0)
          ? remoteAdvs
          : (nyaySetuDataService.getAdvocates?.() || []);
        if (!isMounted) return;
        setConsultationAdvocatesList(mergedAdvs);
        if (mergedAdvs.length > 0) {
          setBookAdvocate((prev) => {
            const exists = mergedAdvs.some(
              (a) => a.uid === prev || a.id === prev || a.name === prev
            );
            if (prev && exists) return prev;
            const selfMatch = mergedAdvs.find(
              (a) => (advocateUid && (a.uid === advocateUid || a.id === advocateUid)) ||
                (advocateEmail && a.email?.toLowerCase() === advocateEmail.toLowerCase())
            );
            const chosen = selfMatch || mergedAdvs[0];
            return chosen.uid || chosen.id || chosen.name;
          });
        }
      } catch (e) {
        console.warn('Could not load advocates directory:', e);
      }
    };
    loadAdvocates();

    const syncConsultations = () => {
      if (!isMounted) return;
      refreshConsultationsFromService();
    };

    syncConsultations();
    const safetyTimer = setTimeout(() => {
      if (isMounted) setIsLoadingConsultations(false);
    }, 3500);

    window.addEventListener(DATA_CHANGE_EVENT, syncConsultations);
    const unsub = nyaySetuDataService.subscribeToConsultations(
      () => {
        if (!isMounted) return;
        clearTimeout(safetyTimer);
        syncConsultations();
        setIsLoadingConsultations(false);
      },
      {
        role: 'advocate',
        advocateUid,
        advocateId,
        advocateEmail,
        onError: (err) => {
          if (!isMounted) return;
          clearTimeout(safetyTimer);
          setConsultationsError(err?.message || 'Failed to sync consultations from Firebase Firestore.');
          setIsLoadingConsultations(false);
        },
      }
    );

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
      window.removeEventListener(DATA_CHANGE_EVENT, syncConsultations);
      if (unsub) unsub();
    };
  }, [user?.uid, user?.id, user?.email, selectedPersona]);

  const handleAcceptIncomingConsultation = async (reqId) => {
    try {
      const advocateName = user?.name || 'Assigned Counsel';
      await nyaySetuDataService.acceptConsultation(reqId, advocateName);
      refreshConsultationsFromService();
      showToast('✅ Consultation Approved! Added to Consultation History and active schedule.');
    } catch (e) {
      showToast(`❌ Error approving consultation: ${e.message}`);
    }
  };

  const handleRejectIncomingConsultation = async (reqId) => {
    try {
      const advocateName = user?.name || 'Assigned Counsel';
      await nyaySetuDataService.rejectConsultation(reqId, advocateName, 'Advocate unavailable for requested time slot');
      refreshConsultationsFromService();
      showToast('⚠️ Consultation request rejected and archived in Consultation History.');
    } catch (e) {
      showToast(`❌ Error rejecting consultation: ${e.message}`);
    }
  };

  // Filtered Appointments based on Date, Type, and Search Query
  const filteredAppointments = useMemo(() => {
    let list = appointmentsList;
    if (selectedCalendarDate !== 'All') {
      list = list.filter((item) => item.dateRaw === selectedCalendarDate);
    }
    if (appointmentFilter && appointmentFilter !== 'All') {
      list = list.filter((item) => {
        if (appointmentFilter === 'Online') return item.modeCategory === 'Online';
        if (appointmentFilter === 'Offline') return item.modeCategory === 'Offline';
        return item.type === appointmentFilter;
      });
    }
    if (appointmentSearchQuery.trim()) {
      const q = appointmentSearchQuery.toLowerCase();
      list = list.filter((item) =>
        (item.clientName || '').toLowerCase().includes(q) ||
        (item.advocateName || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.status || '').toLowerCase().includes(q) ||
        (item.caseNo && item.caseNo.toLowerCase().includes(q))
      );
    }
    return list;
  }, [appointmentsList, selectedCalendarDate, appointmentFilter, appointmentSearchQuery]);

  // New Appointment Form State
  const [newAptAdvocateName, setNewAptAdvocateName] = useState('Adv. Rajeshwar Rao');
  const [newAptClientName, setNewAptClientName] = useState('');
  const [newAptType, setNewAptType] = useState('Audio Consultation');
  const [newAptDate, setNewAptDate] = useState('2026-11-28');
  const [newAptTime, setNewAptTime] = useState('04:30 PM');
  const [newAptFee, setNewAptFee] = useState('2500');
  const [newAptCaseNo, setNewAptCaseNo] = useState('CS/1402/2023');
  const [newAptDescription, setNewAptDescription] = useState('');

  // Live Consultation Room Call State
  const [isRoomMicMuted, setIsRoomMicMuted] = useState(false);
  const [isRoomCameraOff, setIsRoomCameraOff] = useState(false);
  const [isRoomSpeakerMuted, setIsRoomSpeakerMuted] = useState(false);
  const [callDurationSeconds, setCallDurationSeconds] = useState(1122); // starts at 18:42
  const [consultationNotes, setConsultationNotes] = useState('Matter discussed: Jurisdictional objections raised under Section 20 CPC. Recommended filing an interim chamber application for amendment of written statement.');

  // Consultation History List - Isolated per Advocate
  const [consultationHistoryList, setConsultationHistoryList] = useState([]);

  // Book Consultation Form State
  const [bookAdvocate, setBookAdvocate] = useState('');
  const [bookType, setBookType] = useState('Audio Consultation');
  const [bookDate, setBookDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [bookSlot, setBookSlot] = useState('11:00 AM - 11:45 AM');
  const [bookNotes, setBookNotes] = useState('');
  const [bookCaseNumber, setBookCaseNumber] = useState('');
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);

  // Call duration counter effect
  useEffect(() => {
    let interval = null;
    if (activeAppointmentRoom) {
      interval = setInterval(() => {
        setCallDurationSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDurationSeconds(1122);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeAppointmentRoom]);

  const formatCallDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const resolveSelectedAdvocate = (selectedKey) => {
    if (!consultationAdvocatesList || consultationAdvocatesList.length === 0) return null;
    return (
      consultationAdvocatesList.find(
        (a) => a.uid === selectedKey || a.id === selectedKey || a.email === selectedKey || a.name === selectedKey
      ) || consultationAdvocatesList[0]
    );
  };

  const handleScheduleConsultationForm = async (e) => {
    e.preventDefault();
    if (isBookingSubmitting) return;

    const selectedAdv = resolveSelectedAdvocate(bookAdvocate);
    if (!selectedAdv) {
      showToast('⚠️ Please select a Bar Council Verified Advocate.');
      return;
    }

    setIsBookingSubmitting(true);
    try {
      const formattedDate = new Date(bookDate).toLocaleDateString('en-GB', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
      const startTime = bookSlot.split(' - ')[0] || bookSlot;
      const feeStr = selectedAdv.fee || (bookType.includes('Person') ? '₹3,500' : '₹1,500');

      await nyaySetuDataService.bookConsultation({
        advocateId: selectedAdv.id || selectedAdv.uid || '',
        advocateUid: selectedAdv.uid || selectedAdv.id || '',
        advocateName: selectedAdv.name || 'Assigned Counsel',
        advocateEmail: selectedAdv.email || '',
        citizenUid: user?.uid || user?.id || '',
        clientId: user?.id || user?.uid || '',
        clientName: user?.name || 'Litigant Client',
        clientEmail: user?.email || '',
        clientMobile: user?.mobile || user?.phone || '',
        requesterRole: user?.role || selectedPersona || 'advocate',
        mode: bookType,
        dateRaw: bookDate,
        timeRaw: startTime,
        dateTime: `${formattedDate} • ${bookSlot}`,
        purpose: bookNotes.trim() || `Legal consultation regarding ${bookCaseNumber || 'matter strategy'}`,
        caseNumber: bookCaseNumber.trim() || 'Pre-Litigation',
        fee: feeStr,
        court: selectedAdv.court || '',
        enrolment: selectedAdv.enrolment || selectedAdv.barRegistrationNumber || '',
      });

      refreshConsultationsFromService();
      setSelectedMenu(selectedMenu.startsWith('calendar') ? 'calendar-appointments' : 'consultation-appointments');
      setBookNotes('');
      showToast(`📅 Consultation request sent to ${selectedAdv.name} (Status: Pending) for ${formattedDate}!`);
    } catch (err) {
      showToast(`❌ Unable to book consultation: ${err?.message || 'Please try again.'}`);
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleEndCall = () => {
    if (activeAppointmentRoom) {
      showToast(`✅ Consultation with ${activeAppointmentRoom.clientName || activeAppointmentRoom.advocateName} ended. Summary saved.`);
      setActiveAppointmentRoom(null);
    }
  };

  const handleScheduleAppointmentSubmit = async (e) => {
    e.preventDefault();
    if (!newAptClientName.trim()) return;

    const selectedAdv = resolveSelectedAdvocate(newAptAdvocateName);
    const formattedDate = new Date(newAptDate).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    try {
      await nyaySetuDataService.bookConsultation({
        advocateId: selectedAdv?.id || user?.id || user?.uid || '',
        advocateUid: selectedAdv?.uid || user?.uid || user?.id || '',
        advocateName: selectedAdv?.name || newAptAdvocateName.trim() || user?.name || 'Assigned Counsel',
        advocateEmail: selectedAdv?.email || user?.email || '',
        citizenUid: user?.uid || user?.id || '',
        clientId: user?.id || user?.uid || '',
        clientName: newAptClientName.trim(),
        clientEmail: user?.email || '',
        clientMobile: user?.mobile || user?.phone || '',
        requesterRole: user?.role || selectedPersona || 'advocate',
        mode: newAptType,
        dateRaw: newAptDate,
        timeRaw: newAptTime,
        dateTime: `${formattedDate} • ${newAptTime}`,
        purpose: newAptDescription.trim() || 'Legal consultation on case strategy and court filings.',
        caseNumber: newAptCaseNo.trim() || 'Pre-Litigation',
        fee: `₹${newAptFee}`,
      });

      refreshConsultationsFromService();
      setShowBookAppointmentModal(false);
      setNewAptClientName('');
      setNewAptDescription('');
      showToast(`📅 Consultation request for "${newAptClientName.trim()}" saved (Pending) for ${formattedDate}!`);
    } catch (err) {
      showToast(`❌ Unable to save consultation: ${err?.message || 'Please try again.'}`);
    }
  };

  const handleJoinConsultationRoom = (apt) => {
    setActiveAppointmentRoom(apt);
    showToast(`📹 Connecting to Secure Consultation Room: ${apt.roomId}...`);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };

  const handleAddCaseSubmit = (e) => {
    e.preventDefault();
    const createdCase = {
      id: `case-${Date.now()}`,
      caseNumber: newCaseNumber.trim() || 'CS/1402/2023',
      cnrNumber: newCnrNumber.trim() || 'MHCC010048292023',
      matterType: newMatterType || 'Commercial Summary Suit',
      status: newCaseStatus || 'Hearing Scheduled',
      statusType: (newCaseStatus || '').toLowerCase().includes('sched')
        ? 'scheduled'
        : (newCaseStatus || '').toLowerCase().includes('pend')
        ? 'pending'
        : (newCaseStatus || '').toLowerCase().includes('dispos') || (newCaseStatus || '').toLowerCase().includes('judg')
        ? 'disposed'
        : 'filed',
      parties: `${newClientName.trim() || 'M/s Vardhaman Logistics'} v. ${newOpponentName.trim() || 'Apex Infra Projects'}`,
      court: newCourt || 'High Court of Judicature at Bombay',
      client: newClientName.trim() || 'Vardhaman Logistics',
      clientMobile: newClientMobile,
      nextHearingDate: newHearingDate || '10 Dec 2026',
      stage: 'Initial Scrutiny & Summons',
      acts: newStatutes || 'Commercial Courts Act, 2015',
    };

    setCasesList((prev) => [createdCase, ...prev]);
    showToast(`⚖️ Court Matter "${createdCase.caseNumber}" registered successfully!`);
    setShowAddCaseModal(false);
  };

  const handleUploadDocumentSubmit = async (e) => {
    e.preventDefault();
    if (!newDocTitle.trim()) {
      showToast('⚠️ Please enter a valid document name.');
      return;
    }

    const advocateUid = String(user?.uid || user?.id || '').trim();
    const advocateEmail = String(user?.email || '').toLowerCase().trim();
    const advocateName = user?.name || displayUser?.name || 'Advocate';
    const caseNumTrimmed = newDocCaseNumber?.trim() || '';
    const matchedCase = casesList.find(
      (c) => (caseNumTrimmed && c.caseNumber === caseNumTrimmed) || (caseNumTrimmed && (c.id === caseNumTrimmed || c.internalCaseId === caseNumTrimmed))
    );

    const selectedFile = docFileInputRef.current?.files?.[0] || null;
    let fileMeta = null;
    if (selectedFile) {
      try {
        fileMeta = await nyaySetuDataService.uploadDocumentFile(selectedFile, caseNumTrimmed || 'general');
      } catch (uploadErr) {
        console.warn('File upload fallback note:', uploadErr?.message);
      }
    }

    const savedDoc = await nyaySetuDataService.shareDocument({
      id: `doc-${Date.now()}`,
      title: newDocTitle.trim(),
      documentTitle: newDocTitle.trim(),
      category: newDocCategory || 'Case Documents',
      size: fileMeta?.fileSize || (newDocFileName ? (newDocType === 'pdf' ? '2.4 MB' : '1.1 MB') : newDocType === 'pdf' ? '2.1 MB' : '950 KB'),
      fileName: fileMeta?.fileName || newDocFileName || undefined,
      caseNumber: matchedCase?.caseNumber || caseNumTrimmed || undefined,
      caseId: matchedCase?.id || matchedCase?.internalCaseId || caseNumTrimmed || '',
      type: fileMeta?.fileType || newDocType || 'pdf',
      fileUrl: fileMeta?.fileUrl || '',
      fileURL: fileMeta?.fileUrl || '',
      storagePath: fileMeta?.storagePath || '',
      rawFile: selectedFile || undefined,
      uploadedByUserId: advocateUid,
      uploadedByRole: 'advocate',
      ownerId: advocateUid,
      advocateId: advocateUid,
      advocateUid,
      sharedWithAdvocateId: advocateUid,
      advocateEmail,
      advocateName,
      clientId: matchedCase?.clientUid || matchedCase?.clientId || '',
      clientUid: matchedCase?.clientUid || matchedCase?.clientId || '',
      clientEmail: matchedCase?.clientEmail || '',
      clientName: matchedCase?.clientName || matchedCase?.client || '',
      citizenId: matchedCase?.citizenId || matchedCase?.citizenUid || '',
      sharedBy: 'advocate',
      isSharedWithClient: Boolean(matchedCase),
      status: 'Reviewed',
      encrypted: true,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      court: newDocCourt || matchedCase?.court || 'Court of Record',
      description: newDocDescription?.trim() || `${newDocTitle.trim()} uploaded and secured in Encrypted Legal Vault.`,
    });

    setDocumentsList((prev) => [savedDoc, ...prev.filter((d) => d.id !== savedDoc.id)]);
    setShowUploadDocModal(false);
    setNewDocTitle('');
    setNewDocCategory('Case Documents');
    setNewDocCaseNumber('');
    setNewDocFileName('');
    setNewDocDescription('');
    setNewDocType('pdf');
    setIsDocCategoryDropdownOpen(false);
    if (docFileInputRef.current) docFileInputRef.current.value = '';
    showToast(`🔒 "${savedDoc.title}" encrypted with AES-256 and saved to Vault!`);
  };

  const handleRoleSwitch = async (newRole) => {
    if (selectRole) {
      await selectRole(newRole);
      const roleLabel = newRole === AppConstants.roleAdvocate ? 'Advocate' : newRole === AppConstants.roleClient ? 'Client' : 'Citizen';
      showToast(`Switched to ${roleLabel} persona`);
    }
  };

  const handleDeleteDocument = async (docId, docTitle) => {
    try {
      await nyaySetuDataService.deleteDocument(docId, {
        role: selectedPersona || 'advocate',
        userId: user?.uid || user?.id || '',
        userEmail: user?.email || '',
        userName: user?.name || '',
      });
      setDocumentsList((prev) => prev.filter((d) => d.id !== docId));
      setActiveDocMenuId(null);
      if (selectedDocForPreview?.id === docId) {
        setSelectedDocForPreview(null);
      }
      showToast(`🗑️ "${docTitle}" removed from Vault.`);
    } catch (err) {
      showToast(`⚠️ ${err?.message || 'Unable to delete document.'}`);
    }
  };

  const handleDownloadDocument = async (doc) => {
    setActiveDocMenuId(null);
    try {
      const success = await nyaySetuDataService.downloadDocumentFile(doc, {
        role: selectedPersona || 'advocate',
        userId: user?.uid || user?.id || '',
        userEmail: user?.email || '',
        userName: user?.name || '',
      });
      if (success) {
        showToast(`⬇️ "${doc.title}" downloaded successfully!`);
      }
    } catch (err) {
      showToast(`⚠️ ${err?.message || 'Unauthorized document access.'}`);
    }
  };

  const handleShareDocument = (doc) => {
    setActiveDocMenuId(null);
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(`https://portal.nyaysetu.gov.in/vault/share?id=${doc.id}&hash=${doc.checksum.slice(0, 16)}`);
    }
    showToast(`🔗 Encrypted access link copied for "${doc.title}"!`);
  };

  const handleGenerateNoticeDraft = () => {
    const draftText = `LEGAL NOTICE OF DEMAND UNDER SECTION 138 OF THE NEGOTIABLE INSTRUMENTS ACT, 1881

TO:
${draftRecipientName || 'Apex Infra Projects Ltd'}
Registered Corporate Office, Nariman Point, Mumbai - 400021

FROM:
Adv. Rajeshwar Rao
Advocate, High Court of Judicature at Bombay
Chamber No. 412, Fort Chambers, Mumbai - 400001
Under Instructions from our client: ${draftSenderName || 'M/s Vardhaman Logistics Pvt Ltd'}

Sir/Madam,

Under instructions and on behalf of our client above named, we hereby serve upon you this Statutory Legal Notice:

1. That you, the Noticee, in discharge of your legally enforceable debt and liability towards our client for supply of goods and services, issued a Cheque bearing No. ${draftChequeNo} for a sum of INR ${draftAmount}/- drawn on ${draftBankName}.

2. That our client presented the said cheque for encashment, however the same was returned unpaid with the endorsement "Funds Insufficient" vide Cheque Return Memo dated 14th November 2026.

3. That you have failed to make the payment within the statutory timeline despite knowledge of dishonour.

4. WE HEREBY CALL UPON YOU to pay the said sum of INR ${draftAmount}/- within 15 (fifteen) days from the receipt of this notice, failing which our client shall be constrained to initiate criminal proceedings under Section 138 of the Negotiable Instruments Act, 1881 in the competent Metropolitan Magistrate Court at Mumbai.

Dated: ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
Adv. Rajeshwar Rao
Advocate for the Complainant`;

    setDraftGeneratedNotice(draftText);
    showToast('✨ AI Legal Notice Draft generated successfully!');
  };

  const handleSaveDraftToVault = async () => {
    if (!draftGeneratedNotice) return;
    const advocateUid = String(user?.uid || user?.id || '').trim();
    const advocateEmail = String(user?.email || '').toLowerCase().trim();
    const advocateName = user?.name || displayUser?.name || 'Advocate';
    const matchedCase = casesList[0] || null;
    const savedNoticeDoc = await nyaySetuDataService.shareDocument({
      id: `doc-${Date.now()}`,
      title: `Statutory 15-Day Demand Notice - ${draftRecipientName}`,
      documentTitle: `Statutory 15-Day Demand Notice - ${draftRecipientName}`,
      category: 'Legal Notices',
      size: '240 KB',
      caseId: matchedCase?.id || matchedCase?.internalCaseId || '',
      caseNumber: matchedCase?.caseNumber || '',
      type: 'pdf',
      encrypted: true,
      uploadedByUserId: advocateUid,
      uploadedByRole: 'advocate',
      ownerId: advocateUid,
      advocateId: advocateUid,
      advocateUid,
      sharedWithAdvocateId: advocateUid,
      advocateEmail,
      advocateName,
      clientId: matchedCase?.clientUid || matchedCase?.clientId || '',
      clientUid: matchedCase?.clientUid || matchedCase?.clientId || '',
      clientEmail: matchedCase?.clientEmail || '',
      clientName: matchedCase?.clientName || matchedCase?.client || draftSenderName || '',
      citizenId: matchedCase?.citizenId || matchedCase?.citizenUid || '',
      sharedBy: 'advocate',
      isSharedWithClient: false,
      isConfidential: true,
      isLegalNotice: true,
      sharingStatus: 'Not Shared',
      noticeStatus: 'draft',
      status: 'Not Shared',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      court: matchedCase?.court || 'Court of Record',
      description: `Drafted Legal Notice u/s 138 NI Act for INR ${draftAmount} addressed to ${draftRecipientName}.`,
    });
    setDocumentsList((prev) => [savedNoticeDoc, ...prev.filter((d) => d.id !== savedNoticeDoc.id)]);
    showToast(`📁 Notice saved directly into Encrypted Legal Vault!`);
  };

  const quickActionsRef = useRef(null);

  const scrollQuickActions = (direction) => {
    if (quickActionsRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      quickActionsRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const quickActionsList = [
    { label: 'Add Case', translationKey: 'addCase', icon: PlusCircle, route: '/add-case' },
    { label: 'My Cases', translationKey: 'myCases', icon: FolderOpen, route: '/cases' },
    { label: 'Draft Notice', translationKey: 'draftNotice', icon: FileEdit, route: '/notice-generator' },
    { label: 'eCourts Services', translationKey: 'ecourtsServices', icon: RefreshCw, route: '/ecourts-search' },
    { label: 'Documents', translationKey: 'documents', icon: Paperclip, route: '/documents' },
    { label: 'Legal Library', translationKey: 'legalLibrary', icon: BookOpen, route: '/acts-browser' },
    { label: 'Judgments & Case Law', translationKey: 'judgmentsAndCaseLaw', icon: BookMarked, route: '/judgments' },
    { label: 'AI Legal Assistant', translationKey: 'aiLegalAssistant', icon: Bot, route: '/ai-assistant' },
    { label: 'Consultation', translationKey: 'consultation', icon: Phone, route: '/consultations' },
    { label: 'Payments', translationKey: 'payments', icon: CreditCard, route: '/payments' },
  ];

  const filteredCases = casesList.filter((item) => {
    // 1. Sidebar menu filtering (Active vs Closed vs My Cases)
    if (selectedMenu === 'cases-active') {
      const isClosed = item.status === 'Disposed' || item.status === 'Closed' || item.status === 'Judgment Delivered';
      if (isClosed) return false;
    } else if (selectedMenu === 'cases-closed') {
      const isClosed = item.status === 'Disposed' || item.status === 'Closed' || item.status === 'Judgment Delivered';
      if (!isClosed) return false;
    }

    // 2. Filter Pills
    if (casesStatusFilter !== 'All Matters') {
      if (casesStatusFilter === 'Drafts' && item.status !== 'Draft' && item.status !== 'Draft / Preparation') return false;
      if (casesStatusFilter === 'Hearing Scheduled' && item.status !== 'Hearing Scheduled') return false;
      if (casesStatusFilter === 'Pending' && item.status !== 'Pending') return false;
      if (casesStatusFilter === 'Judgment Delivered' && item.status !== 'Judgment Delivered' && item.status !== 'Disposed') return false;
      if (casesStatusFilter === 'Filed' && item.status !== 'Filed') return false;
      if (casesStatusFilter === 'Active Cases') {
        const isClosed = item.status === 'Disposed' || item.status === 'Closed' || item.status === 'Judgment Delivered';
        if (isClosed) return false;
      }
      if (casesStatusFilter === 'Closed / Disposed') {
        const isClosed = item.status === 'Disposed' || item.status === 'Closed' || item.status === 'Judgment Delivered';
        if (!isClosed) return false;
      }
    }

    // 3. Search query across all fields
    if (casesSearchQuery.trim()) {
      const q = casesSearchQuery.toLowerCase();
      const matchCaseNo = item.caseNumber?.toLowerCase().includes(q);
      const matchCnr = item.cnrNumber?.toLowerCase().includes(q);
      const matchParties = item.parties?.toLowerCase().includes(q);
      const matchCourt = item.court?.toLowerCase().includes(q);
      const matchClient = item.client?.toLowerCase().includes(q);
      const matchMatter = item.matterType?.toLowerCase().includes(q);
      return matchCaseNo || matchCnr || matchParties || matchCourt || matchClient || matchMatter;
    }
    return true;
  });

  const filteredDocuments = documentsList.filter((doc) => {
    if (docsCategoryFilter !== 'All Files' && doc.category !== docsCategoryFilter) return false;
    if (docsSearchQuery.trim()) {
      const q = docsSearchQuery.toLowerCase();
      const matchTitle = doc.title?.toLowerCase().includes(q);
      const matchCase = doc.caseNumber?.toLowerCase().includes(q);
      const matchCat = doc.category?.toLowerCase().includes(q);
      const matchCourt = doc.court?.toLowerCase().includes(q);
      return matchTitle || matchCase || matchCat || matchCourt;
    }
    return true;
  });

  const displayUser = useMemo(() => {
    const isAdvRole = user?.role?.toUpperCase() === 'ADVOCATE' || user?.enabledRoles?.includes('ADVOCATE');
    if (selectedPersona === 'advocate' && !isAdvRole) {
      return { name: 'Adv. Rajeshwar Rao', initials: 'RR' };
    }
    if (user?.name) {
      const clean = user.name.replace(/^adv\.?\s+/i, '').trim();
      const parts = clean.split(/\s+/).filter(Boolean);
      const initials = parts.length >= 2
        ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
        : clean.substring(0, 2).toUpperCase() || 'NS';
      return { name: user.name, initials };
    }
    if (selectedPersona === 'admin') return { name: 'System Administrator', initials: 'SA' };
    if (selectedPersona === 'client') return { name: 'Sunil Patil', initials: 'SP' };
    if (selectedPersona === 'citizen') return { name: 'Aarav Deshmukh', initials: 'AD' };
    return { name: 'Adv. Rajeshwar Rao', initials: 'RR' };
  }, [user, selectedPersona]);

  // Render Full-Page Advocate Messages View (Privileged 2-way Client Communications)
  const renderAdvocateMessagesView = () => {
    const filteredConversations = advocateConversations.filter((c) => {
      if (!conversationSearchTerm.trim()) return true;
      const q = conversationSearchTerm.toLowerCase();
      return (
        (c.clientName && c.clientName.toLowerCase().includes(q)) ||
        (c.caseNumber && c.caseNumber.toLowerCase().includes(q)) ||
        (c.caseTitle && c.caseTitle.toLowerCase().includes(q)) ||
        (c.clientEmail && c.clientEmail.toLowerCase().includes(q))
      );
    });

    return (
      <div className="advocate-messages-page-root">
        {/* Top Header */}
        <div className="advocate-messages-top-header">
          <div className="advocate-messages-top-left">
            <div className="advocate-messages-title-row">
              <h2 className="advocate-messages-heading">
                <MessageSquare size={22} color="#D4AF37" className="advocate-messages-heading-icon" />
                <span>{currentLocale === 'mr' ? 'पक्षकार संभाषण व संदेश' : currentLocale === 'hi' ? 'मुवक्किल संवाद एवं संदेश' : 'Client Communications'}</span>
              </h2>
            </div>
            <p className="advocate-messages-subheading">
              Privileged two-way real-time messaging between you ({advocateName}) and your assigned clients.
            </p>
          </div>

          <div className="advocate-messages-top-right">
            <span className="advocate-messages-counsel-pill">
              <ShieldCheck size={14} color="#D4AF37" style={{ flexShrink: 0 }} />
              <span>Assigned Counsel: {advocateName}</span>
            </span>
          </div>
        </div>

        {/* Two-Column WhatsApp-Style Messaging Workspace */}
        <div className={`advocate-messages-workspace ${activeChatPartner ? 'has-active-chat' : ''}`}>
          {/* Left Column: Client List */}
          <div className="advocate-messages-list-col">
            {/* Search Bar */}
            <div style={{ padding: '16px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
              <div style={{ position: 'relative' }}>
                <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
                <input
                  type="text"
                  placeholder="Search client or case no..."
                  value={conversationSearchTerm}
                  onChange={(e) => setConversationSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: '10px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13px',
                    outline: 'none',
                    backgroundColor: '#F8FAFC',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Conversations List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
              {filteredConversations.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748B' }}>
                  <MessageSquare size={32} color="#CBD5E1" style={{ margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>No Client Conversations</div>
                  <div style={{ fontSize: '11.5px', marginTop: '4px', color: '#94A3B8' }}>
                    Clients assigned to your cases will appear here automatically.
                  </div>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const isSelected = activeChatPartner && (
                    activeChatPartner.conversationId === conv.conversationId ||
                    (activeChatPartner.clientEmail?.toLowerCase() === conv.clientEmail?.toLowerCase() && activeChatPartner.caseNumber === conv.caseNumber)
                  );

                  return (
                    <div
                      key={conv.key}
                      onClick={() => {
                        setActiveChatPartner({
                          clientName: conv.clientName,
                          clientEmail: conv.clientEmail,
                          clientUid: conv.clientUid,
                          caseNumber: conv.caseNumber,
                          conversationId: conv.conversationId,
                          advocateName,
                          advocateEmail,
                          advocateUid,
                        });
                        const msgs = nyaySetuDataService.getMessages(conv.clientEmail, conv.clientUid, conv.conversationId, 'advocate', conv.caseNumber, advocateEmail);
                        setChatMessages(msgs);
                        nyaySetuDataService.markMessagesAsRead(conv.conversationId, advocateEmail, advocateUid);
                      }}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '12px',
                        marginBottom: '6px',
                        cursor: 'pointer',
                        backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.12)' : '#FFFFFF',
                        border: isSelected ? '1.5px solid #D4AF37' : '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        backgroundColor: isSelected ? '#0A192F' : '#E2E8F0',
                        color: isSelected ? '#F3E5AB' : '#0A192F',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '15px',
                        flexShrink: 0
                      }}>
                        {conv.clientName ? conv.clientName.charAt(0).toUpperCase() : 'C'}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {conv.clientName}
                          </span>
                          <span style={{ fontSize: '10.5px', color: '#64748B' }}>
                            {conv.lastMessage?.timestamp?.split(',')[1] || conv.updatedAt}
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <span style={{
                            fontSize: '10.5px',
                            backgroundColor: '#F1F5F9',
                            color: '#1E3A8A',
                            padding: '1px 6px',
                            borderRadius: '4px',
                            fontWeight: 600
                          }}>
                            {conv.caseNumber}
                          </span>
                        </div>

                        <div style={{
                          fontSize: '12px',
                          color: conv.unreadCount > 0 ? '#0A192F' : '#64748B',
                          fontWeight: conv.unreadCount > 0 ? 700 : 400,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}>
                          <span>
                            {conv.lastMessage?.text ? conv.lastMessage.text : (conv.lastMessage?.attachment ? `📎 ${conv.lastMessage.attachment.name}` : 'No messages yet')}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span style={{
                              backgroundColor: '#D4AF37',
                              color: '#0A192F',
                              borderRadius: '10px',
                              padding: '1px 6px',
                              fontSize: '10.5px',
                              fontWeight: 800,
                              marginLeft: '6px'
                            }}>
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Active WhatsApp-like Chat Pane */}
          <div className="advocate-messages-chat-col">
            {activeChatPartner ? (
              <>
                {/* Chat Pane Header */}
                <div className="advocate-messages-pane-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <button
                      type="button"
                      className="advocate-chat-mobile-back-btn"
                      onClick={() => setActiveChatPartner(null)}
                      aria-label="Back to client list"
                      title="Back to Clients"
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(212, 175, 55, 0.2)',
                      color: '#F3E5AB',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '15px',
                      flexShrink: 0,
                    }}>
                      {activeChatPartner.clientName ? activeChatPartner.clientName.charAt(0).toUpperCase() : 'C'}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#FFFFFF' }}>
                          {activeChatPartner.clientName}
                        </h3>
                        <span style={{
                          fontSize: '11px',
                          backgroundColor: 'rgba(212, 175, 55, 0.2)',
                          color: '#F3E5AB',
                          padding: '1px 8px',
                          borderRadius: '4px',
                          fontWeight: 600,
                          border: '1px solid rgba(212, 175, 55, 0.4)'
                        }}>
                          Case: {activeChatPartner.caseNumber}
                        </span>
                      </div>
                      <div className="advocate-chat-channel-meta">
                        <span style={{ wordBreak: 'break-all' }}>{activeChatPartner.clientEmail}</span>
                        <span className="advocate-chat-meta-dot">•</span>
                        <span style={{ color: '#38BDF8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Shield size={11} style={{ flexShrink: 0 }} /> 256-Bit Encrypted Client Channel
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Consultation button removed from messaging panel */}
                </div>

                {/* Messages Scroll Area */}
                <div
                  className="advocate-chat-messages-container"
                  ref={chatScrollRef}
                >
                  {chatMessages.length === 0 ? (
                    <div className="advocate-chat-empty-state">
                      <MessageSquare size={44} color="#CBD5E1" style={{ margin: '0 auto 10px' }} />
                      <h4 style={{ margin: '0 0 4px 0', color: '#0A192F', fontSize: '15px', fontWeight: 700 }}>
                        No messages yet. Start your conversation.
                      </h4>
                      <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                        Direct Counsel Channel with {activeChatPartner.clientName} regarding Case <strong>{activeChatPartner.caseNumber}</strong>.
                      </p>
                    </div>
                  ) : (
                    deduplicateMessages(chatMessages).map((m) => {
                      const isMine =
                        m.senderRole === 'advocate' ||
                        (m.senderEmail && m.senderEmail.toLowerCase() === advocateEmail.toLowerCase()) ||
                        m.senderUid === advocateUid;

                      return (
                        <div
                          key={m.id || m.timestamp}
                          className={`advocate-chat-bubble ${isMine ? 'mine' : 'theirs'}`}
                        >
                          <div className="advocate-chat-bubble-sender">
                            {isMine ? 'You (Assigned Counsel)' : `${m.senderName || activeChatPartner.clientName} (Client)`}
                          </div>

                          {m.text && (
                            <div className="advocate-chat-bubble-text">{m.text}</div>
                          )}

                          {/* Document Attachment Card */}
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
                                className="advocate-attachment-card"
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
                                  <ImageIcon size={18} color={isMine ? '#D4AF37' : '#1E3A8A'} />
                                ) : (
                                  <FileText size={18} color={isMine ? '#D4AF37' : '#1E3A8A'} />
                                )}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontSize: '12px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {m.attachment.name || m.fileName || 'Attachment'}
                                  </div>
                                  <div style={{ fontSize: '10.5px', opacity: 0.8 }}>
                                    {m.attachment.sizeFormatted || (m.attachment.size ? `${Math.round(m.attachment.size / 1024)} KB` : 'Document')}
                                  </div>
                                </div>
                                <Download size={14} />
                              </div>
                            </div>
                          )}

                          {/* Meta timestamp & WhatsApp checkmarks */}
                          <div
                            className="advocate-chat-bubble-meta"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: isMine ? 'flex-end' : 'flex-start',
                              gap: '4px',
                              marginTop: '6px',
                            }}
                          >
                            <span>{m.timestamp}</span>
                            {isMine && (
                              <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                                {m.isRead || m.status === 'read' ? (
                                  <CheckCheck size={13} color="#38BDF8" title="Read by Client" />
                                ) : m.status === 'delivered' ? (
                                  <CheckCheck size={13} color="#94A3B8" title="Delivered" />
                                ) : (
                                  <Check size={13} color="#94A3B8" title="Sent" />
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
                {isUploadingAdvocateDoc && (
                  <div
                    style={{
                      padding: '10px 16px',
                      backgroundColor: '#EFF6FF',
                      borderTop: '1px solid #BFDBFE',
                      fontSize: '12px',
                      color: '#1E40AF',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 600 }}>Uploading document...</span>
                      <span style={{ fontWeight: 700 }}>{advocateUploadProgress}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#DBEAFE', borderRadius: '4px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${advocateUploadProgress}%`,
                          height: '100%',
                          backgroundColor: '#2563EB',
                          transition: 'width 0.2s ease',
                          borderRadius: '4px',
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Attachment Preview Chip */}
                {!isUploadingAdvocateDoc && advocateAttachedDoc && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 16px',
                      backgroundColor: '#FEF3C7',
                      borderTop: '1px solid #FDE68A',
                      fontSize: '12px',
                      color: '#92400E',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                      {(advocateAttachedDoc.fileType === 'image' || advocateAttachedDoc.type?.includes('image')) && (advocateAttachedDoc.previewUrl || advocateAttachedDoc.dataUrl) ? (
                        <img
                          src={advocateAttachedDoc.previewUrl || advocateAttachedDoc.dataUrl}
                          alt="preview"
                          style={{ width: '28px', height: '28px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #D97706', flexShrink: 0 }}
                        />
                      ) : (
                        <FileText size={15} color="#B45309" style={{ flexShrink: 0 }} />
                      )}
                      <span style={{ fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        {advocateAttachedDoc.name}
                      </span>
                      <span style={{ fontSize: '10.5px', opacity: 0.85, flexShrink: 0 }}>({advocateAttachedDoc.sizeFormatted})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAdvocateAttachedDoc(null);
                        if (advocateFileRef.current) advocateFileRef.current.value = '';
                      }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#92400E', padding: '2px 4px' }}
                      title="Remove attachment"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}

                {/* Chat Input Bar */}
                <form onSubmit={handleSendAdvocateReply} className="advocate-chat-input-bar">
                  <input
                    type="file"
                    ref={advocateFileRef}
                    style={{ display: 'none' }}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.xlsx,.xls,.pptx,.ppt,.zip"
                    onClick={(e) => { e.target.value = null; }}
                    onChange={handleAdvocateFileSelect}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (advocateFileRef.current) {
                        advocateFileRef.current.value = null;
                        advocateFileRef.current.click();
                      }
                    }}
                    disabled={isUploadingAdvocateDoc}
                    title="Attach File (PDF, DOC, DOCX, JPG, JPEG, PNG up to 25MB)"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: isUploadingAdvocateDoc ? 'not-allowed' : 'pointer',
                      color: isUploadingAdvocateDoc ? '#94A3B8' : '#1E3A8A',
                      padding: '8px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Paperclip size={18} />
                  </button>
                  <input
                    type="text"
                    className="advocate-chat-input"
                    placeholder={`Type your reply to ${activeChatPartner.clientName}...`}
                    value={advocateReplyText}
                    onChange={(e) => setAdvocateReplyText(e.target.value)}
                    disabled={isSendingReply || isUploadingAdvocateDoc}
                  />
                  <button
                    type="submit"
                    className="advocate-chat-send-btn"
                    disabled={isSendingReply || isUploadingAdvocateDoc || (!advocateReplyText.trim() && !advocateAttachedDoc)}
                  >
                    <Send size={15} style={{ flexShrink: 0 }} />
                    <span>
                      {isSendingReply ? 'Sending...' : isUploadingAdvocateDoc ? 'Uploading...' : (
                        <>Send<span className="advocate-send-reply-suffix"> Reply</span></>
                      )}
                    </span>
                  </button>
                </form>
              </>
            ) : (
              <div style={{ margin: 'auto', textAlign: 'center', padding: '40px 20px', color: '#64748B' }}>
                <MessageSquare size={48} color="#CBD5E1" style={{ margin: '0 auto 12px' }} />
                <h4 style={{ margin: '0 0 6px', color: '#0A192F', fontSize: '16px', fontWeight: 700 }}>
                  Select a Conversation
                </h4>
                <p style={{ margin: 0, fontSize: '13px' }}>
                  Choose an assigned client from the left pane to view messages and reply.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Advocate Panel: Top navigation bar is visible ONLY on the main Advocate Dashboard page.
  // It is removed/hidden on all inner pages, forms, and sub-pages.
  const isAdvocatePanel = selectedPersona === 'advocate' || user?.role?.toLowerCase() === 'advocate';
  const isAdvocateMainDashboard =
    isAdvocatePanel &&
    (selectedMenu === 'dashboard' || !selectedMenu) &&
    !selectedCaseDetail;

  // Client Panel: Top navigation bar (Search, Helpline, Language, Notifications, Profile)
  // is displayed ONLY on the Client Dashboard page.
  // It is hidden on all standalone form pages (Book Consultation, Upload Case Document) and subpages.
  const isClientPanel = selectedPersona === 'client' || user?.role?.toLowerCase() === 'client';
  const isClientMainDashboard =
    isClientPanel &&
    (selectedMenu === 'client-dashboard' || selectedMenu === 'dashboard' || !selectedMenu);

  // Citizen Panel: Top navigation bar (Search, Helpline, Language, Notifications, Profile)
  // is displayed ONLY on the Citizen Dashboard page.
  // It is hidden on all other Citizen Portal pages, especially:
  // Book Consultation, Find Advocate forms, Apply for Free Legal Aid, Legal Aid Request forms, and other internal subpages.
  // Top navigation bar (Search, Helpline, Language, Notifications, Profile)
  // On desktop (>= 1024px): Displayed on main dashboard overviews, cleanly hidden on deep subpages.
  // On mobile (< 1024px): ALWAYS rendered so that mobile/tablet users have the hamburger menu button,
  // language switcher, notifications, and profile controls readily accessible on every page.
  const isCitizenPanel = selectedPersona === 'citizen' || user?.role?.toLowerCase() === 'citizen';
  const isCitizenMainDashboard =
    isCitizenPanel &&
    (selectedMenu === 'citizen-dashboard' || selectedMenu === 'dashboard' || !selectedMenu);

  const showTopNavBarOnDesktop = isAdvocatePanel
    ? isAdvocateMainDashboard
    : isClientPanel
    ? isClientMainDashboard
    : isCitizenPanel
    ? isCitizenMainDashboard
    : true;

  return (
    <div className={`dashboard-layout-container ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Left Navigation Sidebar */}
      <Sidebar
        selectedMenu={selectedMenu}
        role={selectedPersona}
        user={user}
        unreadNotificationsCount={unreadCount}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        onSelectMenu={(menuId) => {
          if (
            menuId === 'notifications' ||
            menuId === 'admin-notifications' ||
            menuId === 'client-notifications'
          ) {
            setShowNotificationsModal((prev) => !prev);
            return;
          }
          setSelectedMenu(menuId);
          if (selectedPersona === 'client' || selectedPersona === 'citizen' || selectedPersona === 'admin') {
            return;
          }
          if (menuId === 'dashboard') {
            navigate('/dashboard');
          } else if (menuId === 'cases' || menuId.startsWith('cases-')) {
            if (menuId === 'cases-active') {
              setCasesStatusFilter('Active Cases');
            } else if (menuId === 'cases-closed') {
              setCasesStatusFilter('Closed / Disposed');
            } else {
              setCasesStatusFilter('All Matters');
            }
            if (location?.pathname !== '/cases') {
              navigate('/cases');
            }
          } else if (menuId === 'documents' || menuId.startsWith('documents') || menuId.startsWith('docs-')) {
            if (menuId === 'documents-vault') {
              setDocsCategoryFilter('Case Documents');
            } else if (menuId === 'documents-all') {
              setDocsCategoryFilter('All Files');
            } else if (menuId === 'documents-panel') {
              setDocsCategoryFilter('All Files');
            }
            if (location?.pathname !== '/documents') {
              navigate('/documents');
            }
          } else if (menuId === 'calendar' || menuId.startsWith('calendar-') || menuId === 'consultation' || menuId.startsWith('consultation')) {
            const targetMenu = menuId === 'calendar' ? 'calendar-appointments' : (menuId === 'consultation' ? 'consultation-appointments' : menuId);
            setSelectedMenu(targetMenu);
            if (location?.pathname !== '/calendar') {
              navigate('/calendar');
            }
          } else if (menuId === 'payments' || menuId.startsWith('payments-')) {
            const targetMenu = menuId === 'payments' ? 'payments-transactions' : menuId;
            setSelectedMenu(targetMenu);
            if (location?.pathname !== '/payments') {
              navigate('/payments');
            }
          } else if (menuId === 'profile' || menuId.startsWith('profile-')) {
            setSelectedMenu('profile');
            if (location?.pathname !== '/profile') {
              navigate('/profile');
            }
          } else if (menuId === 'settings' || menuId.startsWith('settings')) {
            setSelectedMenu('settings');
            if (location?.pathname !== '/settings') {
              navigate('/settings');
            }
          } else if (menuId === 'add-case') {
            setSelectedMenu('add-case');
            if (location?.pathname !== '/add-case') {
              navigate('/add-case');
            }
          } else if (menuId === 'notice-generator' || menuId.startsWith('notice') || menuId === 'legal-services') {
            setSelectedMenu('notice-generator');
            if (location?.pathname !== '/notice-generator') {
              navigate('/notice-generator');
            }
          } else if (menuId === 'ai-services' || menuId === 'ai-assistant' || menuId.startsWith('ai-')) {
            setSelectedMenu('ai-assistant');
            if (location?.pathname !== '/ai-assistant') {
              navigate('/ai-assistant');
            }
          } else if (menuId === 'judgments' || menuId === 'judgments-precedents' || menuId.startsWith('judgment')) {
            setSelectedMenu('judgments');
            if (location?.pathname !== '/judgments') {
              navigate('/judgments');
            }
          } else if (menuId === 'ecourts-services' || menuId === 'ecourts-search' || menuId.startsWith('ecourts')) {
            setSelectedMenu('ecourts-services');
            if (location?.pathname !== '/ecourts-search') {
              navigate('/ecourts-search');
            }
          } else if (menuId === 'admin-advocates' || menuId === 'admin-clients' || menuId === 'admin-citizens' || menuId === 'admin-panel' || menuId.startsWith('admin')) {
            const target = menuId === 'admin-panel' ? 'admin-advocates' : menuId;
            setSelectedMenu(target);
            if (location?.pathname !== `/${target}`) {
              navigate(`/${target}`);
            }
          } else if (menuId === 'legal-library' || menuId === 'acts-browser' || menuId.startsWith('legal-library')) {
            setSelectedMenu('legal-library');
            if (location?.pathname !== '/acts-browser') {
              navigate('/acts-browser');
            }
          } else if (menuId === 'messages' || menuId.startsWith('messages')) {
            setSelectedMenu('messages');
            if (location?.pathname !== '/messages') {
              navigate('/messages');
            }
          }
        }}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onLogout={() => setShowLogoutModal(true)}
      />

      <div className="advocate-dashboard-root">
        {/* ========================================================= */}
        {/* DESKTOP & MOBILE TOPBAR                                    */}
        {/* Desktop: Shown on main dashboards, cleanly hidden on deep subpages */}
        {/* Mobile: ALWAYS available with hamburger sidebar drawer     */}
        {/* ========================================================= */}
        <header className={`nyaysetu-topbar ${!showTopNavBarOnDesktop ? 'desktop-hide-topbar' : ''}`}>
          <div className="topbar-left">
            {/* Mobile Sidebar Hamburger (Always accessible on Mobile < 1024px) */}
            <button
              type="button"
              className="topbar-mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Toggle Sidebar Menu"
              title="Open Menu"
            >
              <Menu size={20} color="#D4AF37" />
            </button>

            {/* Mobile Brand Mark (Visible on mobile/tablet < 1024px) */}
            <div
              className="topbar-mobile-brand"
              onClick={() => {
                if (selectedPersona === 'admin') setSelectedMenu('admin-dashboard');
                else if (selectedPersona === 'client') setSelectedMenu('client-dashboard');
                else if (selectedPersona === 'citizen') setSelectedMenu('citizen-dashboard');
                else {
                  setSelectedMenu('dashboard');
                  navigate('/dashboard');
                }
              }}
              role="button"
              tabIndex={0}
              title="NyaySetu Dashboard"
            >
              <Scale size={18} color="#D4AF37" />
              <span>NYAYSETU</span>
            </div>

            {/* Quick Search Bar */}
            <div className="topbar-search-box">
              <Search size={16} color="#8A99AD" />
              <input
                type="text"
                placeholder="Search Cases, Documents..."
                aria-label="Search Cases, Documents"
                className="topbar-search-input"
              />
            </div>
          </div>

          <div className="topbar-right">
            {/* National Legal Aid Helpline 15100 */}
            <a
              href="tel:15100"
              className="topbar-helpline-pill"
              title="NALSA Tele-Law Free Legal Aid: 15100"
            >
              <Phone size={13} strokeWidth={2.4} />
              <span>15100</span>
            </a>

            {/* Language Selector Pill */}
            <div
              className="topbar-lang-pill"
              onClick={() => setShowLanguageModal(true)}
              title={`Language: ${currentLocale === 'mr' ? 'मराठी' : currentLocale === 'hi' ? 'हिन्दी' : 'English'}`}
              role="button"
              tabIndex={0}
            >
              <Globe size={15} color="#D4AF37" />
              <span>{currentLocale.toUpperCase()}</span>
            </div>

            {/* Notification Bell */}
            <button
              type="button"
              className="topbar-notification-btn"
              onClick={() => setShowNotificationsModal((prev) => !prev)}
              aria-label="View notifications"
              title="Notifications"
            >
              <Bell size={18} color="#FFFFFF" />
              {unreadCount > 0 && (
                <span className="topbar-notification-badge">{unreadCount}</span>
              )}
            </button>

            {/* Profile Chip (Click opens Persona Modal - Screenshot 2) */}
            <div
              className="topbar-profile-chip"
              onClick={() => setShowPersonaModal(true)}
              role="button"
              tabIndex={0}
              title="Switch Ecosystem Persona"
            >
              <div className="topbar-profile-avatar" style={{ position: 'relative' }}>
                {displayUser.initials}
                <span style={{
                  position: 'absolute',
                  bottom: '-1px',
                  right: '-1px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#22C55E',
                  border: '1.5px solid #0A192F',
                }} />
              </div>
              <span className="topbar-profile-name">
                {displayUser.name}
              </span>
              <ChevronDown size={14} color="#8A99AD" />
            </div>
          </div>
        </header>

        {/* ========================================================= */}
        {/* MAIN CONTAINER (Responsive: Full-width on web, 480px on mob) */}
        {/* ========================================================= */}
        {selectedPersona === 'admin' ? (
          <AdminDashboardView
            selectedMenu={selectedMenu}
            onNavigate={(menu) => setSelectedMenu(menu)}
            showToast={showToast}
            currentUser={user}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        ) : selectedPersona === 'client' ? (
          <ClientDashboardView
            selectedMenu={selectedMenu}
            onNavigate={(menu) => {
              if (menu === 'citizen-dashboard' || menu === 'citizen') {
                setSelectedPersona('citizen');
                if (selectRole) selectRole('citizen');
                setSelectedMenu('citizen-dashboard');
                return;
              }
              setSelectedMenu(menu);
            }}
            showToast={showToast}
            currentUser={user}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        ) : selectedPersona === 'citizen' ? (
          <CitizenDashboardView
            selectedMenu={selectedMenu}
            onNavigate={(menu) => {
              if (menu === 'client-dashboard' || menu === 'client') {
                setSelectedPersona('client');
                if (selectRole) selectRole('client');
                setSelectedMenu('client-dashboard');
                return;
              }
              setSelectedMenu(menu);
            }}
            showToast={showToast}
            currentUser={user}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        ) : selectedMenu === 'cases' || selectedMenu.startsWith('cases-') ? (
          /* ========================================================= */
          /* MY LEGAL CASES (दावे) VIEW (Clean, Redesigned & Modern)   */
          /* ========================================================= */
          <div className="cases-view-root">
            {/* 1. Top Header Strip (Removed duplicate controls) */}
            <div className="cases-top-header">
              <div className="cases-top-header-left">
                <button
                  type="button"
                  className="cases-back-btn"
                  onClick={() => {
                    setSelectedMenu('dashboard');
                    navigate('/dashboard');
                  }}
                  title="Back to Dashboard"
                  aria-label="Back to Dashboard"
                >
                  <ArrowLeft size={18} />
                </button>
                <div>
                  <h1 className="cases-page-title">
                    {selectedMenu === 'cases-active' ? (
                      <>{getPanelText('activeCases', currentLocale)}</>
                    ) : selectedMenu === 'cases-closed' ? (
                      <>{getPanelText('closedCases', currentLocale)}</>
                    ) : (
                      <>{getPanelText('myLegalCases', currentLocale)}</>
                    )}
                  </h1>
                  <span style={{ fontSize: '12px', color: '#CBD5E1', marginTop: '2px', display: 'block', fontWeight: 500 }}>
                    {selectedMenu === 'cases-active'
                      ? getPanelText('casesSubtitleActive', currentLocale)
                      : selectedMenu === 'cases-closed'
                      ? getPanelText('casesSubtitleClosed', currentLocale)
                      : getPanelText('casesSubtitleAll', currentLocale)}
                  </span>
                </div>
              </div>

              <div className="cases-top-header-right">
                {/* + Add Case Primary Action Button */}
                <button
                  type="button"
                  className="cases-add-case-btn"
                  onClick={() => {
                    setSelectedMenu('add-case');
                    navigate('/add-case');
                  }}
                  title="Register New Court Matter"
                >
                  <PlusCircle size={16} strokeWidth={2.4} />
                  <span>{getPanelText('addCase', currentLocale)}</span>
                </button>
              </div>
            </div>

            <div className="cases-body-container">
              {/* 2. Controls Bar: Search Input + Status Filter Pills */}
              <div className="cases-controls-container">
                <div className="cases-main-search-bar">
                  <Search size={18} color="#D4AF37" />
                  <input
                    type="text"
                    className="cases-main-search-input"
                    placeholder={getPanelText('searchCasesPlaceholder', currentLocale)}
                    value={casesSearchQuery}
                    onChange={(e) => setCasesSearchQuery(e.target.value)}
                  />
                  {casesSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setCasesSearchQuery('')}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#64748B' }}
                      title="Clear search"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <div className="cases-filter-pills-row">
                  {['All Matters', 'Drafts', 'Hearing Scheduled', 'Pending', 'Judgment Delivered', 'Filed'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`cases-filter-pill-btn ${casesStatusFilter === status ? 'active' : ''}`}
                      onClick={() => setCasesStatusFilter(status)}
                    >
                      {status === 'All Matters' ? getPanelText('allMatters', currentLocale) : status === 'Drafts' ? (currentLocale === 'mr' ? 'मसुदा (Drafts)' : currentLocale === 'hi' ? 'ड्राफ्ट्स (Drafts)' : 'Drafts') : translateCaseStatus(status, currentLocale)}
                    </button>
                  ))}
                  {(selectedMenu === 'cases-active' || casesStatusFilter === 'Active Cases') && (
                    <button
                      type="button"
                      className={`cases-filter-pill-btn ${casesStatusFilter === 'Active Cases' ? 'active' : ''}`}
                      onClick={() => setCasesStatusFilter('Active Cases')}
                    >
                      {getPanelText('activeOnly', currentLocale)}
                    </button>
                  )}
                  {(selectedMenu === 'cases-closed' || casesStatusFilter === 'Closed / Disposed') && (
                    <button
                      type="button"
                      className={`cases-filter-pill-btn ${casesStatusFilter === 'Closed / Disposed' ? 'active' : ''}`}
                      onClick={() => setCasesStatusFilter('Closed / Disposed')}
                    >
                      {getPanelText('closedOnly', currentLocale)}
                    </button>
                  )}
                </div>
              </div>

              {/* 3. Redesigned Luxury Case Cards Grid */}
              {filteredCases.length === 0 ? (
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: '20px',
                  border: '1.5px solid #F1E9DB',
                  padding: '48px 24px',
                  textAlign: 'center',
                  boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)'
                }}>
                  <Briefcase size={42} color="#D4AF37" style={{ margin: '0 auto 12px' }} />
                  <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: '0 0 6px 0' }}>
                    {getPanelText('noMattersFound', currentLocale)}
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '400px', margin: '0 auto 18px' }}>
                    {getPanelText('noMattersDesc', currentLocale)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCasesStatusFilter('All Matters');
                      setCasesSearchQuery('');
                      setSelectedMenu('cases-my');
                    }}
                    style={{
                      padding: '9px 18px',
                      borderRadius: '10px',
                      backgroundColor: '#0A192F',
                      color: '#FFFFFF',
                      fontSize: '13px',
                      fontWeight: 600,
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {getPanelText('resetFilters', currentLocale)}
                  </button>
                </div>
              ) : (
                <div className="cases-cards-grid">
                  {filteredCases.map((caseItem) => (
                    <div
                      key={caseItem.id}
                      className="case-card luxury-case-card"
                      onClick={() => setSelectedCaseDetail(caseItem)}
                    >
                      {/* Top Category & Status Badge */}
                      <div className="case-card-header">
                        <span className="case-badge-matter" title={caseItem.matterType}>
                          <Scale size={12} color="#D4AF37" />
                          <span>{translateMatterType(caseItem.matterType, currentLocale)}</span>
                        </span>
                        <span className={`case-badge-status ${caseItem.statusType || 'pending'}`}>
                          <span className="status-indicator-dot" />
                          <span>{translateCaseStatus(caseItem.status, currentLocale)}</span>
                        </span>
                      </div>

                      {/* Case Number & Monospace CNR Pill */}
                      <div className="case-number-row">
                        <h3 className="case-number-heading">{caseItem.caseNumber}</h3>
                        {caseItem.cnrNumber && caseItem.cnrNumber !== 'PENDING-FILING' ? (
                          <span className="case-cnr-pill" title="Case Nature Record">
                            CNR: {caseItem.cnrNumber}
                          </span>
                        ) : (
                          <span className="case-cnr-pill" style={{ background: '#FEF3C7', color: '#92400E', border: '1px dashed #F59E0B', fontSize: '11px', padding: '2px 8px' }} title="CNR will be assigned after court filing">
                            CNR: Pending Filing
                          </span>
                        )}
                      </div>

                      {/* Case Title / Parties Name */}
                      <h4 className="case-parties-name" title={caseItem.parties}>
                        {caseItem.parties}
                      </h4>

                      {/* Court Name with Gold Icon */}
                      <div className="case-meta-row">
                        <Building2 size={14} color="#D4AF37" className="case-meta-icon" />
                        <span className="case-court-name">{caseItem.court}</span>
                      </div>

                      {/* Client Info */}
                      {caseItem.client && (
                        <div className="case-meta-row client-row">
                          <User size={13} color="#64748B" className="case-meta-icon" />
                          <span className="case-client-name">
                            {getPanelText('clientLabel', currentLocale)} <strong>{caseItem.client}</strong>
                          </span>
                        </div>
                      )}

                      {/* Stage Pill */}
                      {caseItem.stage && (
                        <div className="case-stage-pill">
                          <Gavel size={12} color="#8A99AD" />
                          <span>{caseItem.stage}</span>
                        </div>
                      )}

                      {/* Footer Row: Next Hearing & View Details Link */}
                      <div className="case-card-footer-row">
                        <div className={`case-footer-hearing ${caseItem.statusType || ''}`}>
                          <CalendarIcon
                            size={14}
                            color={caseItem.status === 'Disposed' || caseItem.nextHearingDate === 'Concluded' ? '#64748B' : '#E11D48'}
                          />
                          <span>
                            {caseItem.status === 'Disposed' || caseItem.nextHearingDate === 'Concluded'
                              ? getPanelText('disposedConcluded', currentLocale)
                              : `${getPanelText('nextHearing', currentLocale)} ${caseItem.nextHearingDate}`}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            type="button"
                            className="case-chat-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              const clientName = caseItem.client || caseItem.clientName || 'Sunil Patil';
                              const clientEmail = caseItem.clientEmail || 'sunil.patil@vardhaman.in';
                              const clientUid = caseItem.clientId || caseItem.clientUid || 'usr_client_demo';
                              handleOpenClientChat(clientName, clientEmail, clientUid, caseItem.caseNumber);
                            }}
                            style={{
                              backgroundColor: 'rgba(212, 175, 55, 0.12)',
                              border: '1px solid rgba(212, 175, 55, 0.4)',
                              color: '#0A192F',
                              borderRadius: '6px',
                              padding: '3px 8px',
                              fontSize: '11px',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                            title={`Chat with ${caseItem.client || 'Client'}`}
                          >
                            <MessageSquare size={12} color="#D4AF37" />
                            <span>Chat</span>
                          </button>
                          <div className="case-view-link">
                            <span>{getPanelText('details', currentLocale)}</span>
                            <ChevronRight size={15} color="#D4AF37" strokeWidth={2.4} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : selectedMenu === 'documents' || selectedMenu.startsWith('documents') || selectedMenu.startsWith('docs-') ? (
          /* ========================================================= */
          /* ENCRYPTED LEGAL VAULT / DOCUMENTS PANEL (Screenshots 2 & 3) */
          /* ========================================================= */
          <div className="vault-view-root">
            {/* 1. Header Bar */}
            <div className="vault-top-header">
              <div className="vault-top-header-left">
                <button
                  type="button"
                  className="vault-back-btn"
                  onClick={() => {
                    setSelectedMenu('dashboard');
                    navigate('/dashboard');
                  }}
                  title="Back to Dashboard"
                  aria-label="Back to Dashboard"
                >
                  <ArrowLeft size={18} />
                </button>
                <h1 className="vault-page-title" style={{ color: '#F3E5AB' }}>
                  {getPanelText('encryptedLegalVault', currentLocale)}
                </h1>
              </div>

              <div className="vault-top-header-right">
                <button
                  type="button"
                  className="vault-cloud-btn"
                  onClick={() => showToast('☁️ Legal Vault synced with cloud backup.')}
                  title="Sync Legal Vault"
                  aria-label="Sync Legal Vault"
                >
                  <Cloud size={18} />
                </button>
                <button
                  type="button"
                  className="vault-header-upload-btn"
                  onClick={() => setShowUploadDocModal(true)}
                >
                  <Plus size={16} strokeWidth={2.6} />
                  <span>{getPanelText('uploadDocument', currentLocale)}</span>
                </button>
              </div>
            </div>

            {/* 2. Main Content Body */}
            <div className="vault-body-container">
              {/* Search Bar */}
              <div className="vault-search-container">
                <div className="vault-search-bar">
                  <Search size={18} color="#64748B" />
                  <input
                    type="text"
                    className="vault-search-input"
                    placeholder={getPanelText('searchDocsPlaceholder', currentLocale)}
                    value={docsSearchQuery}
                    onChange={(e) => setDocsSearchQuery(e.target.value)}
                  />
                  {docsSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setDocsSearchQuery('')}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0 }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Pills Row */}
              <div className="vault-filter-pills-row">
                {['All Files', 'Case Documents', 'Court Documents', 'Legal Notices', 'Identity Documents', 'Agreements'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`vault-filter-pill-btn ${docsCategoryFilter === cat ? 'active' : ''}`}
                    onClick={() => setDocsCategoryFilter(cat)}
                  >
                    {docsCategoryFilter === cat && <Check size={14} strokeWidth={2.6} />}
                    <span>{translateDocCategory(cat, currentLocale)}</span>
                  </button>
                ))}
              </div>

              {/* Documents List */}
              <div className="vault-documents-list">
                {filteredDocuments.length === 0 ? (
                  <div style={{
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    border: '1.5px dashed #CBD5E1',
                    padding: '48px 24px',
                    textAlign: 'center',
                    boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)'
                  }}>
                    <Folder size={42} color="#D4AF37" style={{ margin: '0 auto 12px' }} />
                    <div style={{ fontWeight: 700, fontSize: '16px', color: '#0A192F', marginBottom: '6px' }}>
                      {getPanelText('noDocsFound', currentLocale)}
                    </div>
                    <div style={{ fontSize: '13px', color: '#64748B', maxWidth: '380px', margin: '0 auto 18px' }}>
                      {docsSearchQuery
                        ? `No documents matching "${docsSearchQuery}" in ${translateDocCategory(docsCategoryFilter, currentLocale)}.`
                        : getPanelText('noDocsDesc', currentLocale)}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDocsCategoryFilter('All Files');
                        setDocsSearchQuery('');
                      }}
                      style={{
                        padding: '9px 18px',
                        borderRadius: '10px',
                        backgroundColor: '#0A192F',
                        color: '#FFFFFF',
                        fontSize: '13px',
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {getPanelText('allFiles', currentLocale)}
                    </button>
                  </div>
                ) : (
                  filteredDocuments.map((doc) => (
                    <div key={doc.id} className="vault-doc-card">
                      <div
                        className="vault-doc-left"
                        onClick={() => setSelectedDocForPreview(doc)}
                      >
                        {/* PDF, Image, or Doc Badge */}
                        <div className={`vault-doc-icon-badge ${doc.type === 'pdf' ? 'pdf' : doc.type === 'image' ? 'image' : 'doc'}`}>
                          {doc.type === 'pdf' ? (
                            <FileText size={22} color="#DC2626" strokeWidth={2.2} />
                          ) : doc.type === 'image' ? (
                            <ImageIcon size={22} color="#2563EB" strokeWidth={2.2} />
                          ) : (
                            <FileText size={22} color="#D97706" strokeWidth={2.2} />
                          )}
                          <span className="vault-badge-text">
                            {doc.type === 'pdf' ? 'PDF' : doc.type === 'image' ? 'IMG' : 'DOC'}
                          </span>
                        </div>

                        {/* Document Information */}
                        <div className="vault-doc-info">
                          <h3 className="vault-doc-title" title={doc.title}>
                            {doc.title}
                          </h3>
                          <div className="vault-doc-meta">
                            <span className="vault-meta-category">{translateDocCategory(doc.category, currentLocale)}</span>
                            <span className="vault-meta-dot">•</span>
                            <span className="vault-meta-size">{doc.size}</span>
                            <span className="vault-meta-dot">•</span>
                            <span className="vault-doc-lock-icon" title="Hardware-accelerated AES-256 GCM Encrypted">
                              <Lock size={12} color="#B45309" strokeWidth={2.4} />
                              <span>AES-256</span>
                            </span>
                            {doc.caseNumber && (
                              <>
                                <span className="vault-meta-dot case-dot">•</span>
                                <div className="vault-doc-case">
                                  <span className="vault-case-label">Case:</span>
                                  <strong>{doc.caseNumber}</strong>
                                </div>
                              </>
                            )}
                            {(doc.isLegalNotice || doc.category?.includes('Notice')) ? (
                              <>
                                <span className="vault-meta-dot">•</span>
                                {(() => {
                                  const sStatus = nyaySetuDataService.getNoticeSharingStatus(doc);
                                  const badgeColors = sStatus === 'Delivered'
                                    ? { bg: '#DBEAFE', color: '#1D4ED8' }
                                    : sStatus === 'Shared'
                                    ? { bg: '#DCFCE7', color: '#15803D' }
                                    : { bg: '#FEF3C7', color: '#B45309' };
                                  return (
                                    <span
                                      className="vault-doc-status-badge"
                                      style={{ background: badgeColors.bg, color: badgeColors.color, fontWeight: 700 }}
                                    >
                                      {sStatus}
                                    </span>
                                  );
                                })()}
                              </>
                            ) : doc.status && (
                              <>
                                <span className="vault-meta-dot">•</span>
                                <span className={`vault-doc-status-badge ${doc.status === 'Reviewed' ? 'reviewed' : doc.status === 'Correction Required' ? 'correction' : 'pending'}`}>
                                  {doc.status}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Document 3-Dots Action Menu */}
                      <div className="vault-doc-actions">
                        {(doc.isLegalNotice || doc.category?.includes('Notice')) && !nyaySetuDataService.isNoticeSharedWithClient(doc) && (
                          <button
                            type="button"
                            className="client-btn-primary"
                            style={{
                              padding: '6px 11px',
                              fontSize: '0.78rem',
                              background: '#059669',
                              borderColor: '#059669',
                              color: '#FFFFFF',
                              marginRight: '8px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSendNoticeToClient(doc);
                            }}
                          >
                            <Send size={13} /> Share with Client
                          </button>
                        )}
                        <button
                          type="button"
                          className="vault-doc-menu-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDocMenuId(activeDocMenuId === doc.id ? null : doc.id);
                          }}
                          aria-label="Document options"
                        >
                          <MoreVertical size={18} />
                        </button>

                        {activeDocMenuId === doc.id && (
                          <div className="vault-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="vault-dropdown-item"
                              onClick={() => {
                                setSelectedDocForPreview(doc);
                                setActiveDocMenuId(null);
                              }}
                            >
                              <Eye size={15} color="#1B3B6F" />
                              <span>{getPanelText('previewDoc', currentLocale)}</span>
                            </button>
                            <button
                              type="button"
                              className="vault-dropdown-item"
                              onClick={() => handleDownloadDocument(doc)}
                            >
                              <Download size={15} color="#15803D" />
                              <span>{getPanelText('downloadDoc', currentLocale)}</span>
                            </button>
                            <button
                              type="button"
                              className="vault-dropdown-item"
                              onClick={async () => {
                                setActiveDocMenuId(null);
                                await nyaySetuDataService.updateDocumentStatus(doc.id, 'Reviewed', 'Document reviewed and approved by advocate.');
                                showToast(`✅ "${doc.title}" marked as Reviewed.`);
                              }}
                            >
                              <CheckCircle2 size={15} color="#15803D" />
                              <span>Mark as Reviewed</span>
                            </button>
                            <button
                              type="button"
                              className="vault-dropdown-item"
                              onClick={async () => {
                                setActiveDocMenuId(null);
                                const reason = window.prompt('Specify required correction for client:', 'Please upload a clearer or certified copy.');
                                if (reason) {
                                  await nyaySetuDataService.updateDocumentStatus(doc.id, 'Correction Required', reason);
                                  showToast(`⚠️ Correction requested for "${doc.title}".`);
                                }
                              }}
                            >
                              <AlertCircle size={15} color="#D97706" />
                              <span>Request Correction</span>
                            </button>
                            <button
                              type="button"
                              className="vault-dropdown-item delete"
                              onClick={() => {
                                setActiveDocMenuId(null);
                                setDocToDelete(doc);
                              }}
                            >
                              <Trash2 size={15} color="#DC2626" />
                              <span>{getPanelText('deleteDoc', currentLocale)}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : selectedMenu === 'add-case' ? (
          /* ========================================================= */
          /* REGISTER NEW CASE VIEW                                    */
          /* ========================================================= */
          <RegisterNewCaseView
            currentUser={user}
            initialConsultation={selectedConsultationForNewCase}
            onBack={() => {
              setSelectedConsultationForNewCase(null);
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            onViewMyCases={(newCase) => {
              setSelectedConsultationForNewCase(null);
              setSelectedMenu('cases-my');
              navigate('/cases');
            }}
            onBackToDashboard={() => {
              setSelectedConsultationForNewCase(null);
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            onSaveCase={async (caseFormData) => {
              const advocateEmail = user?.email || '';
              const advocateId = user?.uid || user?.id || '';
              const advocateUid = user?.uid || user?.id || '';
              const advocateName = user?.name || (user?.email?.toLowerCase().includes('shinde') ? 'Adv. Vikramaditya Shinde' : 'Adv. Rajeshwar Rao');

              const internalCaseId = caseFormData.internalCaseId || `NS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
              const caseNumber = caseFormData.caseNumber?.trim() || internalCaseId;
              const cnrNumber = caseFormData.cnrNumber?.trim()?.toUpperCase() || 'PENDING-FILING';
              const status = caseFormData.caseStatus || 'Draft / Preparation';
              const isDraft = status.toLowerCase().includes('draft') || status.toLowerCase().includes('prep');
              const statusType = isDraft
                ? 'draft'
                : status.toLowerCase().includes('sched')
                ? 'scheduled'
                : status.toLowerCase().includes('pend')
                ? 'pending'
                : status.toLowerCase().includes('dispos') || status.toLowerCase().includes('judg')
                ? 'disposed'
                : 'filed';

              const clientUid = caseFormData.clientUid || caseFormData.citizenId || caseFormData.clientId || caseFormData.citizenUid || null;

              const createdCase = {
                id: caseFormData.id || `case-${Date.now()}`,
                internalCaseId,
                caseNumber,
                cnrNumber,
                matterType: caseFormData.caseType,
                caseType: caseFormData.caseType,
                status,
                statusType,
                isDraft,
                parties: `${caseFormData.clientName.trim()} v. ${caseFormData.opponentName.trim()}`,
                court: caseFormData.designatedCourt,
                client: caseFormData.clientName.trim(),
                clientName: caseFormData.clientName.trim(),
                clientEmail: (caseFormData.clientEmail || '').toLowerCase().trim(),
                clientUid,
                clientId: clientUid,
                citizenId: clientUid,
                citizenUid: clientUid,
                clientMobile: caseFormData.clientContact,
                opponentName: caseFormData.opponentName.trim(),
                opponentAdvocate: (caseFormData.opponentAdvocate || '').trim(),
                nextHearingDate: caseFormData.nextHearingDate?.trim() || (isDraft ? 'Pending / TBD' : '10 Dec 2026'),
                filingDate: caseFormData.filingDate?.trim() || (isDraft ? 'Pending Court Filing' : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })),
                stage: isDraft ? 'Drafting & Client Verification' : 'Initial Scrutiny & Summons',
                acts: caseFormData.actsAndSections || 'BNS 2023, BNSS 2023',
                actsAndSections: (caseFormData.actsAndSections || '').split(',').map((s) => s.trim()).filter(Boolean),
                description: caseFormData.matterBrief,
                notes: caseFormData.confidentialNotes,
                confidentialNotes: caseFormData.confidentialNotes,
                advocateName: advocateName,
                advocateEmail: advocateEmail,
                advocateId: advocateId,
                advocateUid: advocateUid,
                consultationId: caseFormData.consultationId || null,
                citizenConfirmed: true,
              };

              setCasesList((prev) => [
                createdCase,
                ...prev.filter((c) => c.id !== createdCase.id && (!createdCase.internalCaseId || c.internalCaseId !== createdCase.internalCaseId) && (!createdCase.caseNumber || c.caseNumber !== createdCase.caseNumber))
              ]);
              await nyaySetuDataService.saveCase(createdCase);

              // Workflow Step 5: Enable Client role for the Citizen account
              if (createdCase.clientEmail) {
                await nyaySetuDataService.enableClientRoleForCitizen(createdCase.clientEmail, createdCase.clientName, createdCase);
                if (enableRoleForUser) {
                  await enableRoleForUser(createdCase.clientId || createdCase.clientEmail, 'CLIENT');
                }
              }

              // Workflow Step 7: Link consultation to this case
              if (caseFormData.consultationId) {
                await nyaySetuDataService.linkConsultationToCase(caseFormData.consultationId, createdCase);
              }

              setSelectedConsultationForNewCase(null);
              return createdCase;
            }}
            showToast={showToast}
          />
        ) : selectedMenu === 'profile' || selectedMenu.startsWith('profile') ? (
          /* ========================================================= */
          /* REDESIGNED PROFILE VIEW (Full Desktop & Mobile, Localized)*/
          /* ========================================================= */
          <ProfileRedesignedView
            user={user}
            role={selectedPersona}
            updateUserProfile={updateUserProfile}
            onBackToDashboard={() => {
              const target = selectedPersona === 'admin' ? 'admin-dashboard' : (selectedPersona === 'client' ? 'client-dashboard' : (selectedPersona === 'citizen' ? 'citizen-dashboard' : 'dashboard'));
              setSelectedMenu(target);
              navigate(selectedPersona === 'admin' ? '/admin' : '/dashboard');
            }}
            onRoleSwitch={(newRole) => {
              if (handleRoleSwitch) handleRoleSwitch(newRole);
            }}
            onOpenLanguageModal={() => setShowLanguageModal(true)}
            onOpenNotificationModal={() => setShowNotificationModal(true)}
            onOpenTermsModal={() => setShowTermsModal(true)}
            showToast={showToast}
          />
        ) : selectedMenu === 'calendar' || selectedMenu.startsWith('calendar') || selectedMenu === 'consultation' || selectedMenu.startsWith('consultation') ? (
          /* ========================================================= */
          /* APPOINTMENTS & CONSULTATIONS (Exact Match to Screenshot 2)*/
          /* ========================================================= */
          <div className="consultation-view-root">
            {/* 1. Header Bar */}
            <div className="consultation-top-header">
              <div className="consultation-top-header-left">
                <button
                  type="button"
                  className="consultation-back-btn"
                  onClick={() => {
                    setSelectedMenu('dashboard');
                    navigate('/dashboard');
                  }}
                  title={t('backToDashboard', 'Back to Dashboard')}
                  aria-label={t('backToDashboard', 'Back to Dashboard')}
                >
                  <ArrowLeft size={18} />
                </button>
                <h1 className="consultation-page-title">
                  {selectedMenu === 'consultation' || selectedMenu.startsWith('consultation')
                    ? t('manageConsultations', 'Manage Consultation Requests')
                    : t('appointmentsAndConsultations', 'Appointments & Calendar')}
                </h1>
              </div>

              <div className="consultation-top-header-right">
                <button
                  type="button"
                  className="consultation-header-book-btn"
                  onClick={() => setShowBookAppointmentModal(true)}
                  title="Schedule New Consultation"
                >
                  <Plus size={16} strokeWidth={2.6} />
                  <span>{t('bookConsultation', 'Book Consultation')}</span>
                </button>
              </div>
            </div>

            {/* 2. Sub-Navigation Tabs Row & Main Content */}
            <div className="consultation-body-container">
              <div className="consultation-tabs-row">
                <button
                  type="button"
                  className={`consultation-tab-pill ${selectedMenu === 'calendar' || selectedMenu === 'calendar-appointments' || selectedMenu === 'consultation' || selectedMenu === 'consultation-appointments' ? 'active' : ''}`}
                  onClick={() => setSelectedMenu(selectedMenu.startsWith('consultation') ? 'consultation-appointments' : 'calendar-appointments')}
                >
                  <Phone size={14} />
                  <span>
                    {selectedMenu.startsWith('consultation')
                      ? t('manageConsultations', 'Incoming & All Consultations')
                      : t('appointmentsAndConsultations', 'Appointments & Consultations')}
                  </span>
                </button>
                <button
                  type="button"
                  className={`consultation-tab-pill ${selectedMenu === 'calendar-book' || selectedMenu === 'consultation-book' ? 'active' : ''}`}
                  onClick={() => setSelectedMenu(selectedMenu.startsWith('consultation') ? 'consultation-book' : 'calendar-book')}
                >
                  <CalendarIcon size={14} />
                  <span>{t('bookConsultation', 'Book Consultation')}</span>
                </button>
                <button
                  type="button"
                  className={`consultation-tab-pill ${selectedMenu === 'calendar-history' || selectedMenu === 'consultation-history' ? 'active' : ''}`}
                  onClick={() => setSelectedMenu(selectedMenu.startsWith('consultation') ? 'consultation-history' : 'calendar-history')}
                >
                  <CheckCircle2 size={14} />
                  <span>{t('consultationHistory', 'Consultation History')}</span>
                </button>
              </div>

              {selectedMenu === 'consultation-book' || selectedMenu === 'calendar-book' ? (
                /* ========================================================= */
                /* BOOK CONSULTATION SECTION (PREMIUM REDESIGN)              */
                /* ========================================================= */
                <div className="schedule-consultation-card">
                  {/* Header & Meta */}
                  <div className="schedule-consultation-header">
                    <div className="schedule-consultation-header-left">
                      <div className="schedule-consultation-icon-box">
                        <CalendarIcon size={24} strokeWidth={2.4} />
                      </div>
                      <div>
                        <h2 className="schedule-consultation-title">
                          Schedule New Consultation
                        </h2>
                        <p className="schedule-consultation-subtitle">
                          Select your preferred legal counsel, consultation format, and date to reserve a privileged session.
                        </p>
                      </div>
                    </div>
                    <div className="schedule-consultation-privilege-badge">
                      <Shield size={14} color="#D4AF37" />
                      <span>Privileged Advisory • Sec 126 BSA</span>
                    </div>
                  </div>

                  <form onSubmit={handleScheduleConsultationForm}>
                    {/* SECTION 1: Advocate Selection */}
                    <div className="schedule-consultation-section">
                      <div className="schedule-consultation-section-title">
                        <span>1. Designated Legal Counsel</span>
                        <span style={{ fontSize: '11.5px', color: '#15803D', fontWeight: 700, textTransform: 'none' }}>
                          ✓ Bar Council Verified
                        </span>
                      </div>
                      <div className="schedule-consultation-field">
                        <label className="schedule-consultation-label">
                          Select Advocate <span className="schedule-consultation-label-req">*</span>
                        </label>
                        <select
                          className="schedule-consultation-select"
                          value={bookAdvocate}
                          onChange={(e) => setBookAdvocate(e.target.value)}
                          required
                        >
                          {consultationAdvocatesList.length === 0 ? (
                            <option value="">No registered advocates available</option>
                          ) : (
                            consultationAdvocatesList.map((adv) => {
                              const optValue = adv.uid || adv.id || adv.name;
                              const subInfo = [adv.court || adv.specialization || 'Verified Counsel', adv.fee].filter(Boolean).join(' • ');
                              return (
                                <option key={optValue} value={optValue}>
                                  {adv.name}{subInfo ? ` (${subInfo})` : ''}
                                </option>
                              );
                            })
                          )}
                        </select>
                      </div>
                    </div>

                    {/* SECTION 2: Consultation Format (Option Cards) */}
                    <div className="schedule-consultation-section">
                      <div className="schedule-consultation-section-title">
                        <span>2. Consultation Format & Mode</span>
                        <span style={{ fontSize: '11.5px', color: '#B45309', fontWeight: 700, textTransform: 'none' }}>
                          Select Preferred Option
                        </span>
                      </div>
                      <div className="consultation-type-cards-grid">
                        <div
                          className={`consultation-type-option-card ${bookType === 'Audio Consultation' ? 'active' : ''}`}
                          onClick={() => setBookType('Audio Consultation')}
                          role="button"
                          tabIndex={0}
                        >
                          <div className="consultation-type-option-top">
                            <div className="consultation-type-option-icon">
                              <Phone size={19} />
                            </div>
                            <div className="consultation-type-option-radio">
                              {bookType === 'Audio Consultation' && <div className="consultation-type-option-radio-dot" />}
                            </div>
                          </div>
                          <div>
                            <div className="consultation-type-option-name">Audio Consultation</div>
                            <div className="consultation-type-option-fee">30 Mins Advisory • ₹1,500</div>
                            <p className="consultation-type-option-desc">
                              Direct telephonic legal advisory regarding rights, remedies, and initial strategy.
                            </p>
                          </div>
                        </div>

                        <div
                          className={`consultation-type-option-card ${bookType === 'In-Person Consultation' ? 'active' : ''}`}
                          onClick={() => setBookType('In-Person Consultation')}
                          role="button"
                          tabIndex={0}
                        >
                          <div className="consultation-type-option-top">
                            <div className="consultation-type-option-icon">
                              <Scale size={19} />
                            </div>
                            <div className="consultation-type-option-radio">
                              {bookType === 'In-Person Consultation' && <div className="consultation-type-option-radio-dot" />}
                            </div>
                          </div>
                          <div>
                            <div className="consultation-type-option-name">In-Person Consultation</div>
                            <div className="consultation-type-option-fee">60 Mins Conference • ₹3,500</div>
                            <p className="consultation-type-option-desc">
                              Face-to-face conference at Advocate chambers or District / High Court premises.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 3: Schedule Timing & Case Details */}
                    <div className="schedule-consultation-section">
                      <div className="schedule-consultation-section-title">
                        <span>3. Session Schedule & Matter Record</span>
                      </div>
                      <div className="schedule-consultation-grid-2">
                        <div className="schedule-consultation-field">
                          <label className="schedule-consultation-label">
                            Date <span className="schedule-consultation-label-req">*</span>
                          </label>
                          <input
                            type="date"
                            className="schedule-consultation-input"
                            value={bookDate}
                            min={new Date().toISOString().split('T')[0]}
                            onChange={(e) => setBookDate(e.target.value)}
                            required
                          />
                        </div>
                        <div className="schedule-consultation-field">
                          <label className="schedule-consultation-label">
                            Time Slot <span className="schedule-consultation-label-req">*</span>
                          </label>
                          <select
                            className="schedule-consultation-select"
                            value={bookSlot}
                            onChange={(e) => setBookSlot(e.target.value)}
                          >
                            <option value="10:00 AM - 10:45 AM">10:00 AM - 10:45 AM (Morning Slot)</option>
                            <option value="11:00 AM - 11:45 AM">11:00 AM - 11:45 AM (Morning Slot)</option>
                            <option value="02:30 PM - 03:15 PM">02:30 PM - 03:15 PM (Afternoon Slot)</option>
                            <option value="04:00 PM - 04:45 PM">04:00 PM - 04:45 PM (Evening Slot)</option>
                            <option value="06:00 PM - 06:45 PM">06:00 PM - 06:45 PM (Evening Slot)</option>
                          </select>
                        </div>
                      </div>

                      <div className="schedule-consultation-field">
                        <label className="schedule-consultation-label">
                          Associated Court Matter / Case Number
                        </label>
                        <input
                          type="text"
                          className="schedule-consultation-input"
                          placeholder="e.g. CS/1402/2023 or SLP/1942/2026 (Optional)"
                          value={bookCaseNumber}
                          onChange={(e) => setBookCaseNumber(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* SECTION 4: Brief & Objectives */}
                    <div className="schedule-consultation-section">
                      <div className="schedule-consultation-section-title">
                        <span>4. Consultation Brief & Objectives</span>
                      </div>
                      <div className="schedule-consultation-field">
                        <label className="schedule-consultation-label">
                          Consultation Brief & Objectives
                        </label>
                        <textarea
                          className="schedule-consultation-textarea"
                          rows={4}
                          placeholder="Describe the legal issue or questions for the advocate..."
                          value={bookNotes}
                          onChange={(e) => setBookNotes(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* SECTION 5: Fee Summary Box */}
                    <div className="schedule-consultation-fee-box">
                      <div className="schedule-consultation-fee-left">
                        <span className="schedule-consultation-fee-label">
                          Total Consultation Fee
                        </span>
                        <div className="schedule-consultation-fee-amount">
                          <span>{bookAdvocate.includes('Sundaram') ? '₹4,000' : '₹2,500'}</span>
                          <span className="schedule-consultation-fee-sub">(Prepaid via Portal)</span>
                        </div>
                      </div>
                      <div className="schedule-consultation-verified-badge">
                        <CheckCircle2 size={16} color="#15803D" strokeWidth={2.4} />
                        <span>Bar Verified</span>
                      </div>
                    </div>

                    {/* SECTION 6: Action Buttons */}
                    <div className="schedule-consultation-actions">
                      <button
                        type="button"
                        className="schedule-consultation-btn-cancel"
                        onClick={() => setSelectedMenu('consultation-appointments')}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="schedule-consultation-btn-submit"
                      >
                        <CheckCircle2 size={18} color="#D4AF37" strokeWidth={2.4} />
                        <span>Confirm & Schedule</span>
                      </button>
                    </div>
                  </form>
                </div>
              ) : selectedMenu === 'consultation-history' || selectedMenu === 'calendar-history' ? (
                /* ========================================================= */
                /* CONSULTATION HISTORY SECTION                              */
                /* ========================================================= */
                <div className="consultation-cards-list">
                  {consultationsError ? (
                    <div className="consultation-empty-card">
                      <AlertCircle size={40} color="#DC2626" style={{ margin: '0 auto 12px' }} />
                      <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: '0 0 6px 0' }}>
                        Unable to Load Consultation History
                      </h3>
                      <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '420px', margin: '0 auto 16px' }}>
                        {consultationsError}
                      </p>
                      <button
                        type="button"
                        className="consultation-empty-btn primary"
                        onClick={() => refreshConsultationsFromService()}
                      >
                        Retry Loading
                      </button>
                    </div>
                  ) : isLoadingConsultations && consultationHistoryList.length === 0 ? (
                    <div className="consultation-empty-card">
                      <Clock size={38} color="#D4AF37" style={{ margin: '0 auto 12px' }} />
                      <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0A192F', margin: '0 0 6px 0' }}>
                        Loading Consultation History...
                      </h3>
                      <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '380px', margin: '0 auto' }}>
                        Fetching your processed consultation records from Firebase Firestore.
                      </p>
                    </div>
                  ) : consultationHistoryList.length === 0 ? (
                    <div className="consultation-empty-card">
                      <CheckCircle2 size={42} color="#D4AF37" style={{ margin: '0 auto 12px' }} />
                      <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: '0 0 6px 0' }}>
                        No consultation history available yet.
                      </h3>
                      <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '400px', margin: '0 auto 18px' }}>
                        Approved, rejected, completed, and cancelled consultation requests for your account will appear here.
                      </p>
                      <button
                        type="button"
                        className="consultation-empty-btn primary"
                        onClick={() => setSelectedMenu(selectedMenu.startsWith('calendar') ? 'calendar-appointments' : 'consultation-appointments')}
                      >
                        View Incoming &amp; All Consultations
                      </button>
                    </div>
                  ) : (
                    consultationHistoryList.map((hist) => {
                      const statusLower = String(hist.status || '').toLowerCase();
                      const statusBadgeClass = statusLower === 'approved'
                        ? 'approved'
                        : (statusLower === 'rejected' || statusLower === 'cancelled')
                        ? 'rejected'
                        : statusLower.includes('case')
                        ? 'converted'
                        : 'completed';
                      return (
                        <div
                          key={hist.id}
                          className="consultation-card"
                          onClick={() => setSelectedAppointmentForDetails(hist)}
                          title="Click to view full consultation record"
                        >
                          <div className="consultation-badge-row">
                            <div className="consultation-type-badge-wrap">
                              <span className="consultation-type-badge">
                                {hist.modeCategory === 'Offline' || hist.type?.includes('Person') ? (
                                  <Scale size={12} color="#0A192F" />
                                ) : (
                                  <Phone size={12} color="#0A192F" />
                                )}
                                <span>{hist.modeDisplay || hist.type}</span>
                              </span>
                              {hist.caseNo && (
                                <span className="consultation-case-chip">
                                  Case: {hist.caseNo}
                                </span>
                              )}
                            </div>
                            <span className={`consultation-status-badge ${statusBadgeClass}`}>
                              <span className="consultation-status-dot" />
                              <span>{hist.status}</span>
                            </span>
                          </div>

                          <div className="consultation-advocate-row">
                            <div className="consultation-advocate-avatar" title={hist.clientName}>
                              {getAdvocateInitials(hist.clientName || 'Client')}
                            </div>
                            <div className="consultation-advocate-info">
                              <div className="consultation-advocate-name-row">
                                <h3 className="consultation-advocate-name">{hist.clientName || 'Litigant Client'}</h3>
                              </div>
                              <div className="consultation-advocate-subtext">
                                <span className="consultation-enrol-text">{hist.requesterRole || 'Citizen / Client'}</span>
                                {(hist.clientMobile || hist.clientEmail) && (
                                  <span className="consultation-court-text">
                                    • {hist.clientMobile || hist.clientEmail}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="consultation-datetime-row">
                            <CalendarIcon size={14} color="#B45309" />
                            <span>{hist.dateTime}{hist.duration ? ` • ${hist.duration}` : ''}</span>
                          </div>

                          <p className="consultation-desc">{hist.description}</p>

                          <div className="consultation-divider" />

                          <div className="consultation-footer-row">
                            <span className="consultation-fee">{hist.fee}</span>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="consultation-join-btn"
                                style={{ background: '#F8FAFC', color: '#0A192F', border: '1px solid #CBD5E1' }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  showToast(`📄 Summary for ${hist.clientName} (${hist.amount}) downloaded.`);
                                }}
                              >
                                <Download size={13} />
                                <span>Record</span>
                              </button>
                              <button
                                type="button"
                                className="consultation-join-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  showToast(`📝 Status (${hist.status}) Notes: "${hist.notes}"`);
                                }}
                              >
                                <FileText size={13} color="#D4AF37" />
                                <span>View Notes</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                /* ========================================================= */
                /* APPOINTMENTS & CONSULTATIONS (CALENDAR SECTION)           */
                /* Exact Match to Reference Screenshot 2 on Mobile           */
                /* Responsive, Professional Web Layout on Desktop & Tablet   */
                /* ========================================================= */
                <div>
                  {/* Interactive Date & Controls Bar */}
                  <div className="consultation-controls-bar">
                    {/* Search Bar */}
                    <div className="consultation-search-box">
                      <Search size={16} color="#64748B" />
                      <input
                        type="text"
                        className="consultation-search-input"
                        placeholder="Search by client, case, status, or topic..."
                        value={appointmentSearchQuery}
                        onChange={(e) => setAppointmentSearchQuery(e.target.value)}
                      />
                      {appointmentSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setAppointmentSearchQuery('')}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0 }}
                          aria-label="Clear Search"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>

                    {/* Filters Toolbar: Dates & Mode Pills */}
                    <div className="consultation-filters-wrap">
                      {/* Date Selection Strip */}
                      <div className="consultation-date-strip">
                        <button
                          type="button"
                          className={`consultation-date-pill ${selectedCalendarDate === 'All' ? 'active' : ''}`}
                          onClick={() => setSelectedCalendarDate('All')}
                        >
                          <span>All Consultations</span>
                          <span className="consultation-pill-count">{appointmentsList.length}</span>
                        </button>

                        <button
                          type="button"
                          className={`consultation-date-pill ${selectedCalendarDate === '2026-11-24' ? 'active' : ''}`}
                          onClick={() => setSelectedCalendarDate('2026-11-24')}
                        >
                          <CalendarIcon size={13} color={selectedCalendarDate === '2026-11-24' ? '#D4AF37' : '#B45309'} />
                          <span>Tue, 24 Nov (Today)</span>
                        </button>

                        <button
                          type="button"
                          className={`consultation-date-pill ${selectedCalendarDate === '2026-11-26' ? 'active' : ''}`}
                          onClick={() => setSelectedCalendarDate('2026-11-26')}
                        >
                          <CalendarIcon size={13} color={selectedCalendarDate === '2026-11-26' ? '#D4AF37' : '#B45309'} />
                          <span>Thu, 26 Nov</span>
                        </button>

                        {/* Interactive HTML5 Calendar Date Picker Pill */}
                        <div className={`consultation-picker-pill ${selectedCalendarDate !== 'All' && selectedCalendarDate !== '2026-11-24' && selectedCalendarDate !== '2026-11-26' ? 'active' : ''}`} title="Pick date from calendar">
                          <CalendarIcon size={14} color="#D4AF37" />
                          <label htmlFor="calendar-date-input" className="consultation-picker-label">
                            {selectedCalendarDate !== 'All' && selectedCalendarDate !== '2026-11-24' && selectedCalendarDate !== '2026-11-26'
                              ? new Date(selectedCalendarDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                              : 'Select Date 📅'}
                          </label>
                          <input
                            id="calendar-date-input"
                            type="date"
                            className="consultation-native-date-input"
                            value={selectedCalendarDate === 'All' ? '' : selectedCalendarDate}
                            onChange={(e) => setSelectedCalendarDate(e.target.value || 'All')}
                          />
                        </div>

                        {selectedCalendarDate !== 'All' && (
                          <button
                            type="button"
                            className="consultation-reset-date-btn"
                            onClick={() => setSelectedCalendarDate('All')}
                          >
                            <X size={13} />
                            <span>Show All</span>
                          </button>
                        )}
                      </div>

                      {/* Mode Filter Pills */}
                      <div className="consultation-type-filter-row">
                        {['All', 'Online', 'Offline', 'In-Person Consultation', 'Audio Consultation'].map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            className={`consultation-type-filter-btn ${appointmentFilter === mode ? 'active' : ''}`}
                            onClick={() => setAppointmentFilter(mode)}
                          >
                            {mode === 'In-Person Consultation' || mode === 'Offline' ? (
                              <Scale size={13} />
                            ) : mode === 'Audio Consultation' || mode === 'Online' ? (
                              <Phone size={13} />
                            ) : null}
                            <span>{mode === 'All' ? 'All Modes' : mode}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Incoming Consultation Requests Section for Advocate (Consultation Panel only) */}
                  {(selectedMenu === 'consultation' || selectedMenu.startsWith('consultation')) && incomingRequests && incomingRequests.length > 0 && (
                    <div style={{ background: '#FFFBEB', border: '1.5px solid #F59E0B', borderRadius: '14px', padding: '18px 20px', marginBottom: '22px', boxShadow: '0 2px 10px rgba(245, 158, 11, 0.12)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Phone size={20} color="#B45309" />
                          <h3 style={{ margin: 0, fontSize: '1.08rem', color: '#92400E', fontWeight: 800 }}>
                            Incoming Consultation Requests ({incomingRequests.length} Pending Acceptance)
                          </h3>
                        </div>
                        <span style={{ fontSize: '0.78rem', background: '#FDE68A', color: '#78350F', padding: '3px 10px', borderRadius: '12px', fontWeight: 800 }}>
                          Action Required
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {incomingRequests.map((req) => (
                          <div key={req.id} style={{ background: '#FFFFFF', border: '1px solid #FDE68A', borderRadius: '10px', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                <strong style={{ fontSize: '1.02rem', color: '#0A192F' }}>{req.clientName || 'Litigant'}</strong>
                                <span style={{ fontSize: '0.75rem', background: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: '4px', textTransform: 'capitalize', fontWeight: 700 }}>
                                  {req.requesterRole || 'Client'}
                                </span>
                                <span style={{ fontSize: '0.82rem', color: '#B45309', fontWeight: 800 }}>
                                  {req.fee || (req.mode === 'Audio Call' ? '₹1,500' : req.mode === 'In-Person Meeting' ? '₹3,500' : '₹2,500')}
                                </span>
                                {req.duration && (
                                  <span style={{ fontSize: '0.74rem', background: '#FEF3C7', color: '#92400E', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                                    ⏱️ {req.duration}
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.84rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                <span>📅 {req.dateTime}</span>
                                <span>• {req.mode}</span>
                                <span>• Contact: {req.clientMobile || req.clientEmail}</span>
                              </div>
                              {req.purpose && (
                                <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: '#334155', fontStyle: 'italic' }}>
                                  "{req.purpose}"
                                </p>
                              )}
                              {req.documentAttachment && (
                                <div style={{ marginTop: '8px', display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#F1F5F9', border: '1px solid #CBD5E1', padding: '5px 10px', borderRadius: '6px', fontSize: '0.8rem', color: '#1E293B' }}>
                                  <FileText size={14} color="#0284C7" />
                                  <span>Attached Document: <strong>{req.documentAttachment.name}</strong> ({req.documentAttachment.size ? (req.documentAttachment.size / 1024).toFixed(1) + ' KB' : 'Document'})</span>
                                  {req.documentAttachment.dataUrl && (
                                    <a
                                      href={req.documentAttachment.dataUrl}
                                      download={req.documentAttachment.name}
                                      style={{ color: '#0369A1', fontWeight: 700, marginLeft: '6px', textDecoration: 'underline' }}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      Download / View
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>

                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                onClick={() => handleRejectIncomingConsultation(req.id)}
                                style={{ background: '#FFFFFF', border: '1.5px solid #CBD5E1', color: '#64748B', borderRadius: '8px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                              >
                                Decline
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAcceptIncomingConsultation(req.id)}
                                style={{ background: '#0A192F', border: '1px solid #D4AF37', color: '#F3E5AB', borderRadius: '8px', padding: '8px 16px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                              >
                                <Check size={14} color="#D4AF37" /> Accept & Confirm Slot
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedConsultationForNewCase(req);
                                  setSelectedMenu('add-case');
                                  navigate('/add-case');
                                }}
                                style={{ background: '#F8FAFC', border: '1.5px solid #0A192F', color: '#0A192F', borderRadius: '8px', padding: '8px 14px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                                title="Create Court Case from this Consultation"
                              >
                                <Briefcase size={14} color="#0A192F" /> 📁 Create Case
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Consultation Cards List - Responsive Grid on Desktop */}
                  <div className="consultation-cards-list">
                    {consultationsError ? (
                      <div className="consultation-empty-card">
                        <AlertCircle size={42} color="#DC2626" style={{ margin: '0 auto 12px' }} />
                        <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: '0 0 6px 0' }}>
                          Unable to Load Consultations
                        </h3>
                        <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '400px', margin: '0 auto 18px' }}>
                          {consultationsError}
                        </p>
                        <button
                          type="button"
                          className="consultation-empty-btn primary"
                          onClick={() => refreshConsultationsFromService()}
                        >
                          Retry Loading
                        </button>
                      </div>
                    ) : isLoadingConsultations && filteredAppointments.length === 0 ? (
                      <div className="consultation-empty-card">
                        <Clock size={40} color="#D4AF37" style={{ margin: '0 auto 12px' }} />
                        <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: '0 0 6px 0' }}>
                          Loading Consultations...
                        </h3>
                        <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '380px', margin: '0 auto' }}>
                          Fetching consultation requests assigned to your account from Firebase Firestore.
                        </p>
                      </div>
                    ) : filteredAppointments.length === 0 ? (
                      <div className="consultation-empty-card">
                        <CalendarIcon size={44} color="#D4AF37" style={{ margin: '0 auto 12px' }} />
                        <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: '0 0 6px 0' }}>
                          {appointmentsList.length === 0 ? 'No Consultations Assigned Yet' : 'No Matching Consultations Found'}
                        </h3>
                        <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '380px', margin: '0 auto 18px' }}>
                          {selectedCalendarDate !== 'All'
                            ? `There are no consultations scheduled for ${new Date(selectedCalendarDate).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}.`
                            : appointmentsList.length === 0
                            ? 'New consultation requests booked with you by clients or citizens will appear here in real time.'
                            : 'No consultations match your search or filter.'}
                        </p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                          {appointmentsList.length > 0 && (
                            <button
                              type="button"
                              className="consultation-empty-btn primary"
                              onClick={() => {
                                setSelectedCalendarDate('All');
                                setAppointmentFilter('All');
                                setAppointmentSearchQuery('');
                              }}
                            >
                              View All Consultations
                            </button>
                          )}
                          <button
                            type="button"
                            className="consultation-empty-btn gold"
                            onClick={() => setShowBookAppointmentModal(true)}
                          >
                            + Book Consultation
                          </button>
                        </div>
                      </div>
                    ) : (
                      filteredAppointments.map((app) => {
                        const statusLower = String(app.status || '').toLowerCase();
                        const statusBadgeClass = statusLower === 'pending'
                          ? 'pending'
                          : statusLower === 'approved'
                          ? 'approved'
                          : (statusLower === 'rejected' || statusLower === 'cancelled')
                          ? 'rejected'
                          : statusLower.includes('case')
                          ? 'converted'
                          : 'completed';
                        return (
                          <div
                            key={app.id}
                            className="consultation-card"
                            onClick={() => setSelectedAppointmentForDetails(app)}
                            title="Click to view detailed consultation information"
                          >
                            {/* Top Badges Row */}
                            <div className="consultation-badge-row">
                              <div className="consultation-type-badge-wrap">
                                <span className="consultation-type-badge">
                                  {app.modeCategory === 'Offline' || app.type?.includes('Person') ? (
                                    <Scale size={13} strokeWidth={2.2} />
                                  ) : (
                                    <Phone size={13} strokeWidth={2.2} />
                                  )}
                                  <span>{app.modeDisplay || (app.type?.includes('Person') ? 'Offline • In-Person Consultation' : 'Online • Audio Consultation')}</span>
                                </span>
                                {app.caseNo && (
                                  <span className="consultation-case-chip">
                                    {t('caseNumberLabel', 'Case:')} {app.caseNo}
                                  </span>
                                )}
                              </div>
                              <span className={`consultation-status-badge ${statusBadgeClass}`}>
                                <span className="consultation-status-dot" />
                                <span>{app.status}</span>
                              </span>
                            </div>

                            {/* Citizen / Client Profile Row */}
                            <div className="consultation-advocate-row">
                              <div className="consultation-advocate-avatar" title={app.clientName || app.advocateName}>
                                {getAdvocateInitials(app.clientName || app.advocateName || 'Client')}
                              </div>
                              <div className="consultation-advocate-info">
                                <div className="consultation-advocate-name-row">
                                  <h3 className="consultation-advocate-name">{app.clientName || 'Litigant Client'}</h3>
                                  <span className="consultation-verified-badge" title="Verified Client / Citizen Request">
                                    <ShieldCheck size={14} color="#D4AF37" strokeWidth={2.4} />
                                  </span>
                                </div>
                                <div className="consultation-advocate-subtext">
                                  <span className="consultation-enrol-text">{app.requesterRole || 'Client'}</span>
                                  {(app.clientMobile || app.clientEmail) && (
                                    <span className="consultation-court-text" title={app.clientEmail || app.clientMobile}>
                                      • {app.clientMobile || app.clientEmail}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Scheduled Date & Time Slot Box */}
                            <div className="consultation-datetime-box">
                              <div className="consultation-datetime-left">
                                <CalendarIcon size={15} color="#D4AF37" strokeWidth={2.2} />
                                <span className="consultation-datetime-text">{app.dateTime}</span>
                              </div>
                              <span className="consultation-duration-chip">
                                <Clock size={12} strokeWidth={2.2} />
                                <span>{app.duration || '45 Mins'}</span>
                              </span>
                            </div>

                            {/* Subject / Description */}
                            <p className="consultation-desc">{app.description}</p>

                            {/* Card Divider */}
                            <div className="consultation-card-divider" />

                            {/* Footer Row (Fee and Action Buttons) */}
                            <div className="consultation-footer-row">
                              <div className="consultation-fee-badge-wrap">
                                <span className="consultation-fee">{app.fee}</span>
                              </div>

                              <div className="consultation-card-actions">
                                <button
                                  type="button"
                                  className="consultation-details-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedAppointmentForDetails(app);
                                  }}
                                  title="View Full Appointment Details"
                                >
                                  <span>{t('detailsBtn', 'Details')}</span>
                                </button>

                                {statusLower === 'pending' ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRejectIncomingConsultation(app.id);
                                      }}
                                      style={{
                                        background: '#FEF2F2',
                                        border: '1px solid #FECACA',
                                        color: '#B91C1C',
                                        borderRadius: '6px',
                                        padding: '6px 12px',
                                        fontSize: '0.78rem',
                                        fontWeight: 700,
                                        cursor: 'pointer'
                                      }}
                                    >
                                      Reject
                                    </button>
                                    <button
                                      type="button"
                                      className="consultation-join-btn"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleAcceptIncomingConsultation(app.id);
                                      }}
                                    >
                                      <Check size={14} color="#FFFFFF" strokeWidth={2.4} />
                                      <span>Accept</span>
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      style={{
                                        background: '#0A192F',
                                        border: '1px solid #D4AF37',
                                        color: '#F3E5AB',
                                        borderRadius: '6px',
                                        padding: '6px 10px',
                                        fontSize: '0.78rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                      }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedConsultationForNewCase(app);
                                        setSelectedMenu('add-case');
                                        navigate('/add-case');
                                      }}
                                      title="Create Court Case from this Consultation"
                                    >
                                      <Briefcase size={12} color="#D4AF37" />
                                      <span>Create Case</span>
                                    </button>

                                    {statusLower === 'approved' && (
                                      <button
                                        type="button"
                                        className="consultation-join-btn"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleJoinConsultationRoom(app);
                                        }}
                                        aria-label={`Join Room for ${app.clientName || app.advocateName}`}
                                      >
                                        <Phone size={14} color="#FFFFFF" strokeWidth={2.2} />
                                        <span>{t('joinRoom', 'Join Room')}</span>
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* APPOINTMENT DETAILED INFORMATION MODAL */}
            {selectedAppointmentForDetails && (
              <div
                className="doc-modal-backdrop"
                onClick={() => setSelectedAppointmentForDetails(null)}
              >
                <div
                  className="doc-modal-card"
                  style={{ maxWidth: '580px', padding: '26px 28px' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(212, 175, 55, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <CalendarIcon size={22} color="#D4AF37" />
                      </div>
                      <div>
                        <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                          Consultation Details
                        </h2>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>
                          Reference #{selectedAppointmentForDetails.id.toUpperCase()}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="doc-modal-close"
                      onClick={() => setSelectedAppointmentForDetails(null)}
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Advocate Information Box */}
                  <div style={{
                    background: '#F8FAFC',
                    borderRadius: '16px',
                    border: '1.5px solid #E2E8F0',
                    padding: '16px 18px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: '#0A192F' }}>
                        {selectedAppointmentForDetails.clientName || selectedAppointmentForDetails.advocateName}
                      </div>
                      <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '2px' }}>
                        Counsel: {selectedAppointmentForDetails.advocateName}
                        {selectedAppointmentForDetails.court ? ` • ${selectedAppointmentForDetails.court}` : ''}
                      </div>
                      {(selectedAppointmentForDetails.clientEmail || selectedAppointmentForDetails.clientMobile || selectedAppointmentForDetails.enrolment) && (
                        <div style={{ fontSize: '11.5px', color: '#1B3B6F', fontWeight: 600, marginTop: '2px' }}>
                          {[
                            selectedAppointmentForDetails.clientMobile || selectedAppointmentForDetails.clientEmail,
                            selectedAppointmentForDetails.enrolment ? `Bar: ${selectedAppointmentForDetails.enrolment}` : ''
                          ].filter(Boolean).join(' • ')}
                        </div>
                      )}
                    </div>
                    <span className="consultation-status-badge">
                      ● {selectedAppointmentForDetails.status}
                    </span>
                  </div>

                  {/* Consultation Specs Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ background: '#FAF7F2', borderRadius: '12px', padding: '12px 14px', border: '1px solid #F1E9DB' }}>
                      <div style={{ fontSize: '11px', color: '#8A99AD', textTransform: 'uppercase', fontWeight: 700 }}>
                        Mode of Consultation
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {selectedAppointmentForDetails.type?.includes('Person') ? (
                          <Scale size={15} color="#0A192F" />
                        ) : (
                          <Phone size={15} color="#0A192F" />
                        )}
                        <span>{selectedAppointmentForDetails.type}</span>
                      </div>
                    </div>

                    <div style={{ background: '#FAF7F2', borderRadius: '12px', padding: '12px 14px', border: '1px solid #F1E9DB' }}>
                      <div style={{ fontSize: '11px', color: '#8A99AD', textTransform: 'uppercase', fontWeight: 700 }}>
                        Date & Scheduled Time
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CalendarIcon size={14} color="#B45309" />
                        <span>{selectedAppointmentForDetails.dateTime}</span>
                      </div>
                    </div>

                    <div style={{ background: '#FAF7F2', borderRadius: '12px', padding: '12px 14px', border: '1px solid #F1E9DB' }}>
                      <div style={{ fontSize: '11px', color: '#8A99AD', textTransform: 'uppercase', fontWeight: 700 }}>
                        Associated Court Case
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '4px', fontFamily: 'monospace' }}>
                        {selectedAppointmentForDetails.caseNo || 'General Legal Consultation'}
                      </div>
                    </div>

                    <div style={{ background: '#FAF7F2', borderRadius: '12px', padding: '12px 14px', border: '1px solid #F1E9DB' }}>
                      <div style={{ fontSize: '11px', color: '#8A99AD', textTransform: 'uppercase', fontWeight: 700 }}>
                        Consultation Fee & Status
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#B45309', marginTop: '4px' }}>
                        {selectedAppointmentForDetails.fee}
                      </div>
                    </div>
                  </div>

                  {/* Consultation Agenda & Brief */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Consultation Description & Objectives
                    </div>
                    <div style={{
                      background: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      padding: '12px 14px',
                      fontSize: '13px',
                      color: '#334155',
                      lineHeight: 1.5
                    }}>
                      {selectedAppointmentForDetails.description}
                    </div>
                  </div>

                  {/* Encrypted Session Notice */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#FEF9E7',
                    border: '1px solid rgba(212, 175, 55, 0.4)',
                    marginBottom: '20px',
                    fontSize: '12px',
                    color: '#854D0E'
                  }}>
                    <ShieldCheck size={16} color="#D4AF37" />
                    <span>Hardware-accelerated AES-256 WebRTC Room: <strong>{selectedAppointmentForDetails.roomId || 'NYAY-ROOM-SECURE'}</strong></span>
                  </div>

                  {/* Modal Actions */}
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedAppointmentForDetails(null)}
                      style={{
                        flex: 1,
                        padding: '12px',
                        borderRadius: '12px',
                        border: '1.5px solid #E2E8F0',
                        background: '#FFFFFF',
                        color: '#64748B',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        cursor: 'pointer'
                      }}
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const apt = selectedAppointmentForDetails;
                        setSelectedAppointmentForDetails(null);
                        handleJoinConsultationRoom(apt);
                      }}
                      style={{
                        flex: 1.5,
                        padding: '12px',
                        borderRadius: '12px',
                        border: 'none',
                        background: '#0A192F',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        fontSize: '13.5px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        boxShadow: '0 4px 12px rgba(10, 25, 47, 0.3)'
                      }}
                    >
                      <Phone size={16} color="#D4AF37" strokeWidth={2.4} />
                      <span>Join Consultation Room</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SCHEDULE NEW CONSULTATION MODAL */}
            {showBookAppointmentModal && (
              <div className="doc-modal-backdrop" onClick={() => setShowBookAppointmentModal(false)}>
                <div
                  className="doc-modal-card schedule-consultation-modal-card"
                  style={{ maxWidth: '640px', padding: '24px 28px' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '14px', borderBottom: '1px solid #E2E8F0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div className="schedule-consultation-icon-box" style={{ width: '40px', height: '40px' }}>
                        <CalendarIcon size={20} strokeWidth={2.4} />
                      </div>
                      <div>
                        <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0A192F', margin: 0, letterSpacing: '-0.3px' }}>
                          Schedule New Consultation
                        </h2>
                        <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748B' }}>
                          Book a 1-on-1 privileged legal advisory session
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="doc-modal-close"
                      onClick={() => setShowBookAppointmentModal(false)}
                      style={{ background: '#F1F5F9', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={18} color="#64748B" />
                    </button>
                  </div>

                  <form onSubmit={(e) => {
                    handleScheduleConsultationForm(e);
                    setShowBookAppointmentModal(false);
                  }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    
                    <div className="schedule-consultation-field">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <label className="schedule-consultation-label" style={{ marginBottom: 0 }}>
                          Select Advocate <span className="schedule-consultation-label-req">*</span>
                        </label>
                        <span style={{ fontSize: '11px', color: '#15803D', fontWeight: 700 }}>
                          ✓ Bar Council Verified
                        </span>
                      </div>
                      <select
                        className="schedule-consultation-select"
                        value={bookAdvocate}
                        onChange={(e) => setBookAdvocate(e.target.value)}
                        required
                      >
                        {consultationAdvocatesList.length === 0 ? (
                          <option value="">No registered advocates available</option>
                        ) : (
                          consultationAdvocatesList.map((adv) => {
                            const optValue = adv.uid || adv.id || adv.name;
                            const subInfo = [adv.court || adv.specialization || 'Verified Counsel', adv.fee].filter(Boolean).join(' • ');
                            return (
                              <option key={optValue} value={optValue}>
                                {adv.name}{subInfo ? ` (${subInfo})` : ''}
                              </option>
                            );
                          })
                        )}
                      </select>
                    </div>

                    <div className="schedule-consultation-field">
                      <label className="schedule-consultation-label">
                        Consultation Format <span className="schedule-consultation-label-req">*</span>
                      </label>
                      <div className="consultation-type-cards-grid">
                        <div
                          className={`consultation-type-option-card ${bookType === 'Audio Consultation' ? 'active' : ''}`}
                          onClick={() => setBookType('Audio Consultation')}
                          role="button"
                          tabIndex={0}
                        >
                          <div className="consultation-type-option-top">
                            <div className="consultation-type-option-icon">
                              <Phone size={18} />
                            </div>
                            <div className="consultation-type-option-radio">
                              {bookType === 'Audio Consultation' && <div className="consultation-type-option-radio-dot" />}
                            </div>
                          </div>
                          <div>
                            <div className="consultation-type-option-name">Audio Consultation</div>
                            <div className="consultation-type-option-fee">30 Mins • ₹1,500</div>
                            <p className="consultation-type-option-desc">Direct telephonic legal advisory</p>
                          </div>
                        </div>

                        <div
                          className={`consultation-type-option-card ${bookType === 'In-Person Consultation' ? 'active' : ''}`}
                          onClick={() => setBookType('In-Person Consultation')}
                          role="button"
                          tabIndex={0}
                        >
                          <div className="consultation-type-option-top">
                            <div className="consultation-type-option-icon">
                              <Scale size={18} />
                            </div>
                            <div className="consultation-type-option-radio">
                              {bookType === 'In-Person Consultation' && <div className="consultation-type-option-radio-dot" />}
                            </div>
                          </div>
                          <div>
                            <div className="consultation-type-option-name">In-Person Consultation</div>
                            <div className="consultation-type-option-fee">60 Mins • ₹3,500</div>
                            <p className="consultation-type-option-desc">Chamber or court conference</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="schedule-consultation-grid-2">
                      <div className="schedule-consultation-field">
                        <label className="schedule-consultation-label">
                          Date <span className="schedule-consultation-label-req">*</span>
                        </label>
                        <input
                          type="date"
                          className="schedule-consultation-input"
                          value={bookDate}
                          min={new Date().toISOString().split('T')[0]}
                          onChange={(e) => setBookDate(e.target.value)}
                          required
                        />
                      </div>
                      <div className="schedule-consultation-field">
                        <label className="schedule-consultation-label">
                          Time Slot <span className="schedule-consultation-label-req">*</span>
                        </label>
                        <select
                          className="schedule-consultation-select"
                          value={bookSlot}
                          onChange={(e) => setBookSlot(e.target.value)}
                        >
                          <option value="10:00 AM - 10:45 AM">10:00 AM - 10:45 AM (Morning)</option>
                          <option value="11:00 AM - 11:45 AM">11:00 AM - 11:45 AM (Morning)</option>
                          <option value="02:30 PM - 03:15 PM">02:30 PM - 03:15 PM (Afternoon)</option>
                          <option value="04:00 PM - 04:45 PM">04:00 PM - 04:45 PM (Evening)</option>
                          <option value="06:00 PM - 06:45 PM">06:00 PM - 06:45 PM (Evening)</option>
                        </select>
                      </div>
                    </div>

                    <div className="schedule-consultation-field">
                      <label className="schedule-consultation-label">
                        Associated Court Matter / Case Number
                      </label>
                      <input
                        type="text"
                        className="schedule-consultation-input"
                        placeholder="e.g. CS/1402/2023 or SLP/1942/2026 (Optional)"
                        value={bookCaseNumber}
                        onChange={(e) => setBookCaseNumber(e.target.value)}
                      />
                    </div>

                    <div className="schedule-consultation-field">
                      <label className="schedule-consultation-label">
                        Consultation Brief & Objectives
                      </label>
                      <textarea
                        className="schedule-consultation-textarea"
                        rows={3}
                        placeholder="Describe your legal query or goals for the session..."
                        value={bookNotes}
                        onChange={(e) => setBookNotes(e.target.value)}
                      />
                    </div>

                    <div className="schedule-consultation-fee-box">
                      <div className="schedule-consultation-fee-left">
                        <span className="schedule-consultation-fee-label">Total Consultation Fee</span>
                        <div className="schedule-consultation-fee-amount">
                          <span>{bookAdvocate.includes('Sundaram') ? '₹4,000' : '₹2,500'}</span>
                          <span className="schedule-consultation-fee-sub">(Prepaid via Portal)</span>
                        </div>
                      </div>
                      <div className="schedule-consultation-verified-badge">
                        <CheckCircle2 size={16} color="#15803D" strokeWidth={2.4} />
                        <span>Bar Verified</span>
                      </div>
                    </div>

                    <div className="schedule-consultation-actions" style={{ marginTop: '4px' }}>
                      <button
                        type="button"
                        className="schedule-consultation-btn-cancel"
                        onClick={() => setShowBookAppointmentModal(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="schedule-consultation-btn-submit"
                      >
                        <CheckCircle2 size={18} color="#D4AF37" strokeWidth={2.4} />
                        <span>Confirm & Schedule</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        ) : selectedMenu === 'payments' || selectedMenu?.startsWith('payments') ? (
          /* ========================================================= */
          /* PAYMENTS & BILLING SECTION                                */
          /* Matches Reference Screenshots:                           */
          /* Screenshot 1: Sidebar Payments button dropdown            */
          /* Screenshot 2: Payments & Transactions List                */
          /* Screenshot 3 & 4: NyaySetu Membership & Plans             */
          /* ========================================================= */
          <div className="payments-view-root">
            {/* 1. Payments Top Header Bar */}
            <div className="payments-top-header">
              <div className="payments-top-header-left">
                <button
                  type="button"
                  className="payments-back-btn"
                  onClick={() => {
                    if (selectedMenu === 'payments-plans') {
                      setSelectedMenu('payments-transactions');
                    } else {
                      setSelectedMenu('dashboard');
                      navigate('/dashboard');
                    }
                  }}
                  title="Back"
                  aria-label="Back"
                >
                  <ArrowLeft size={18} />
                </button>
                <h1 className="payments-page-title">
                  {selectedMenu === 'payments-plans'
                    ? getPanelText('membershipPlans', currentLocale)
                    : getPanelText('paymentsInvoices', currentLocale)}
                </h1>
              </div>

              <div className="payments-top-header-right">
                {selectedMenu === 'payments-plans' ? (
                  <button
                    type="button"
                    className="payments-header-action-btn"
                    onClick={() => setSelectedMenu('payments-transactions')}
                    title="View Payments & Transactions"
                  >
                    <Receipt size={16} strokeWidth={2.4} />
                    <span>{getPanelText('allTransactions', currentLocale)}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="payments-header-award-btn"
                    onClick={() => setSelectedMenu('payments-plans')}
                    title="View Membership & Plans"
                    aria-label="View Membership & Plans"
                  >
                    <Award size={20} color="#D4AF37" strokeWidth={2.2} />
                    <span className="payments-header-award-label">{getPanelText('membershipPlans', currentLocale)}</span>
                  </button>
                )}
              </div>
            </div>

            {/* 2. Sub-Navigation Tabs Row (Desktop & Tablet) */}
            <div className="payments-tabs-container">
              <div className="payments-tabs-row">
                <button
                  type="button"
                  className={`payments-tab-pill ${selectedMenu === 'payments' || selectedMenu === 'payments-transactions' ? 'active' : ''}`}
                  onClick={() => setSelectedMenu('payments-transactions')}
                >
                  <Receipt size={15} strokeWidth={2.2} />
                  <span>{getPanelText('paymentsInvoices', currentLocale)}</span>
                </button>
                <button
                  type="button"
                  className={`payments-tab-pill ${selectedMenu === 'payments-plans' ? 'active' : ''}`}
                  onClick={() => setSelectedMenu('payments-plans')}
                >
                  <Award size={15} strokeWidth={2.2} />
                  <span>{getPanelText('membershipPlans', currentLocale)}</span>
                </button>
              </div>
            </div>

            {/* 3. Main Content Body */}
            <div className="payments-body-container">
              {selectedMenu === 'payments-plans' ? (
                /* ========================================================= */
                /* VIEW 2: NYAYSETU MEMBERSHIP & PLANS (Screenshots 3 & 4)   */
                /* ========================================================= */
                <div className="membership-plans-view">
                  {/* Hero Title & Subtitle */}
                  <div className="membership-hero-block">
                    <h2 className="membership-hero-title">
                      Enterprise-Grade Legal Infrastructure
                    </h2>
                    <p className="membership-hero-subtitle">
                      Select the ideal tier for your advocacy practice or legal workflow
                    </p>

                    {/* Monthly / Annual Toggle Switch */}
                    <div className="billing-cycle-toggle-wrap">
                      <button
                        type="button"
                        className={`billing-cycle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
                        onClick={() => setBillingCycle('monthly')}
                      >
                        Monthly Billing
                      </button>
                      <button
                        type="button"
                        className={`billing-cycle-btn ${billingCycle === 'annual' ? 'active' : ''}`}
                        onClick={() => setBillingCycle('annual')}
                      >
                        Annual (Save 20%)
                      </button>
                    </div>
                  </div>

                  {/* Pricing Cards Grid (3 Columns on Desktop, Stacked on Mobile) */}
                  <div className="membership-plans-grid">
                    {MEMBERSHIP_PLANS.map((plan) => {
                      const price = billingCycle === 'annual' ? plan.priceAnnual : plan.priceMonthly;
                      const period = billingCycle === 'annual' ? plan.periodAnnual : plan.periodMonthly;

                      return (
                        <div
                          key={plan.id}
                          className={`membership-plan-card ${plan.badge ? 'popular-highlight' : ''}`}
                        >
                          {/* Plan Card Header */}
                          <div className="plan-card-header">
                            <div className="plan-title-row">
                              <h3 className="plan-name">{plan.name}</h3>
                              {plan.badge && (
                                <span className="plan-popular-badge">
                                  {plan.badge}
                                </span>
                              )}
                            </div>
                            <p className="plan-target">{plan.target}</p>
                          </div>

                          {/* Price Row */}
                          <div className="plan-price-block">
                            <span className="plan-price-amount">{price}</span>
                            {period && <span className="plan-price-period">{period}</span>}
                          </div>

                          <div className="plan-divider" />

                          {/* Features List with Solid Green Circle Checks */}
                          <ul className="plan-features-list">
                            {plan.features.map((feat, idx) => (
                              <li key={idx} className="plan-feature-item">
                                <div className="plan-feature-check">
                                  <Check size={11} strokeWidth={3} color="#FFFFFF" />
                                </div>
                                <span className="plan-feature-text">{feat}</span>
                              </li>
                            ))}
                          </ul>

                          {/* Action Button */}
                          <div className="plan-button-wrap">
                            <button
                              type="button"
                              className={`plan-action-btn ${plan.buttonType}`}
                              disabled={plan.isCurrent}
                              onClick={() => {
                                if (!plan.isCurrent) {
                                  setSubscribedPlanModal(plan);
                                }
                              }}
                            >
                              {plan.buttonText}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* ========================================================= */
                /* VIEW 1: PAYMENTS & TRANSACTIONS (Exact Match to Screenshot 2)*/
                /* ========================================================= */
                <div className="transactions-view">
                  {/* Desktop Toolbar: Search, Filters & Summary */}
                  <div className="transactions-toolbar">
                    <div className="transactions-search-box">
                      <Search size={16} color="#64748B" />
                      <input
                        type="text"
                        className="transactions-search-input"
                        placeholder="Search transactions by service, method, or receipt..."
                        value={paymentSearchQuery}
                        onChange={(e) => setPaymentSearchQuery(e.target.value)}
                      />
                      {paymentSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setPaymentSearchQuery('')}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 0 }}
                          aria-label="Clear Search"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>

                    <div className="transactions-filter-strip">
                      {['All', 'Consultation', 'Subscription', 'Legal Notice', 'Vault Storage'].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`transactions-filter-pill ${paymentFilter === cat ? 'active' : ''}`}
                          onClick={() => setPaymentFilter(cat)}
                        >
                          <span>{cat === 'All' ? getPanelText('allTransactions', currentLocale) : cat}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Transactions Cards List */}
                  <div className="transactions-cards-list">
                    {filteredPayments.length === 0 ? (
                      <div className="transactions-empty-card">
                        <CreditCard size={42} color="#D4AF37" style={{ margin: '0 auto 12px' }} />
                        <h3 style={{ fontSize: '16.5px', fontWeight: 700, color: '#0A192F', margin: '0 0 6px 0' }}>
                          No Transactions Found
                        </h3>
                        <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '360px', margin: '0 auto 16px' }}>
                          No payment transactions match your search query or filter.
                        </p>
                        <button
                          type="button"
                          className="transactions-reset-btn"
                          onClick={() => {
                            setPaymentFilter('All');
                            setPaymentSearchQuery('');
                          }}
                        >
                          Show All Transactions
                        </button>
                      </div>
                    ) : (
                      filteredPayments.map((tx) => (
                        <div
                          key={tx.id}
                          className="transaction-card"
                          onClick={() => setSelectedReceiptForModal(tx)}
                          title="Click to view full receipt details"
                        >
                          {/* Top Row: SUCCESS badge & Date */}
                          <div className="tx-card-top-row">
                            <span className="tx-status-badge success">
                              {tx.status}
                            </span>
                            <span className="tx-date-text">{tx.date}</span>
                          </div>

                          {/* Middle Row: Title & Amount */}
                          <div className="tx-card-title-row">
                            <h3 className="tx-title">{tx.title}</h3>
                            <span className="tx-amount">{tx.amount}</span>
                          </div>

                          {/* Subtitle / Advisory Session Description */}
                          <p className="tx-subtitle">{tx.subtitle}</p>

                          {/* Bottom Row: Method & Receipt Button */}
                          <div className="tx-card-footer-row">
                            <span className="tx-method-text">{tx.method}</span>
                            <button
                              type="button"
                              className="tx-receipt-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedReceiptForModal(tx);
                              }}
                              aria-label={`View Receipt for ${tx.title}`}
                            >
                              <Download size={13} strokeWidth={2.4} />
                              <span>{getPanelText('viewReceipt', currentLocale)}</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* OFFICIAL PAYMENT RECEIPT MODAL */}
            {selectedReceiptForModal && (
              <div
                className="doc-modal-backdrop"
                onClick={() => setSelectedReceiptForModal(null)}
              >
                <div
                  className="doc-modal-card"
                  style={{ maxWidth: '560px', padding: '26px 28px' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Receipt Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1.5px solid #F1E9DB', paddingBottom: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        backgroundColor: 'rgba(212, 175, 55, 0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Receipt size={22} color="#D4AF37" />
                      </div>
                      <div>
                        <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                          Official Tax Invoice & Receipt
                        </h2>
                        <span style={{ fontSize: '11.5px', color: '#64748B', fontFamily: 'monospace' }}>
                          {selectedReceiptForModal.receiptNo}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="doc-modal-close"
                      onClick={() => setSelectedReceiptForModal(null)}
                      aria-label="Close"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Status Banner */}
                  <div style={{
                    background: '#DCFCE7',
                    border: '1px solid #BBF7D0',
                    borderRadius: '10px',
                    padding: '9px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#15803D', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Check size={15} strokeWidth={2.8} /> Payment Verified & Cleared
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#166534' }}>
                      {selectedReceiptForModal.date}
                    </span>
                  </div>

                  {/* Receipt Meta Grid */}
                  <div
                    className="nyay-responsive-grid-2"
                    style={{
                      background: '#FAF7F2',
                      borderRadius: '12px',
                      padding: '14px 16px',
                      border: '1px solid #F1E9DB',
                      marginBottom: '16px'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Billed To</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#0A192F', marginTop: '2px' }}>
                        {selectedReceiptForModal.billedTo}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Payment Mode</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#0A192F', marginTop: '2px' }}>
                        {selectedReceiptForModal.methodRaw}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Transaction UTR</div>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#0A192F', marginTop: '2px', fontFamily: 'monospace' }}>
                        {selectedReceiptForModal.utr}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600, textTransform: 'uppercase' }}>Category</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#854D0E', marginTop: '2px' }}>
                        {selectedReceiptForModal.category}
                      </div>
                    </div>
                  </div>

                  {/* Line Item Table */}
                  <div style={{ marginBottom: '18px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0A192F', marginBottom: '8px' }}>
                      Itemized Description
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '10px 0',
                      borderBottom: '1px solid #F1E9DB',
                      fontSize: '13px'
                    }}>
                      <div>
                        <div style={{ fontWeight: 700, color: '#0A192F' }}>{selectedReceiptForModal.title}</div>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>{selectedReceiptForModal.subtitle}</div>
                      </div>
                      <div style={{ fontWeight: 700, color: '#0A192F' }}>{selectedReceiptForModal.baseAmount}</div>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: '1px solid #F1E9DB',
                      fontSize: '12.5px',
                      color: '#64748B'
                    }}>
                      <span>Integrated GST (18%)</span>
                      <span>{selectedReceiptForModal.gst}</span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '10px 0 0',
                      fontSize: '16px',
                      fontWeight: 800,
                      color: '#0A192F'
                    }}>
                      <span>Total Paid</span>
                      <span style={{ color: '#15803D' }}>{selectedReceiptForModal.amount}</span>
                    </div>
                  </div>

                  {/* Footer Action Buttons */}
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      style={{
                        padding: '9px 16px',
                        borderRadius: '10px',
                        border: '1.5px solid #CBD5E1',
                        background: '#FFFFFF',
                        color: '#0A192F',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      onClick={() => window.print()}
                    >
                      <Printer size={15} />
                      <span>Print</span>
                    </button>
                    <button
                      type="button"
                      style={{
                        padding: '9px 18px',
                        borderRadius: '10px',
                        border: 'none',
                        background: '#0A192F',
                        color: '#FFFFFF',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      onClick={() => {
                        alert(`Receipt ${selectedReceiptForModal.receiptNo} downloaded successfully!`);
                        setSelectedReceiptForModal(null);
                      }}
                    >
                      <Download size={15} />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SUBSCRIPTION CONFIRMATION MODAL */}
            {subscribedPlanModal && (
              <div
                className="doc-modal-backdrop"
                onClick={() => setSubscribedPlanModal(null)}
              >
                <div
                  className="doc-modal-card"
                  style={{ maxWidth: '480px', padding: '26px 28px', textAlign: 'center' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(212, 175, 55, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 14px'
                  }}>
                    <Award size={28} color="#D4AF37" />
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0A192F', margin: '0 0 6px 0' }}>
                    Confirm Subscription
                  </h3>
                  <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 16px 0' }}>
                    You are upgrading to <strong>{subscribedPlanModal.name}</strong> on the <strong>{billingCycle === 'annual' ? 'Annual (Save 20%)' : 'Monthly'}</strong> billing cycle.
                  </p>
                  <div style={{
                    background: '#FAF7F2',
                    border: '1.5px solid #F1E9DB',
                    borderRadius: '12px',
                    padding: '14px 18px',
                    marginBottom: '18px',
                    textAlign: 'left'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '13px', color: '#64748B' }}>Plan:</span>
                      <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F' }}>{subscribedPlanModal.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '13px', color: '#64748B' }}>Billing Cycle:</span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#0A192F' }}>
                        {billingCycle === 'annual' ? '1 Year' : '1 Month'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #F1E9DB', paddingTop: '8px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: '#0A192F' }}>Amount Due:</span>
                      <span style={{ fontSize: '16px', fontWeight: 800, color: '#15803D' }}>
                        {billingCycle === 'annual' ? subscribedPlanModal.priceAnnual : subscribedPlanModal.priceMonthly}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: '10px',
                        border: '1.5px solid #CBD5E1',
                        background: '#FFFFFF',
                        color: '#0A192F',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                      onClick={() => setSubscribedPlanModal(null)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: '10px',
                        border: 'none',
                        background: '#0A192F',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        const newTx = {
                          id: `tx-${Date.now()}`,
                          status: 'SUCCESS',
                          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                          title: `${subscribedPlanModal.name} Subscription`,
                          amount: billingCycle === 'annual' ? subscribedPlanModal.priceAnnual : subscribedPlanModal.priceMonthly,
                          amountNum: billingCycle === 'annual' ? 14999 : 1499,
                          subtitle: `${billingCycle === 'annual' ? 'Annual' : 'Monthly'} legal infrastructure subscription`,
                          method: 'Method: UPI (Instant AutoPay)',
                          methodRaw: 'UPI (Instant AutoPay)',
                          receiptNo: `NYAY-REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                          category: 'Subscription',
                          utr: `UPI/AUTOPAY/${Date.now()}`,
                          advocate: 'Adv. Rajeshwar Rao',
                          billedTo: 'Rajeshwar Legal Chambers',
                          gst: '₹2287.98',
                          baseAmount: '₹12711.02',
                        };
                        setPaymentsList((prev) => [newTx, ...prev]);
                        setSubscribedPlanModal(null);
                        setSelectedMenu('payments-transactions');
                        alert(`Subscribed successfully to ${subscribedPlanModal.name}! Transaction recorded.`);
                      }}
                    >
                      Proceed to Pay
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : selectedMenu === 'notice-generator' || selectedMenu === 'legal-services' || selectedMenu?.startsWith('notice') ? (
          /* ========================================================= */
          /* STATUTORY LEGAL NOTICE GENERATOR VIEW                     */
          /* Matches Reference Screenshots 2 & 3                       */
          /* ========================================================= */
          <div className="notice-view-root">
            {/* 1. Notice Top Header Bar (Matches Screenshot 2) */}
            <div className="notice-top-header">
              <div className="notice-top-header-left">
                <button
                  type="button"
                  className="notice-back-btn"
                  onClick={() => {
                    setSelectedMenu('dashboard');
                    navigate('/dashboard');
                  }}
                  title="Back to Dashboard"
                  aria-label="Back to Dashboard"
                >
                  <ArrowLeft size={20} color="#FFFFFF" />
                </button>
                <h1 className="notice-page-title">{noticeStrings.pageTitle}</h1>
              </div>

              <div className="notice-top-header-right" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* View Switcher: Form vs Notice History */}
                <div style={{ display: 'inline-flex', background: 'rgba(255, 255, 255, 0.12)', borderRadius: '8px', padding: '3px' }}>
                  <button
                    type="button"
                    onClick={() => setNoticeActiveTab('generator')}
                    style={{
                      border: 'none',
                      background: noticeActiveTab === 'generator' ? '#D4AF37' : 'transparent',
                      color: noticeActiveTab === 'generator' ? '#0A192F' : '#E2E8F0',
                      padding: '6px 14px',
                      borderRadius: '6px',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <FileEdit size={14} /> {noticeStrings.newNoticeTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoticeActiveTab('history')}
                    style={{
                      border: 'none',
                      background: noticeActiveTab === 'history' ? '#D4AF37' : 'transparent',
                      color: noticeActiveTab === 'history' ? '#0A192F' : '#E2E8F0',
                      padding: '6px 14px',
                      borderRadius: '6px',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <History size={14} /> {noticeStrings.historyTab} ({noticesHistory.length})
                  </button>
                </div>

                <button
                  type="button"
                  className="notice-header-reset-btn"
                  onClick={() => {
                    setNoticeClassification('Recovery of Money / Payment Demand');
                    setStatutoryCurePeriod('15 Days');
                    setSelectedNoticeClientId('');
                    setSelectedNoticeCaseId('');
                    setClaimantName('Sunil Patil');
                    setClaimantPhone('9820012345');
                    setClaimantAddress('Flat 402, Shivneri CHS, Kothrud, Pune 411038');
                    setClaimantEmail('sunil.patil@vardhaman.in');
                    setOpponentName('');
                    setOpponentAddress('');
                    setClaimAmount('');
                    setFactualNarrative('');
                    setAdvocateSignatoryName(user?.name || 'Adv. Rajeshwar Rao');
                    setAdvocateBarEnrolment(user?.barRegistrationNumber || user?.barEnrolment || 'MAH/4829/2012');
                  }}
                  title="Reset to Template Defaults"
                >
                  <RefreshCw size={14} />
                  <span>{noticeStrings.resetForm}</span>
                </button>
              </div>
            </div>

            {/* 2. Notice Main Body Container */}
            <div className="notice-body-container">
              {noticeActiveTab === 'generator' ? (
                <div className="notice-form-card">
                  {/* Mandatory Advocate Review Notice Banner */}
                  <div className="notice-review-banner">
                    <div className="notice-review-icon-box">
                      <Gavel size={22} color="#B8860B" />
                    </div>
                    <div className="notice-review-text">
                      <h3 className="notice-review-title">{noticeStrings.reviewBannerTitle}</h3>
                    </div>
                  </div>

                  {/* Section 0: Select Client & Case */}
                  <div className="notice-form-section" style={{ background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)', borderLeft: '4px solid #D4AF37' }}>
                    <div className="notice-section-header">
                      <div className="notice-section-header-left">
                        <div className="notice-section-icon-badge">
                          <UserCheck size={18} color="#D4AF37" />
                        </div>
                        <h3 className="notice-section-title">
                          {noticeStrings.sectionClientCase}
                        </h3>
                      </div>
                      <span className="notice-section-badge">
                        {advocateLinkedClients.length} {noticeStrings.clientsAvailable}
                      </span>
                    </div>

                    <div className="notice-fields-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '16px' }}>
                      {/* Select Client Dropdown */}
                      <div className="notice-floating-field" style={{ marginBottom: 0 }}>
                        <label className="notice-floating-label">
                          <span>{noticeStrings.selectClientLabel} <span className="req-star">*</span></span>
                        </label>
                        <div className="notice-select-box">
                          <select
                            className="notice-floating-select"
                            value={selectedNoticeClientId}
                            onChange={(e) => handleSelectNoticeClient(e.target.value)}
                          >
                            <option value="">{noticeStrings.selectClientDefault}</option>
                            {advocateLinkedClients.map((cl) => (
                              <option key={cl.id} value={cl.id}>
                                {cl.name} {cl.mobile ? `(${cl.mobile})` : ''}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={18} className="notice-select-chevron" />
                        </div>
                      </div>

                      {/* Select Case Dropdown */}
                      <div className="notice-floating-field" style={{ marginBottom: 0 }}>
                        <label className="notice-floating-label">
                          <span>{noticeStrings.selectCaseLabel}</span>
                        </label>
                        <div className="notice-select-box">
                          <select
                            className="notice-floating-select"
                            value={selectedNoticeCaseId}
                            onChange={(e) => setSelectedNoticeCaseId(e.target.value)}
                          >
                            <option value="">{noticeStrings.selectCaseDefault}</option>
                            {clientAvailableCases.map((cs) => (
                              <option key={cs.id || cs.caseNumber} value={cs.caseNumber || cs.id}>
                                {cs.caseNumber}: {cs.title}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={18} className="notice-select-chevron" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 1: Category */}
                  <div className="notice-form-section">
                    <div className="notice-section-header">
                      <div className="notice-section-header-left">
                        <div className="notice-section-icon-badge">
                          <FileText size={17} color="#D4AF37" />
                        </div>
                        <h3 className="notice-section-title">{noticeStrings.sectionCategory}</h3>
                      </div>
                    </div>
                    <div className="notice-floating-field" style={{ marginBottom: 0 }}>
                      <label className="notice-floating-label">
                        <span>{noticeStrings.categoryLabel}</span>
                      </label>
                      <div className="notice-select-box">
                        <select
                          className="notice-floating-select"
                          value={noticeClassification}
                          onChange={(e) => setNoticeClassification(e.target.value)}
                        >
                          <option value="Recovery of Money / Payment Demand">
                            {noticeStrings.catRecovery}
                          </option>
                          <option value="Cheque Bounce u/s 138 NI Act">
                            {noticeStrings.catChequeBounce}
                          </option>
                          <option value="Breach of Contract & Damages">
                            {noticeStrings.catBreach}
                          </option>
                          <option value="Eviction & Tenancy Termination">
                            {noticeStrings.catEviction}
                          </option>
                          <option value="Defamation & Cease and Desist">
                            {noticeStrings.catDefamation}
                          </option>
                          <option value="Consumer Dispute & Service Deficiency">
                            {noticeStrings.catConsumer}
                          </option>
                        </select>
                        <ChevronDown size={18} className="notice-select-chevron" />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Sender Details */}
                  <div className="notice-form-section">
                    <div className="notice-section-header">
                      <div className="notice-section-header-left">
                        <div className="notice-section-icon-badge">
                          <Send size={16} color="#D4AF37" />
                        </div>
                        <h3 className="notice-section-title">{noticeStrings.sectionSender}</h3>
                      </div>
                    </div>
                    <div className="notice-fields-grid sender-grid">
                      <div className="notice-floating-field">
                        <label className="notice-floating-label">
                          <span>{noticeStrings.petitionerLabel} <span className="req-star">*</span></span>
                        </label>
                        <input
                          type="text"
                          className="notice-floating-input"
                          value={claimantName}
                          onChange={(e) => setClaimantName(e.target.value)}
                          placeholder={noticeStrings.petitionerPlaceholder}
                        />
                      </div>

                      <div className="notice-floating-field">
                        <label className="notice-floating-label">
                          <span>{noticeStrings.mobileLabel}</span>
                          {claimantPhone && (
                            <span style={{ fontSize: '11px', color: claimantPhone.length === 10 ? '#059669' : '#D97706', fontWeight: 700 }}>
                              ({claimantPhone.length}/10)
                            </span>
                          )}
                        </label>
                        <input
                          type="tel"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={10}
                          onKeyDown={blockNonNumericKeys}
                          className="notice-floating-input"
                          value={claimantPhone}
                          onChange={(e) => setClaimantPhone(sanitizeMobileInput(e.target.value))}
                          placeholder="9820012345"
                        />
                      </div>

                      <div className="notice-floating-field notice-field-full" style={{ marginBottom: 0 }}>
                        <label className="notice-floating-label">
                          <span>{noticeStrings.addressLabel} <span className="req-star">*</span></span>
                        </label>
                        <input
                          type="text"
                          className="notice-floating-input"
                          value={claimantAddress}
                          onChange={(e) => setClaimantAddress(e.target.value)}
                          placeholder={noticeStrings.addressPlaceholder}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Recipient Details */}
                  <div className="notice-form-section">
                    <div className="notice-section-header">
                      <div className="notice-section-header-left">
                        <div className="notice-section-icon-badge">
                          <Building2 size={16} color="#D4AF37" />
                        </div>
                        <h3 className="notice-section-title">{noticeStrings.sectionRecipient}</h3>
                      </div>
                    </div>
                    <div className="notice-fields-grid recipient-grid">
                      <div className="notice-floating-field notice-field-full">
                        <label className="notice-floating-label">
                          <span>{noticeStrings.opponentLabel} <span className="req-star">*</span></span>
                        </label>
                        <input
                          type="text"
                          className="notice-floating-input"
                          value={opponentName}
                          onChange={(e) => setOpponentName(e.target.value)}
                          placeholder={noticeStrings.opponentPlaceholder}
                        />
                      </div>

                      <div className="notice-floating-field notice-field-full" style={{ marginBottom: 0 }}>
                        <label className="notice-floating-label">
                          <span>{noticeStrings.opponentAddressLabel} <span className="req-star">*</span></span>
                        </label>
                        <input
                          type="text"
                          className="notice-floating-input"
                          value={opponentAddress}
                          onChange={(e) => setOpponentAddress(e.target.value)}
                          placeholder={noticeStrings.opponentAddressPlaceholder}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Advocate */}
                  <div className="notice-form-section">
                    <div className="notice-section-header">
                      <div className="notice-section-header-left">
                        <div className="notice-section-icon-badge">
                          <Briefcase size={16} color="#D4AF37" />
                        </div>
                        <h3 className="notice-section-title">{noticeStrings.sectionAdvocate}</h3>
                      </div>
                    </div>
                    <div className="notice-fields-grid advocate-grid">
                      <div className="notice-floating-field" style={{ marginBottom: 0 }}>
                        <label className="notice-floating-label">
                          <span>{noticeStrings.advocateLabel} <span className="req-star">*</span></span>
                        </label>
                        <input
                          type="text"
                          className="notice-floating-input"
                          value={advocateSignatoryName}
                          onChange={(e) => setAdvocateSignatoryName(e.target.value)}
                          placeholder={noticeStrings.advocatePlaceholder}
                        />
                      </div>

                      <div className="notice-floating-field" style={{ marginBottom: 0 }}>
                        <label className="notice-floating-label">
                          <span>{noticeStrings.enrolmentLabel} <span className="req-star">*</span></span>
                        </label>
                        <input
                          type="text"
                          className="notice-floating-input"
                          value={advocateBarEnrolment}
                          onChange={(e) => setAdvocateBarEnrolment(e.target.value)}
                          placeholder={noticeStrings.enrolmentPlaceholder}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 5: Description */}
                  <div className="notice-form-section">
                    <div className="notice-section-header">
                      <div className="notice-section-header-left">
                        <div className="notice-section-icon-badge">
                          <FileEdit size={16} color="#D4AF37" />
                        </div>
                        <h3 className="notice-section-title">{noticeStrings.sectionDescription}</h3>
                      </div>
                    </div>
                    <div className="notice-floating-field textarea-field">
                      <label className="notice-floating-label">
                        <span>{noticeStrings.descriptionLabel} <span className="req-star">*</span></span>
                      </label>
                      <textarea
                        className="notice-floating-textarea"
                        rows={4}
                        value={factualNarrative}
                        onChange={(e) => setFactualNarrative(e.target.value)}
                        placeholder={noticeStrings.descriptionPlaceholder}
                      />
                    </div>

                    <div className="notice-fields-grid claim-period-grid">
                      <div className="notice-floating-field" style={{ marginBottom: 0 }}>
                        <label className="notice-floating-label">
                          <span>{noticeStrings.claimAmountLabel}</span>
                        </label>
                        <input
                          type="text"
                          className="notice-floating-input"
                          value={claimAmount}
                          onChange={(e) => setClaimAmount(e.target.value.replace(/[^0-9]/g, ''))}
                          placeholder={noticeStrings.claimAmountPlaceholder}
                        />
                        {claimAmount && (
                          <span className="notice-amount-helper">
                            {formatIndianCurrencyHelper(claimAmount)}
                          </span>
                        )}
                      </div>

                      <div className="notice-floating-field" style={{ marginBottom: 0 }}>
                        <label className="notice-floating-label">
                          <span>{noticeStrings.demandPeriodLabel}</span>
                        </label>
                        <div className="notice-select-box">
                          <select
                            className="notice-floating-select"
                            value={statutoryCurePeriod}
                            onChange={(e) => setStatutoryCurePeriod(e.target.value)}
                          >
                            <option value="15 Days">{noticeStrings.days15}</option>
                            <option value="30 Days">{noticeStrings.days30}</option>
                            <option value="60 Days">{noticeStrings.days60}</option>
                          </select>
                          <ChevronDown size={18} className="notice-select-chevron" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action Button */}
                  <button
                    type="button"
                    className="notice-generate-submit-btn"
                    onClick={handleGenerateNotice}
                  >
                    <span className="pdf-icon-badge">PDF</span>
                    <span>{noticeStrings.generateNoticeBtn}</span>
                  </button>
                </div>
              ) : (
                /* Notice History View (Requirement 11) */
                <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '14px', padding: '24px', boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <History size={22} color="#D4AF37" /> {noticeStrings.historyTitle}
                      </h2>
                    </div>
                    <button
                      type="button"
                      className="client-btn-primary"
                      onClick={() => setNoticeActiveTab('generator')}
                      style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Plus size={16} /> {noticeStrings.createNoticeBtn}
                    </button>
                  </div>

                  {noticesHistory.length === 0 ? (
                    <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748B', background: '#F8FAFC', borderRadius: '10px', border: '1px dashed #CBD5E1' }}>
                      <FileText size={36} color="#94A3B8" style={{ marginBottom: '10px' }} />
                      <h4 style={{ margin: '0 0 6px 0', color: '#0A192F' }}>{noticeStrings.noNoticesTitle}</h4>
                      <p style={{ margin: 0, fontSize: '0.88rem' }}>{noticeStrings.noNoticesDesc}</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {noticesHistory.map((notice) => {
                        const sStatus = nyaySetuDataService.getNoticeSharingStatus(notice);
                        const isShared = sStatus === 'Shared' || sStatus === 'Delivered';
                        const isDelivered = sStatus === 'Delivered';
                        const badgeStyles = isDelivered
                          ? { bg: '#DBEAFE', color: '#1D4ED8', border: '#BFDBFE', cardBg: '#EFF6FF' }
                          : isShared
                          ? { bg: '#DCFCE7', color: '#15803D', border: '#BBF7D0', cardBg: '#F0FDF4' }
                          : { bg: '#FEF08A', color: '#854D0E', border: '#FEF08A', cardBg: '#FEFCE8' };
                        return (
                          <div
                            key={notice.id}
                            style={{
                              border: `1px solid ${badgeStyles.border}`,
                              borderRadius: '12px',
                              padding: '18px',
                              background: badgeStyles.cardBg,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '16px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: '1 1 240px', minWidth: 0 }}>
                              <div style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '10px',
                                background: isDelivered ? '#1D4ED8' : isShared ? '#15803D' : '#854D0E',
                                color: '#FFFFFF',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}>
                                <Scale size={22} />
                              </div>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                  <strong style={{ fontSize: '1rem', color: '#0A192F' }}>
                                    {notice.title || `Notice: ${notice.clientName} vs ${notice.opponentName}`}
                                  </strong>
                                  <span style={{
                                    fontSize: '0.74rem',
                                    fontWeight: '700',
                                    background: badgeStyles.bg,
                                    color: badgeStyles.color,
                                    padding: '3px 9px',
                                    borderRadius: '12px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                  }}>
                                    ● {sStatus}
                                  </span>
                                </div>
                                <div style={{ fontSize: '0.84rem', color: '#334155', marginTop: '4px' }}>
                                  <strong>Ref:</strong> {notice.refNo} • <strong>Date:</strong> {notice.date} • <strong>Category:</strong> {notice.category || notice.noticeClassification}
                                </div>
                                <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '2px' }}>
                                  Client: <strong>{notice.clientName}</strong> ({notice.clientPhone || notice.clientEmail || 'Verified Client'}) • Case: <strong>{notice.caseNumber || 'Pre-Litigation'}</strong> • Demand: <strong>{notice.claimAmount || '₹5,00,000'}</strong> ({notice.statutoryCurePeriod || '15 Days'})
                                  {notice.deliveryMethod ? ` • Delivery: ${notice.deliveryMethod}` : ''}
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="notice-modal-download-btn"
                                style={{ padding: '8px 14px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                onClick={() => {
                                  if (notice.clientName) setClaimantName(notice.clientName);
                                  if (notice.clientPhone) setClaimantPhone(notice.clientPhone);
                                  if (notice.clientAddress) setClaimantAddress(notice.clientAddress);
                                  if (notice.clientEmail) setClaimantEmail(notice.clientEmail);
                                  if (notice.opponentName) setOpponentName(notice.opponentName);
                                  if (notice.opponentAddress) setOpponentAddress(notice.opponentAddress);
                                  if (notice.factualNarrative) setFactualNarrative(notice.factualNarrative);
                                  if (notice.claimAmount) setClaimAmount(notice.claimAmount);
                                  if (notice.category) setNoticeClassification(notice.category);
                                  setLatestGeneratedNotice(notice);
                                  setEditableDraftContent(notice.draftContent || '');
                                  setIsEditingNoticeDraft(false);
                                  setShowNoticePreviewModal(true);
                                }}
                              >
                                <Eye size={14} /> {noticeStrings.viewDraft}
                              </button>

                              {!isShared && (
                                <button
                                  type="button"
                                  className="notice-modal-print-btn"
                                  style={{ padding: '8px 12px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  onClick={() => {
                                    setLatestGeneratedNotice(notice);
                                    setEditableDraftContent(notice.draftContent || '');
                                    setIsEditingNoticeDraft(true);
                                    setShowNoticePreviewModal(true);
                                  }}
                                >
                                  <Edit3 size={14} /> {noticeStrings.editBtn}
                                </button>
                              )}

                              {!isShared && (
                                <button
                                  type="button"
                                  className="client-btn-primary"
                                  style={{ padding: '8px 14px', fontSize: '0.82rem', background: '#059669', borderColor: '#059669', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  onClick={() => handleSendNoticeToClient(notice)}
                                >
                                  <Send size={14} /> Share with Client
                                </button>
                              )}

                              {sStatus === 'Shared' && (
                                <button
                                  type="button"
                                  className="notice-modal-print-btn"
                                  style={{ padding: '8px 12px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                  onClick={() => handleMarkNoticeDelivered(notice)}
                                >
                                  <CheckCircle2 size={14} color="#1D4ED8" /> Confirm Delivery
                                </button>
                              )}

                              {!isShared && (
                                <button
                                  type="button"
                                  style={{ padding: '8px 10px', fontSize: '0.82rem', background: 'transparent', border: '1px solid #FCA5A5', color: '#DC2626', borderRadius: '6px', cursor: 'pointer' }}
                                  onClick={() => handleDeleteNoticeDraft(notice.id)}
                                  title="Delete Draft"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Recently Generated Legal Notices Section */}
              <div className="notice-recent-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 800 }}>
                      <FileText size={22} color="#D4AF37" /> {noticeStrings.recentNoticesTitle}
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="notice-header-reset-btn"
                    onClick={() => {
                      setSelectedMenu('documents-panel');
                      navigate('/documents');
                    }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '13px' }}
                  >
                    <FolderOpen size={15} /> {noticeStrings.openVaultBtn}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {noticesHistory.map((notice) => {
                    const sStatus = nyaySetuDataService.getNoticeSharingStatus(notice);
                    const isShared = sStatus === 'Shared' || sStatus === 'Delivered';
                    return (
                    <div
                      key={notice.id}
                      className="notice-recent-item"
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                        <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#0A192F', color: '#D4AF37', border: '1.5px solid rgba(212, 175, 55, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 2px 8px rgba(10, 25, 47, 0.15)' }}>
                          <Scale size={21} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: '800', fontSize: '1.02rem', color: '#0A192F' }}>
                              {notice.title}
                            </span>
                            <span style={{
                              fontSize: '0.74rem',
                              fontWeight: '750',
                              background: sStatus === 'Delivered' ? '#DBEAFE' : isShared ? '#ECFDF5' : '#FEF3C7',
                              border: `1px solid ${sStatus === 'Delivered' ? '#93C5FD' : isShared ? '#86EFAC' : '#FDE68A'}`,
                              color: sStatus === 'Delivered' ? '#1D4ED8' : isShared ? '#047857' : '#B45309',
                              padding: '3px 10px',
                              borderRadius: '20px'
                            }}>
                              ● {sStatus}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.85rem', color: '#334155', marginTop: '5px', fontWeight: 550 }}>
                            <strong>{noticeStrings.refLabel}</strong> {notice.refNo || notice.caseNumber} • <strong>{noticeStrings.dateLabel}</strong> {notice.date} • <strong>{noticeStrings.demandLabel}</strong> {notice.claimAmount || '₹5,00,000'} ({notice.statutoryCurePeriod || '15 Days'})
                          </div>
                          <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '2px', fontWeight: 500 }}>
                            {noticeStrings.clientLabel} <strong>{notice.clientName}</strong> • {noticeStrings.advocateMetaLabel} <strong>{notice.advocateName}</strong> ({notice.advocateBarEnrolment})
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="notice-modal-download-btn"
                          style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 700, borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                          onClick={() => {
                            if (notice.clientName) setClaimantName(notice.clientName);
                            if (notice.clientPhone) setClaimantPhone(notice.clientPhone);
                            if (notice.clientAddress) setClaimantAddress(notice.clientAddress);
                            if (notice.clientEmail) setClaimantEmail(notice.clientEmail);
                            if (notice.opponentName) setOpponentName(notice.opponentName);
                            if (notice.opponentAddress) setOpponentAddress(notice.opponentAddress);
                            if (notice.factualNarrative) setFactualNarrative(notice.factualNarrative);
                            if (notice.claimAmount) setClaimAmount(notice.claimAmount);
                            if (notice.classification || notice.category) setNoticeClassification(notice.classification || notice.category);
                            setLatestGeneratedNotice(notice);
                            setEditableDraftContent(notice.draftContent || '');
                            setIsEditingNoticeDraft(false);
                            setShowNoticePreviewModal(true);
                          }}
                        >
                          <Eye size={15} /> {noticeStrings.viewDraftBtn}
                        </button>
                        {!isShared && (
                          <button
                            type="button"
                            className="client-btn-primary"
                            style={{ padding: '8px 14px', fontSize: '0.85rem', fontWeight: 700, borderRadius: '8px', background: '#059669', borderColor: '#059669', color: '#FFFFFF', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                            onClick={() => handleSendNoticeToClient(notice)}
                          >
                            <Send size={15} /> Share with Client
                          </button>
                        )}
                        <button
                          type="button"
                          className="notice-modal-print-btn"
                          style={{ padding: '8px 14px', fontSize: '0.85rem', fontWeight: 700, borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                          onClick={() => {
                            setSelectedMenu('documents-panel');
                            navigate('/documents');
                          }}
                        >
                          <Folder size={15} /> {noticeStrings.openInVaultBtn}
                        </button>
                      </div>
                    </div>
                  );
                  })}
                </div>
              </div>
            </div>

            {/* Notice Preview, Edit Draft & Export Modal (Requirements 7, 8 & 9) */}
            {showNoticePreviewModal && (
              <div
                className="notice-modal-backdrop"
                onClick={() => setShowNoticePreviewModal(false)}
              >
                <div
                  className="notice-modal-container"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="notice-modal-header">
                    <div className="notice-modal-title-left">
                      <FileText size={20} color="#D4AF37" strokeWidth={2.2} />
                      <h2>{noticeStrings.modalTitle}</h2>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={() => setIsEditingNoticeDraft(!isEditingNoticeDraft)}
                        style={{
                          border: '1px solid #D4AF37',
                          background: isEditingNoticeDraft ? '#D4AF37' : 'transparent',
                          color: isEditingNoticeDraft ? '#0A192F' : '#D4AF37',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <Edit3 size={14} /> {isEditingNoticeDraft ? noticeStrings.viewPreviewBtn : noticeStrings.editDraftBtn}
                      </button>
                      <button
                        type="button"
                        className="notice-modal-close-btn"
                        onClick={() => setShowNoticePreviewModal(false)}
                        title="Close"
                        aria-label="Close"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Modal Notice Sheet */}
                  <div className="notice-modal-scroll-body">
                    {/* Status & Review Banner */}
                    <div style={{
                      background: latestGeneratedNotice?.noticeStatus === 'sent_to_client' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      border: latestGeneratedNotice?.noticeStatus === 'sent_to_client' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)',
                      borderRadius: '8px',
                      padding: '12px 16px',
                      marginBottom: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {latestGeneratedNotice?.noticeStatus === 'sent_to_client' ? (
                          <>
                            <CheckCircle2 size={18} color="#059669" />
                            <span style={{ fontSize: '0.85rem', color: '#065F46', fontWeight: '700' }}>
                              {noticeStrings.sentBanner} ({latestGeneratedNotice?.clientName})
                            </span>
                          </>
                        ) : (
                          <>
                            <AlertCircle size={18} color="#D97706" />
                            <div>
                              <span style={{ fontSize: '0.85rem', color: '#92400E', fontWeight: '700', display: 'block' }}>
                                {noticeStrings.underReviewBanner}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                      <span style={{
                        fontSize: '0.78rem',
                        color: latestGeneratedNotice?.noticeStatus === 'sent_to_client' ? '#047857' : '#92400E',
                        background: '#FFFFFF',
                        padding: '3px 10px',
                        borderRadius: '4px',
                        border: '1px solid rgba(0, 0, 0, 0.08)',
                        fontWeight: '700',
                      }}>
                        Ref: {latestGeneratedNotice?.refNo || 'NYAY/LN/2026/8450'}
                      </span>
                    </div>

                    {isEditingNoticeDraft ? (
                      /* Draft Edit Mode (Requirement 7) */
                      <div style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <h4 style={{ margin: 0, color: '#0A192F', fontSize: '0.95rem' }}>
                            ✏️ {noticeStrings.editDraftBtn}
                          </h4>
                        </div>
                        <textarea
                          rows={18}
                          value={editableDraftContent}
                          onChange={(e) => setEditableDraftContent(e.target.value)}
                          style={{
                            width: '100%',
                            fontFamily: 'monospace',
                            fontSize: '0.85rem',
                            lineHeight: '1.6',
                            padding: '14px',
                            border: '1px solid #CBD5E1',
                            borderRadius: '6px',
                            boxSizing: 'border-box',
                            resize: 'vertical',
                          }}
                        />
                        <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                          <button
                            type="button"
                            className="client-btn-secondary"
                            onClick={() => setIsEditingNoticeDraft(false)}
                            style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                          >
                            {noticeStrings.cancelBtn}
                          </button>
                          <button
                            type="button"
                            className="client-btn-primary"
                            onClick={handleSaveNoticeDraftEdits}
                            style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                          >
                            {noticeStrings.saveEditsBtn}
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Printable Legal Notice Paper */
                      <div className="legal-notice-paper" id="printable-legal-notice-paper">
                        {/* Letterhead */}
                        <div className="letterhead-block">
                          <div className="letterhead-icon-circle">
                            <Scale size={28} color="#D4AF37" strokeWidth={2.2} />
                          </div>
                          <h1 className="letterhead-firm-title">
                            {advocateSignatoryName?.toUpperCase() || 'RAJESHWAR RAO'} & ASSOCIATES
                          </h1>
                          <p className="letterhead-firm-sub">
                            ADVOCATES & LEGAL CONSULTANTS | HIGH COURT OF JUDICATURE AT BOMBAY
                          </p>
                          <p className="letterhead-firm-meta">
                            Bar Council Enrolment No: <strong>{advocateBarEnrolment || 'MAH/4829/2012'}</strong> | Ph: {claimantPhone || '+91 98200 12345'}
                          </p>
                          <p className="letterhead-firm-address">
                            Chambers: High Court Chambers, Fort, Mumbai - 400001
                          </p>
                          <div className="letterhead-gold-rule" />
                        </div>

                        {/* Reference & Date */}
                        <div className="notice-doc-header-row">
                          <div>
                            <strong>REF NO:</strong> {latestGeneratedNotice?.refNo || 'NYAY/LN/2026/8450'}
                          </div>
                          <div>
                            <strong>DATE:</strong> {latestGeneratedNotice?.date || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </div>
                        </div>

                        <div className="dispatch-badge">
                          <span>SENT VIA: REGISTERED SPEED POST WITH ACKNOWLEDGEMENT DUE (RPAD) & HAND DELIVERY</span>
                        </div>

                        {/* Addressee & Sender */}
                        <div className="notice-addresses-box">
                          <div className="notice-to-pane">
                            <span className="address-label">TO (RECIPIENT / DEFAULTER):</span>
                            <strong className="address-name">{opponentName || 'Apex Infra Projects Ltd (MD: R. C. Singhania)'}</strong>
                            <p className="address-text">{opponentAddress || 'Sector 18, BKC, Bandra East, Mumbai 400051'}</p>
                          </div>

                          <div className="notice-from-pane">
                            <span className="address-label">UNDER PEREMPTORY INSTRUCTIONS FROM (CLAIMANT):</span>
                            <strong className="address-name">{claimantName || 'Sunil Patil'}</strong>
                            <p className="address-text">{claimantAddress || 'Flat 402, Shivneri CHS, Kothrud, Pune 411038'}</p>
                            <p className="address-phone">Contact: {claimantPhone || '+91 98200 12345'}</p>
                          </div>
                        </div>

                        {/* Subject */}
                        <div className="notice-subject-section">
                          <strong>SUBJECT: </strong>
                          <u>
                            STATUTORY LEGAL DEMAND NOTICE UNDER APPLICABLE COMMERCIAL LAWS AND SECTION 138 OF THE NEGOTIABLE INSTRUMENTS ACT FOR IMMEDIATE RECOVERY OF {formatIndianCurrencyHelper(claimAmount || '500000').toUpperCase()} WITH STATUTORY CURE PERIOD OF {statutoryCurePeriod.toUpperCase()}.
                          </u>
                        </div>

                        {/* Notice Body */}
                        <div className="notice-formal-body">
                          <p>
                            <strong>Sir / Madam,</strong>
                          </p>
                          <p>
                            Under explicit, preemptory instructions and authority from my client, <strong>{claimantName}</strong>, having their principal place of business/residence at {claimantAddress}, I hereby issue and serve upon you this Statutory Legal Demand Notice on the following factual and statutory grounds:
                          </p>
                          <p>
                            <strong>1. Commercial Relationship & Engagement:</strong> That my client is a bona fide lawful party who has rendered services, supplied goods, or entered into a binding contractual relationship with your entity, <em>{opponentName}</em>.
                          </p>
                          <p>
                            <strong>2. Supply of Services & Tax Invoices:</strong> That in the ordinary and regular course of commercial dealings, my client timely rendered verified obligations and issued tax invoices duly acknowledged by your designated representatives.
                          </p>
                          <p className="highlighted-narrative-paragraph">
                            <strong>3. Specific Factual Ground of Breach:</strong><br />
                            "{factualNarrative || 'Default in liquidating legally enforceable debt for transport and supply chain operations rendered under valid commercial contracts and verified tax invoices.'}"
                          </p>
                          <p>
                            <strong>4. Admitted Liability & Default:</strong> That despite verified receipt of services and multiple oral requisitions, formal reminders, and ledger statement reconciliations, your entity has willfully failed, neglected and defaulted in liquidating the legally enforceable debt and admitted liability amounting to <strong>{formatIndianCurrencyHelper(claimAmount || '500000')}</strong>.
                          </p>
                          <p className="statutory-demand-paragraph">
                            <strong>5. STATUTORY REQUISITION & CURE PERIOD:</strong><br />
                            You are hereby formally called upon and required to make payment of the entire outstanding principal sum of <strong>{formatIndianCurrencyHelper(claimAmount || '500000')}</strong> together with interest at the commercial rate of 18% per annum from the due date until final realization, within a mandatory statutory cure period of <strong>{statutoryCurePeriod}</strong> from the date of receipt of this notice.
                          </p>
                          <p>
                            <strong>6. Peremptory Warning:</strong> TAKE NOTICE that should you fail or neglect to comply with this statutory demand within the aforesaid period of <strong>{statutoryCurePeriod}</strong>, my client has instructed me to immediately institute appropriate legal proceedings against your entity and its directors/officers in default, including filing a Commercial Summary Suit under Order XXXVII of the CPC, criminal complaint proceedings under Section 138 of the Negotiable Instruments Act, and an application before the National Company Law Tribunal under the Insolvency and Bankruptcy Code (IBC), entirely at your risk, costs and consequences as to costs and interest.
                          </p>
                        </div>

                        {/* Signatory */}
                        <div className="notice-signatory-box">
                          <p className="signatory-salutation">Yours faithfully,</p>
                          <div className="signatory-signature-line">
                            <span className="signatory-name-script">{advocateSignatoryName}</span>
                          </div>
                          <strong className="signatory-advocate-title">{advocateSignatoryName}</strong>
                          <p className="signatory-advocate-meta">
                            Advocate for Claimant<br />
                            Bar Council Enrolment No: <strong>{advocateBarEnrolment}</strong><br />
                            High Court of Judicature at Bombay
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Modal Footer Controls (Requirements 7 & 9) */}
                  <div className="notice-modal-footer">
                    <button
                      type="button"
                      className="notice-modal-copy-btn"
                      onClick={() => {
                        const el = document.getElementById('printable-legal-notice-paper');
                        if (el) {
                          navigator.clipboard.writeText(el.innerText);
                          setCopiedNoticeSuccess(true);
                          setTimeout(() => setCopiedNoticeSuccess(false), 2500);
                        }
                      }}
                    >
                      {copiedNoticeSuccess ? (
                        <>
                          <Check size={16} color="#16A34A" />
                          <span style={{ color: '#16A34A' }}>{noticeStrings.copiedDraftBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy size={16} />
                          <span>{noticeStrings.copyDraftBtn}</span>
                        </>
                      )}
                    </button>

                    <div className="notice-modal-right-btns" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      {/* Save Draft Notice Button */}
                      <button
                        type="button"
                        className="notice-modal-print-btn"
                        onClick={handleSaveNoticeDraftEdits}
                        title={noticeStrings.saveDraftBtn}
                      >
                        <FileText size={16} />
                        <span>{noticeStrings.saveDraftBtn}</span>
                      </button>

                      {/* Download PDF / Print Notice */}
                      <button
                        type="button"
                        className="notice-modal-download-btn"
                        onClick={handleDownloadNoticePdf}
                        disabled={isGeneratingNoticePdf}
                        title={noticeStrings.downloadPdfBtn}
                      >
                        {isGeneratingNoticePdf ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" style={{ width: '14px', height: '14px', borderWidth: '2px', display: 'inline-block' }}></span>
                            <span>{noticeStrings.generatingPdf}</span>
                          </>
                        ) : (
                          <>
                            <Download size={16} />
                            <span>{noticeStrings.downloadPdfBtn}</span>
                          </>
                        )}
                      </button>

                      {/* Share with Client Action (Explicit confirmation popup before making visible to Client) */}
                      {(() => {
                        const modalSharingStatus = nyaySetuDataService.getNoticeSharingStatus(latestGeneratedNotice);
                        if (modalSharingStatus === 'Shared' || modalSharingStatus === 'Delivered') {
                          return (
                            <>
                              <button
                                type="button"
                                disabled
                                style={{
                                  background: modalSharingStatus === 'Delivered' ? '#1D4ED8' : '#059669',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  padding: '10px 18px',
                                  borderRadius: '8px',
                                  fontWeight: 700,
                                  fontSize: '0.88rem',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  opacity: 0.92,
                                  cursor: 'default',
                                }}
                              >
                                <CheckCircle2 size={16} /> {modalSharingStatus}
                              </button>
                              {modalSharingStatus === 'Shared' && (
                                <button
                                  type="button"
                                  className="notice-modal-print-btn"
                                  onClick={() => handleMarkNoticeDelivered(latestGeneratedNotice)}
                                >
                                  <CheckCircle2 size={15} color="#1D4ED8" />
                                  <span>Confirm Delivery</span>
                                </button>
                              )}
                            </>
                          );
                        }
                        return (
                          <button
                            type="button"
                            onClick={() => handleSendNoticeToClient(latestGeneratedNotice)}
                            disabled={isSendingNoticeToClient}
                            style={{
                              background: '#059669',
                              color: '#FFFFFF',
                              border: 'none',
                              padding: '10px 20px',
                              borderRadius: '8px',
                              fontWeight: 700,
                              fontSize: '0.88rem',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '8px',
                              boxShadow: '0 2px 8px rgba(5, 150, 105, 0.35)',
                            }}
                          >
                            <Send size={16} /> {isSendingNoticeToClient ? noticeStrings.sending : 'Share with Client'}
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : selectedMenu === 'ai-assistant' || selectedMenu?.startsWith('ai-') ? (
          /* ========================================================= */
          /* AI LEGAL ASSISTANT (न्याय मित्र) VIEW                     */
          /* Matches Reference Screenshots:                           */
          /* Screenshot 1: AI Legal Assistant Quick Action Button     */
          /* Screenshots 2-6: Interactive Statutory Chat + Prompt Row */
          /* ========================================================= */
          <AILegalAssistantView
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
          />
        ) : selectedMenu === 'judgments' || selectedMenu === 'judgments-precedents' || selectedMenu?.startsWith('judgment') ? (
          /* ========================================================= */
          /* Judgments & Precedents VIEW (Exact Match to Screenshot 2) */
          /* ========================================================= */
          <JudgmentsPrecedentsView
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            showToast={showToast}
          />
        ) : selectedMenu === 'ecourts-services' || selectedMenu === 'ecourts-search' || selectedMenu?.startsWith('ecourts') ? (
          /* ========================================================= */
          /* eCourts Services VIEW (Exact Match to Screenshots 2 & 3)  */
          /* ========================================================= */
          <ECourtsServicesView
            currentUser={user}
            casesList={casesList}
            onOpenCases={() => {
              setSelectedMenu('cases-my');
              navigate('/cases');
            }}
            onTrackCase={async (record) => {
              const advocateUid = String(user?.uid || user?.id || '').trim();
              const advocateEmail = String(user?.email || '').toLowerCase().trim();
              const advocateName = user?.name || displayUser?.name || 'Advocate';
              const newCasePayload = {
                id: `case-${Date.now()}`,
                internalCaseId: record.caseNumber || `NS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`,
                caseNumber: record.caseNumber,
                cnrNumber: record.cnrNumber || 'PENDING-FILING',
                matterType: record.acts || 'Court Matter (eCourts Synced)',
                status: record.status || 'Hearing Scheduled',
                court: (record.courtName || '').replace(/\n/g, ' '),
                parties: `${record.petitioner || 'Petitioner'} v. ${record.respondent || 'Respondent'}`,
                client: record.petitioner || 'Client',
                opponentName: record.respondent || 'Respondent',
                filingDate: record.filingDate || '',
                nextHearingDate: record.nextHearingDate || 'TBD',
                stage: record.purposeOfHearing || 'Cause List Synced',
                acts: record.acts || '',
                advocateId: advocateUid,
                advocateUid,
                advocateEmail,
                advocate: advocateName,
                advocateName,
              };
              const saved = await nyaySetuDataService.saveCase(newCasePayload);
              setCasesList((prev) => [saved || newCasePayload, ...prev.filter((c) => c.caseNumber !== newCasePayload.caseNumber)]);
            }}
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            showToast={showToast}
          />
        ) : selectedMenu === 'legal-library' || selectedMenu === 'acts-browser' || selectedMenu?.startsWith('legal-library') ? (
          /* ========================================================= */
          /* INDIAN LAWS & CODES VIEW (Exact Match to Screenshots 2-10)*/
          /* ========================================================= */
          <IndianLawsAndCodesView
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            showToast={showToast}
          />
        ) : selectedMenu === 'legal-aid-assignments' ? (
          /* ========================================================= */
          /* ADVOCATE FREE LEGAL AID ASSIGNMENTS (DLSA / NALSA)        */
          /* ========================================================= */
          <AdvocateLegalAidAssignmentsView
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            showToast={showToast}
            advocateName={user?.name || 'Adv. Rajeshwar Rao'}
          />
        ) : selectedMenu === 'messages' || selectedMenu?.startsWith('messages') ? (
          /* ========================================================= */
          /* ADVOCATE CLIENT MESSAGES & REAL-TIME CHAT                 */
          /* ========================================================= */
          renderAdvocateMessagesView()
        ) : selectedMenu === 'settings' ? (
          /* ========================================================= */
          /* ADVOCATE PRACTICE SETTINGS                                */
          /* ========================================================= */
          <AdvocateSettingsView
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            onOpenTermsModal={() => setShowTermsModal(true)}
            showToast={showToast}
          />
        ) : selectedMenu === 'admin-advocates' ? (
          /* ========================================================= */
          /* 1. ADVOCATE MANAGEMENT VIEW (Admin Panel)                 */
          /* ========================================================= */
          <AdvocateManagementView
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            showToast={showToast}
          />
        ) : selectedMenu === 'admin-clients' ? (
          /* ========================================================= */
          /* 2. CLIENT MANAGEMENT VIEW (Admin Panel)                   */
          /* ========================================================= */
          <ClientManagementView
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            showToast={showToast}
          />
        ) : selectedMenu === 'admin-citizens' ? (
          /* ========================================================= */
          /* 3. CITIZEN MANAGEMENT VIEW (Admin Panel)                  */
          /* ========================================================= */
          <CitizenManagementView
            onBackToDashboard={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            showToast={showToast}
          />
        ) : (
        <div className="advocate-container">
          {/* ADVOCATE HERO BANNER (Matches Screenshot 1) */}
          <div className="advocate-hero-banner">
            <div className="hero-banner-content">
              <h1 className="hero-banner-title">
                {t('welcomeBack', 'Welcome back,')}<br />
                {t('roleAdvocate', 'Advocate!')}
              </h1>
              <p className="hero-banner-subtitle">
                {t('heroCommitment', "Justice is not just a right, it's our commitment.")}
              </p>
            </div>

            <div className="hero-banner-actions">
              <button
                type="button"
                className="hero-btn-new-case"
                onClick={() => {
                  setSelectedMenu('add-case');
                  navigate('/add-case');
                }}
              >
                <PlusCircle size={16} strokeWidth={2.4} />
                <span>{t('newCase', '+ New Case')}</span>
              </button>

              <button
                type="button"
                className="hero-btn-generate-notice"
                onClick={() => {
                  setSelectedMenu('notice-generator');
                  navigate('/notice-generator');
                }}
              >
                <FileText size={16} strokeWidth={2.2} />
                <span>{t('generateNotice', 'Generate Notice')}</span>
              </button>
            </div>
          </div>
        {/* ========================================================= */}
        {/* 2. METRICS SUMMARY GRID (6 Cards - Full width on Web)     */}
        {/* ========================================================= */}
        <div className="metrics-grid">
          {/* Card 1: Total Cases */}
          <div
            className="metric-card"
            onClick={() => navigate('/cases')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(212, 175, 55, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Folder size={19} color="#C5A059" fill="#C5A059" />
              </div>
              <ChevronRight size={14} color="#CBD5E1" />
            </div>
            <div>
              <div className="metric-card-value">4</div>
              <div className="metric-card-label">{t('totalCases', 'Total Cases')}</div>
            </div>
          </div>

          {/* Card 2: Active Cases */}
          <div
            className="metric-card"
            onClick={() => navigate('/cases')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(27, 59, 111, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Gavel size={19} color="#1B3B6F" />
              </div>
              <ChevronRight size={14} color="#CBD5E1" />
            </div>
            <div>
              <div className="metric-card-value">4</div>
              <div className="metric-card-label">{t('activeCases', 'Active Cases')}</div>
            </div>
          </div>

          {/* Card 3: Upcoming Hearings */}
          <div
            className="metric-card"
            onClick={() => navigate('/calendar')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(239, 68, 68, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CalendarIcon size={19} color="#DC2626" />
              </div>
              <ChevronRight size={14} color="#CBD5E1" />
            </div>
            <div>
              <div className="metric-card-value">3</div>
              <div className="metric-card-label">{t('upcomingHearings', 'Upcoming Hearings')}</div>
            </div>
          </div>

          {/* Card 4: Pending Tasks */}
          <div
            className="metric-card"
            onClick={() => navigate('/cases')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(249, 115, 22, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AlertCircle size={19} color="#D97706" />
              </div>
              <ChevronRight size={14} color="#CBD5E1" />
            </div>
            <div>
              <div className="metric-card-value">7</div>
              <div className="metric-card-label">{t('pendingTasks', 'Pending Tasks')}</div>
            </div>
          </div>

          {/* Card 5: Today's Appointments */}
          <div
            className="metric-card"
            onClick={() => navigate('/consultations')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(34, 197, 94, 0.14)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Phone size={19} color="#16A34A" />
              </div>
              <ChevronRight size={14} color="#CBD5E1" />
            </div>
            <div>
              <div className="metric-card-value">3</div>
              <div className="metric-card-label">{t('todayAppointments', "Today's Appointments")}</div>
            </div>
          </div>

          {/* Card 6: Unpaid Fees */}
          <div
            className="metric-card"
            onClick={() => navigate('/payments')}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(212, 175, 55, 0.18)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Wallet size={19} color="#B89025" />
              </div>
              <ChevronRight size={14} color="#CBD5E1" />
            </div>
            <div>
              <div className="metric-card-value">₹1.45L</div>
              <div className="metric-card-label">{t('unpaidFees', 'Unpaid Fees')}</div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 3. QUICK ACTIONS (Full Width Row across Desktop)          */}
        {/* ========================================================= */}
        <div className="quick-actions-section section-container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
            }}
          >
            <span style={{ fontSize: '16px', fontWeight: 700, color: '#0A192F' }}>
              {t('quickActions', 'Quick Actions')}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '11.5px', color: '#94A3B8' }}>{t('swipeServices', 'Swipe or use arrows to view all 10 services')}</span>
            </div>
          </div>

          {/* Scrollable Container with Desktop Nav Arrows */}
          <div className="quick-actions-wrapper">
            {/* Left Arrow Button (Desktop) */}
            <button
              type="button"
              className="quick-scroll-btn quick-scroll-left"
              onClick={() => scrollQuickActions('left')}
              title="Scroll left"
            >
              <ChevronLeft size={18} />
            </button>

            {/* Horizontal Scrollable Actions Row */}
            <div className="quick-actions-row" ref={quickActionsRef}>
              {quickActionsList.map((action, idx) => {
                const IconComponent = action.icon;
                return (
                  <div
                    key={idx}
                    className="quick-action-card"
                    onClick={() => {
                      if (action.route === '/add-case') {
                        setSelectedMenu('add-case');
                        navigate('/add-case');
                      } else if (action.route === '/ai-assistant') {
                        setSelectedMenu('ai-assistant');
                        navigate('/ai-assistant');
                      } else if (action.route === '/documents') {
                        setSelectedMenu('documents-panel');
                        navigate('/documents');
                      } else if (action.route === '/cases') {
                        setSelectedMenu('cases-my');
                        navigate('/cases');
                      } else if (action.route === '/consultations') {
                        setSelectedMenu('consultation-appointments');
                        navigate('/consultations');
                      } else if (action.route === '/notice-generator') {
                        setSelectedMenu('notice-generator');
                        navigate('/notice-generator');
                      } else if (action.route === '/judgments' || action.route === '/judgments-precedents') {
                        setSelectedMenu('judgments');
                        navigate('/judgments');
                      } else if (action.route === '/ecourts-search' || action.route === '/ecourts-services') {
                        setSelectedMenu('ecourts-services');
                        navigate('/ecourts-search');
                      } else if (action.route === '/acts-browser' || action.route === '/legal-library') {
                        setSelectedMenu('legal-library');
                        navigate('/acts-browser');
                      } else {
                        navigate(action.route);
                      }
                    }}
                  >
                    <div className="quick-action-icon-box">
                      <IconComponent size={22} color="#0A192F" />
                    </div>
                    <span className="quick-action-label">
                      {action.translationKey ? t(action.translationKey, action.label) : action.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Right Arrow Button (Desktop) */}
            <button
              type="button"
              className="quick-scroll-btn quick-scroll-right"
              onClick={() => scrollQuickActions('right')}
              title="Scroll right"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 4. MAIN CONTENT SPLIT (Two-Column Grid on Desktop)         */}
        {/* ========================================================= */}
        <div className="dashboard-content-split">
          {/* LEFT COLUMN: Hearings & Active Cases */}
          <div className="desktop-full-column">
            {/* Upcoming Hearings Section */}
            <div className="section-container">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px',
                }}
              >
                <span style={{ fontSize: '16px', fontWeight: 700, color: '#0A192F' }}>
                  Upcoming Hearings
                </span>
                <span
                  onClick={() => navigate('/calendar')}
                  style={{ fontSize: '13px', fontWeight: 600, color: '#C5A059', cursor: 'pointer' }}
                >
                  View Calendar →
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Hearing 1: 28 NOV CRA/892/2024 */}
                <div
                  className="dashboard-list-card"
                  onClick={() => navigate('/cases')}
                >
                  <div
                    style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      borderRadius: '14px',
                      padding: '8px 14px',
                      textAlign: 'center',
                      minWidth: '52px',
                      flexShrink: 0,
                    }}
                  >
                    <div style={{ fontSize: '19px', fontWeight: 800, color: '#DC2626', lineHeight: 1 }}>
                      28
                    </div>
                    <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#DC2626', marginTop: '3px' }}>
                      NOV
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#0A192F' }}>
                        CRA/892/2024
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#DC2626',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontWeight: 600,
                        }}
                      >
                        10:30 AM
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 500,
                        color: '#334155',
                        marginTop: '3px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Prashant K. Sawant v. State of Maharashtra & Anr.
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#94A3B8',
                        marginTop: '2px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Sessions Court, Greater Mumbai • Court Room 304
                    </div>
                  </div>

                  <ChevronRight size={16} color="#CBD5E1" />
                </div>

                {/* Hearing 2: 04 DEC CC/318/2023 */}
                <div
                  className="dashboard-list-card"
                  onClick={() => navigate('/cases')}
                >
                  <div
                    style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      borderRadius: '14px',
                      padding: '8px 14px',
                      textAlign: 'center',
                      minWidth: '52px',
                      flexShrink: 0,
                    }}
                  >
                    <div style={{ fontSize: '19px', fontWeight: 800, color: '#DC2626', lineHeight: 1 }}>
                      04
                    </div>
                    <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#DC2626', marginTop: '3px' }}>
                      DEC
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#0A192F' }}>
                        CC/318/2023
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#2563EB',
                          backgroundColor: 'rgba(37, 99, 235, 0.1)',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontWeight: 600,
                        }}
                      >
                        02:15 PM
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 500,
                        color: '#334155',
                        marginTop: '3px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Deepak V. Mehta v. Rameshwar Builders Ltd
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#94A3B8',
                        marginTop: '2px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Metropolitan Magistrate Court, Special NI Court 12
                    </div>
                  </div>

                  <ChevronRight size={16} color="#CBD5E1" />
                </div>
              </div>
            </div>

            {/* Active Cases Section */}
            <div className="section-container">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px',
                }}
              >
                <span style={{ fontSize: '16px', fontWeight: 700, color: '#0A192F' }}>
                  Active Cases
                </span>
                <span
                  onClick={() => navigate('/cases')}
                  style={{ fontSize: '13px', fontWeight: 600, color: '#C5A059', cursor: 'pointer' }}
                >
                  View All Cases →
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Case 1: CS/1402/2023 */}
                <div
                  className="dashboard-list-card"
                  onClick={() => navigate('/cases')}
                >
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(10, 25, 47, 0.07)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Gavel size={22} color="#0A192F" />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#0A192F' }}>
                        CS/1402/2023
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#15803D',
                          backgroundColor: 'rgba(21, 128, 61, 0.1)',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontWeight: 600,
                        }}
                      >
                        Evidence Stage
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#334155',
                        marginTop: '3px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      M/s Vardhaman Logistics v. QuickFreight Movers Ltd.
                    </div>
                    <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
                      Commercial Division • Bombay High Court
                    </div>
                  </div>

                  <ChevronRight size={16} color="#CBD5E1" />
                </div>
                {/* Case 2: CRA/892/2024 */}
                <div
                  className="dashboard-list-card"
                  onClick={() => navigate('/cases')}
                >
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(10, 25, 47, 0.07)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Gavel size={22} color="#0A192F" />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 700, color: '#0A192F' }}>
                        CRA/892/2024
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          color: '#D97706',
                          backgroundColor: 'rgba(217, 119, 6, 0.1)',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          fontWeight: 600,
                        }}
                      >
                        Arguments Stage
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 500,
                        color: '#334155',
                        marginTop: '3px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Prashant K. Sawant v. State of Maharashtra & Anr.
                    </div>
                    <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
                      Sessions Court, Greater Mumbai
                    </div>
                  </div>

                  <ChevronRight size={16} color="#CBD5E1" />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Performance & Inflow Charts */}
          <div className="desktop-full-column">
            {/* 1. Case & Practice Performance Card */}
            <div className="performance-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '16px', fontWeight: 700, color: '#0A192F' }}>
                  Case & Practice Performance
                </span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#C5A059' }}>
                  FY 2026-27
                </span>
              </div>
              {/* Ratio Bar */}
              <div style={{ marginTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#1B3B6F' }}>
                    Active: 18 Cases (74%)
                  </span>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#15803D' }}>
                    Disposed: 6 Cases (26%)
                  </span>
                </div>
                <div
                  style={{
                    height: '11px',
                    borderRadius: '6px',
                    overflow: 'hidden',
                    display: 'flex',
                    gap: '2px',
                    marginTop: '8px',
                  }}
                >
                  <div style={{ width: '74%', backgroundColor: '#1B3B6F' }} />
                  <div style={{ width: '26%', backgroundColor: '#15803D' }} />
                </div>
              </div>

              {/* Monthly Consultation Inflow */}
              <div style={{ marginTop: '20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>
                  Monthly Consultation Inflow (in ₹ Lakhs)
                </div>

                <div className="inflow-chart-container">
                  {/* Jul */}
                  <div className="inflow-bar-group">
                    <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 600 }}>₹1.8L</span>
                    <div
                      className="inflow-bar"
                      style={{
                        height: '52px',
                        backgroundColor: '#9BA7B7',
                      }}
                    />
                    <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginTop: '6px' }}>
                      Jul
                    </span>
                  </div>

                  {/* Aug */}
                  <div className="inflow-bar-group">
                    <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 600 }}>₹2.4L</span>
                    <div
                      className="inflow-bar"
                      style={{
                        height: '70px',
                        backgroundColor: '#9BA7B7',
                      }}
                    />
                    <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginTop: '6px' }}>
                      Aug
                    </span>
                  </div>

                  {/* Sep */}
                  <div className="inflow-bar-group">
                    <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 600 }}>₹2.1L</span>
                    <div
                      className="inflow-bar"
                      style={{
                        height: '62px',
                        backgroundColor: '#9BA7B7',
                      }}
                    />
                    <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginTop: '6px' }}>
                      Sep
                    </span>
                  </div>

                  {/* Oct */}
                  <div className="inflow-bar-group">
                    <span style={{ fontSize: '10.5px', color: '#94A3B8', fontWeight: 600 }}>₹3.1L</span>
                    <div
                      className="inflow-bar"
                      style={{
                        height: '92px',
                        backgroundColor: '#9BA7B7',
                      }}
                    />
                    <span style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginTop: '6px' }}>
                      Oct
                    </span>
                  </div>

                  {/* Nov */}
                  <div className="inflow-bar-group">
                    <span style={{ fontSize: '11px', color: '#B89025', fontWeight: 700 }}>₹4.2L</span>
                    <div
                      className="inflow-bar"
                      style={{
                        height: '115px',
                        background: 'linear-gradient(180deg, #F3E5AB 0%, #D4AF37 50%, #AA8012 100%)',
                        boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)',
                      }}
                    />
                    <span style={{ fontSize: '12px', color: '#0A192F', fontWeight: 700, marginTop: '6px' }}>
                      Nov
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Today's Scheduled Consultation */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '20px',
                padding: '22px 24px',
                border: '1px solid #EFECE6',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14.5px', fontWeight: 700, color: '#0A192F' }}>
                  Next Client Consultation
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#15803D',
                    backgroundColor: 'rgba(34, 197, 94, 0.12)',
                    padding: '3px 10px',
                    borderRadius: '6px',
                  }}
                >
                  Today, 4:30 PM
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '14px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(27, 59, 111, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Phone size={20} color="#1B3B6F" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0A192F' }}>
                    Deepak V. Mehta (Rameshwar Builders)
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                    Matter: NI Act Section 138 Notice Defense Strategy
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => navigate('/consultations')}
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#0A192F',
                    color: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 2px 8px rgba(10, 25, 47, 0.2)',
                  }}
                >
                  <Phone size={14} color="#D4AF37" />
                  <span>Join Consultation</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/calendar')}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(10, 25, 47, 0.05)',
                    color: '#0A192F',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    border: '1px solid #E2E8F0',
                    cursor: 'pointer',
                  }}
                >
                  Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}
        {/* ========================================================= */}
        {/* MOBILE BOTTOM NAVIGATION BAR (Visible ONLY on Mobile < 768px) */}
        {/* ========================================================= */}
        {selectedPersona === 'client' ? (
          <nav
            className="mobile-bottom-nav"
            aria-label="Client Mobile Navigation"
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              width: '100%',
              maxWidth: '100%',
              margin: '0 auto',
              backgroundColor: '#FFFFFF',
              borderTop: '1px solid rgba(212, 175, 55, 0.35)',
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'center',
              height: '62px',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              zIndex: 100,
              boxShadow: '0 -4px 16px rgba(10, 25, 47, 0.06)',
              boxSizing: 'border-box',
            }}
          >
            {[
              {
                id: 'client-dashboard',
                label: 'Dashboard',
                icon: LayoutGrid,
                isActive: selectedMenu === 'client-dashboard' || selectedMenu === 'dashboard',
              },
              {
                id: 'client-cases',
                label: 'My Cases',
                icon: Briefcase,
                isActive: selectedMenu === 'client-cases' || selectedMenu === 'cases',
              },
              {
                id: 'client-documents',
                label: 'Documents',
                icon: Folder,
                isActive:
                  selectedMenu === 'client-documents' ||
                  selectedMenu === 'client-upload-document' ||
                  selectedMenu === 'upload-case-document' ||
                  selectedMenu === 'upload-document',
              },
              {
                id: 'client-appointments',
                label: 'Appointments',
                icon: CalendarIcon,
                isActive: selectedMenu === 'client-appointments',
              },
              {
                id: 'client-profile',
                label: 'Profile',
                icon: User,
                isActive: selectedMenu === 'client-profile' || selectedMenu === 'profile',
              },
            ].map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedMenu(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-current={item.isActive ? 'page' : undefined}
                  aria-label={item.label}
                  style={{
                    flex: item.id === 'client-appointments' ? '1.22 1 0' : '1 1 0',
                    minWidth: 0,
                    background: 'transparent',
                    border: 'none',
                    padding: '4px 1px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    gap: '2px',
                    fontFamily: 'inherit',
                  }}
                >
                  <div
                    style={{
                      backgroundColor: item.isActive ? 'rgba(212, 175, 55, 0.22)' : 'transparent',
                      borderRadius: '12px',
                      padding: '3px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background-color 0.2s ease',
                    }}
                  >
                    <IconComponent
                      size={18}
                      color={item.isActive ? '#0A192F' : '#94A3B8'}
                      strokeWidth={item.isActive ? 2.3 : 2}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 'clamp(9px, 2.5vw, 10.5px)',
                      lineHeight: 1.2,
                      letterSpacing: '-0.25px',
                      fontWeight: item.isActive ? 700 : 500,
                      color: item.isActive ? '#0A192F' : '#94A3B8',
                      whiteSpace: 'nowrap',
                      maxWidth: '100%',
                    }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        ) : selectedPersona === 'citizen' ? (
          <nav
            className="mobile-bottom-nav"
            aria-label="Citizen Mobile Navigation"
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              width: '100%',
              maxWidth: '100%',
              margin: '0 auto',
              backgroundColor: '#FFFFFF',
              borderTop: '1px solid rgba(212, 175, 55, 0.35)',
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'center',
              height: '62px',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              zIndex: 100,
              boxShadow: '0 -4px 16px rgba(10, 25, 47, 0.06)',
              boxSizing: 'border-box',
            }}
          >
            {[
              {
                id: 'citizen-dashboard',
                label: 'Dashboard',
                icon: LayoutGrid,
                flexWeight: '1 1 0',
                isActive:
                  selectedMenu === 'citizen-dashboard' ||
                  selectedMenu === 'dashboard' ||
                  !selectedMenu,
              },
              {
                id: 'citizen-find-advocate',
                label: 'Find Advocate',
                icon: Scale,
                flexWeight: '1.15 1 0',
                isActive: selectedMenu === 'citizen-find-advocate',
              },
              {
                id: 'citizen-appointments',
                label: 'My Appointments',
                icon: CalendarIcon,
                flexWeight: '1.35 1 0',
                isActive: selectedMenu === 'citizen-appointments',
              },
              {
                id: 'citizen-library',
                label: 'Legal Library',
                icon: BookOpen,
                flexWeight: '1.12 1 0',
                isActive: selectedMenu === 'citizen-library',
              },
              {
                id: 'citizen-profile',
                label: 'Profile',
                icon: User,
                flexWeight: '0.85 1 0',
                isActive:
                  selectedMenu === 'citizen-profile' ||
                  selectedMenu === 'profile' ||
                  selectedMenu?.startsWith('profile-'),
              },
            ].map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedMenu(item.id);
                    setIsMobileMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-current={item.isActive ? 'page' : undefined}
                  aria-label={item.label}
                  style={{
                    flex: item.flexWeight,
                    minWidth: 0,
                    background: 'transparent',
                    border: 'none',
                    padding: '4px 1px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    gap: '2px',
                    fontFamily: 'inherit',
                  }}
                >
                  <div
                    style={{
                      backgroundColor: item.isActive ? 'rgba(212, 175, 55, 0.22)' : 'transparent',
                      borderRadius: '12px',
                      padding: '3px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background-color 0.2s ease',
                    }}
                  >
                    <IconComponent
                      size={18}
                      color={item.isActive ? '#0A192F' : '#94A3B8'}
                      strokeWidth={item.isActive ? 2.3 : 2}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 'clamp(8.5px, 2.35vw, 10.5px)',
                      lineHeight: 1.2,
                      letterSpacing: '-0.25px',
                      fontWeight: item.isActive ? 700 : 500,
                      color: item.isActive ? '#0A192F' : '#94A3B8',
                      whiteSpace: 'nowrap',
                      maxWidth: '100%',
                    }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        ) : selectedPersona === 'admin' ? (
          <nav
            className="mobile-bottom-nav"
            aria-label="Admin Mobile Navigation"
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              width: '100%',
              maxWidth: '100%',
              margin: '0 auto',
              backgroundColor: '#FFFFFF',
              borderTop: '1px solid rgba(212, 175, 55, 0.35)',
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'center',
              height: '62px',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              zIndex: 100,
              boxShadow: '0 -4px 16px rgba(10, 25, 47, 0.06)',
              boxSizing: 'border-box',
            }}
          >
            {[
              {
                id: 'admin-dashboard',
                label: 'Dashboard',
                icon: LayoutGrid,
                flexWeight: '1 1 0',
                isActive:
                  selectedMenu === 'admin-dashboard' ||
                  selectedMenu === 'dashboard' ||
                  !selectedMenu,
              },
              {
                id: 'admin-advocates',
                label: 'Advocates',
                icon: Scale,
                flexWeight: '1.05 1 0',
                isActive: selectedMenu === 'admin-advocates',
              },
              {
                id: 'admin-cases',
                label: 'Cases',
                icon: Gavel,
                flexWeight: '0.9 1 0',
                isActive: selectedMenu === 'admin-cases',
              },
              {
                id: 'admin-legal-aid',
                label: 'Legal Aid',
                icon: ShieldCheck,
                flexWeight: '1.05 1 0',
                isActive: selectedMenu === 'admin-legal-aid',
              },
              {
                id: 'admin-profile',
                label: 'Profile',
                icon: User,
                flexWeight: '0.9 1 0',
                isActive:
                  selectedMenu === 'admin-profile' ||
                  selectedMenu === 'profile' ||
                  selectedMenu?.startsWith('profile-'),
              },
            ].map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedMenu(item.id);
                    setIsMobileMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-current={item.isActive ? 'page' : undefined}
                  aria-label={item.label}
                  style={{
                    flex: item.flexWeight,
                    minWidth: 0,
                    background: 'transparent',
                    border: 'none',
                    padding: '4px 1px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    gap: '2px',
                    fontFamily: 'inherit',
                  }}
                >
                  <div
                    style={{
                      backgroundColor: item.isActive ? 'rgba(212, 175, 55, 0.22)' : 'transparent',
                      borderRadius: '12px',
                      padding: '3px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background-color 0.2s ease',
                    }}
                  >
                    <IconComponent
                      size={18}
                      color={item.isActive ? '#0A192F' : '#94A3B8'}
                      strokeWidth={item.isActive ? 2.3 : 2}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 'clamp(9px, 2.5vw, 10.5px)',
                      lineHeight: 1.2,
                      letterSpacing: '-0.2px',
                      fontWeight: item.isActive ? 700 : 500,
                      color: item.isActive ? '#0A192F' : '#94A3B8',
                      whiteSpace: 'nowrap',
                      maxWidth: '100%',
                    }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        ) : (
        <div
          className={`mobile-bottom-nav ${(selectedMenu === 'notice-generator' || selectedMenu?.startsWith('notice')) ? 'hide-on-mobile-notice' : ''}`}
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            width: '100%',
            maxWidth: '100%',
            margin: '0 auto',
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid rgba(212, 175, 55, 0.35)',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            height: '62px',
            zIndex: 100,
            boxShadow: '0 -4px 16px rgba(10, 25, 47, 0.06)',
          }}
        >
          {/* 1. Dashboard Tab */}
          <div
            onClick={() => {
              setSelectedMenu('dashboard');
              navigate('/dashboard');
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              gap: '2px',
            }}
          >
            <div
              style={{
                backgroundColor: selectedMenu === 'dashboard' ? 'rgba(212, 175, 55, 0.22)' : 'transparent',
                borderRadius: '12px',
                padding: '3px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LayoutGrid size={18} color={selectedMenu === 'dashboard' ? '#0A192F' : '#94A3B8'} />
            </div>
            <span style={{ fontSize: '10.5px', fontWeight: selectedMenu === 'dashboard' ? 700 : 500, color: selectedMenu === 'dashboard' ? '#0A192F' : '#94A3B8' }}>
              Dashboard
            </span>
          </div>

          {/* 2. Cases Tab */}
          <div
            onClick={() => {
              setSelectedMenu('cases-my');
              navigate('/cases');
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              gap: '2px',
            }}
          >
            <div
              style={{
                backgroundColor: selectedMenu === 'cases' || selectedMenu.startsWith('cases-') ? 'rgba(212, 175, 55, 0.22)' : 'transparent',
                borderRadius: '12px',
                padding: '3px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Gavel size={19} color={selectedMenu === 'cases' || selectedMenu.startsWith('cases-') ? '#0A192F' : '#94A3B8'} />
            </div>
            <span style={{ fontSize: '10.5px', fontWeight: selectedMenu === 'cases' || selectedMenu.startsWith('cases-') ? 700 : 500, color: selectedMenu === 'cases' || selectedMenu.startsWith('cases-') ? '#0A192F' : '#94A3B8' }}>
              Cases
            </span>
          </div>

          {/* 3. Documents Tab (Active in Screenshots 2 & 3) */}
          <div
            onClick={() => {
              setSelectedMenu('documents-panel');
              navigate('/documents');
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              gap: '2px',
            }}
          >
            <div
              style={{
                backgroundColor: selectedMenu === 'documents' || selectedMenu.startsWith('documents') || selectedMenu.startsWith('docs-') ? 'rgba(212, 175, 55, 0.22)' : 'transparent',
                borderRadius: '12px',
                padding: '3px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Folder size={19} color={selectedMenu === 'documents' || selectedMenu.startsWith('documents') || selectedMenu.startsWith('docs-') ? '#0A192F' : '#94A3B8'} fill={selectedMenu === 'documents' || selectedMenu.startsWith('documents') || selectedMenu.startsWith('docs-') ? '#0A192F' : 'none'} />
            </div>
            <span style={{ fontSize: '10.5px', fontWeight: selectedMenu === 'documents' || selectedMenu.startsWith('documents') || selectedMenu.startsWith('docs-') ? 700 : 500, color: selectedMenu === 'documents' || selectedMenu.startsWith('documents') || selectedMenu.startsWith('docs-') ? '#0A192F' : '#94A3B8' }}>
              Documents
            </span>
          </div>

          {/* 4. Calendar Tab */}
          <div
            onClick={() => {
              setSelectedMenu('calendar-appointments');
              navigate('/calendar');
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              gap: '2px',
            }}
          >
            <div
              style={{
                backgroundColor: selectedMenu === 'calendar' || selectedMenu?.startsWith('calendar') || selectedMenu === 'consultation' || selectedMenu?.startsWith('consultation') ? 'rgba(212, 175, 55, 0.22)' : 'transparent',
                borderRadius: '12px',
                padding: '3px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CalendarIcon size={19} color={selectedMenu === 'calendar' || selectedMenu?.startsWith('calendar') || selectedMenu === 'consultation' || selectedMenu?.startsWith('consultation') ? '#0A192F' : '#94A3B8'} />
            </div>
            <span style={{ fontSize: '10.5px', fontWeight: selectedMenu === 'calendar' || selectedMenu?.startsWith('calendar') || selectedMenu === 'consultation' || selectedMenu?.startsWith('consultation') ? 700 : 500, color: selectedMenu === 'calendar' || selectedMenu?.startsWith('calendar') || selectedMenu === 'consultation' || selectedMenu?.startsWith('consultation') ? '#0A192F' : '#94A3B8' }}>
              Calendar
            </span>
          </div>

          {/* 5. Profile Tab */}
          <div
            onClick={() => {
              setSelectedMenu('profile');
              navigate('/profile');
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              gap: '2px',
            }}
          >
            <div
              style={{
                backgroundColor: selectedMenu === 'profile' || selectedMenu.startsWith('profile-') ? 'rgba(212, 175, 55, 0.22)' : 'transparent',
                borderRadius: '12px',
                padding: '3px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <User size={19} color={selectedMenu === 'profile' || selectedMenu.startsWith('profile-') ? '#0A192F' : '#94A3B8'} />
            </div>
            <span style={{ fontSize: '10.5px', fontWeight: selectedMenu === 'profile' || selectedMenu.startsWith('profile-') ? 700 : 500, color: selectedMenu === 'profile' || selectedMenu.startsWith('profile-') ? '#0A192F' : '#94A3B8' }}>
              Profile
            </span>
          </div>
        </div>
        )}
      {/* ========================================================= */}
      {/* LIVE SECURE CONSULTATION MEETING ROOM (Audio Advisory)     */}
      {/* ========================================================= */}
      {activeAppointmentRoom && (
        <div className="live-room-fullscreen-overlay">
          {/* Header */}
          <div className="live-room-header">
            <div className="live-room-header-left">
              <button
                type="button"
                className="live-room-back-btn"
                onClick={handleEndCall}
                title="Leave Room"
                aria-label="Leave Room"
              >
                <ArrowLeft size={22} color="#FFFFFF" />
              </button>
              <div>
                <div className="live-room-title">Live Secure Legal Session</div>
                <div className="live-room-subtitle">
                  <span className="live-room-encrypted-dot" />
                  <span>End-to-End Encrypted (Bar Protected)</span>
                </div>
              </div>
            </div>

            <div className="live-room-header-right">
              <button
                type="button"
                className="live-room-notes-btn"
                onClick={() => showToast('📝 Legal Case Notes & Summary panel opened.')}
                title="Legal Notes"
                aria-label="Legal Notes"
              >
                <SquarePen size={22} color="#D4AF37" />
              </button>
            </div>
          </div>

          {/* Main Stage */}
          <div className="live-room-stage">
            {/* Main Remote Participant (Advocate in Center) */}
            <div className="live-room-center-participant">
              <div className="live-room-avatar-circle">
                <User size={65} color="#D4AF37" />
              </div>

              <h2 className="live-room-participant-name">
                {activeAppointmentRoom.advocateName || "Adv. Rajeshwar Rao"}
              </h2>

              <div className="live-room-participant-role">
                Senior Legal Practitioner • Audio Advisory Session
              </div>

              <div className="live-room-duration-pill">
                Duration: {formatCallDuration(callDurationSeconds)} / 30:00
              </div>
            </div>

            {/* Floating Controls Dock (Matches Screenshot 2) */}
            <div className="live-room-dock-container">
              <div className="live-room-dock">
                {/* 1. Mic Toggle */}
                <button
                  type="button"
                  className={`live-dock-btn ${isRoomMicMuted ? 'muted' : ''}`}
                  onClick={() => {
                    setIsRoomMicMuted(!isRoomMicMuted);
                    showToast(isRoomMicMuted ? '🎤 Microphone unmuted' : '🔇 Microphone muted');
                  }}
                  title={isRoomMicMuted ? 'Unmute Microphone' : 'Mute Microphone'}
                  aria-label="Toggle Microphone"
                >
                  {isRoomMicMuted ? <MicOff size={22} color="#EF4444" /> : <Mic size={22} color="#FFFFFF" />}
                </button>

                {/* 2. Speaker Toggle */}
                <button
                  type="button"
                  className={`live-dock-btn ${isRoomSpeakerMuted ? 'muted' : ''}`}
                  onClick={() => {
                    setIsRoomSpeakerMuted(!isRoomSpeakerMuted);
                    showToast(isRoomSpeakerMuted ? '🔊 Speaker active' : '🔇 Speaker muted');
                  }}
                  title={isRoomSpeakerMuted ? 'Turn Speaker On' : 'Turn Speaker Off'}
                  aria-label="Toggle Speaker"
                >
                  <Volume2 size={22} color={isRoomSpeakerMuted ? '#EF4444' : '#FFFFFF'} />
                </button>

                {/* 4. Share/Upload Document */}
                <button
                  type="button"
                  className="live-dock-btn doc-share"
                  onClick={() => {
                    showToast(`📄 Document "${activeAppointmentRoom.caseNo || 'CS/1402/2023'} Record" shared on screen.`);
                  }}
                  title="Share Case Document"
                  aria-label="Share Case Document"
                >
                  <FileUp size={22} color="#D4AF37" />
                </button>

                {/* 5. End Call Button (Red Circle with Hang Up icon) */}
                <button
                  type="button"
                  className="live-dock-btn end-call-circle"
                  onClick={handleEndCall}
                  title="End Consultation"
                  aria-label="End Consultation"
                >
                  <Phone size={22} color="#FFFFFF" style={{ transform: 'rotate(135deg)' }} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* UPLOAD DOCUMENT MODAL (Encrypted Vault)                   */}
      {/* ========================================================= */}
      {showUploadDocModal && (
        <div className="doc-modal-backdrop" onClick={() => setShowUploadDocModal(false)}>
          <div className="doc-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <div className="doc-modal-title-group">
                <Shield size={22} color="#D4AF37" />
                <h3 className="doc-modal-title">{t('uploadModalTitle', 'Upload Document to Vault')}</h3>
              </div>
              <button
                type="button"
                className="doc-modal-close-btn"
                onClick={() => setShowUploadDocModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUploadDocumentSubmit}>
              {/* Document Name input */}
              <div className="doc-form-group">
                <label className="doc-form-label">
                  {t('docName', 'Document Name')} <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rejoinder Affidavit in Reply"
                  value={newDocTitle}
                  onChange={(e) => setNewDocTitle(e.target.value)}
                  className="doc-form-input"
                />
              </div>

              {/* Category Dropdown */}
              <div className="doc-form-group">
                <label className="doc-form-label">
                  {t('categoryLabel', 'Category')} <span style={{ color: '#DC2626' }}>*</span>
                </label>
                <select
                  value={newDocCategory}
                  onChange={(e) => setNewDocCategory(e.target.value)}
                  className="doc-form-select"
                >
                  <option value="Case Documents">{t('caseDocuments', 'Case Documents')}</option>
                  <option value="Court Documents">{t('courtDocuments', 'Court Documents')}</option>
                  <option value="Legal Notices">{t('legalNotices', 'Legal Notices')}</option>
                  <option value="Identity Documents">{t('identityDocuments', 'Identity Documents')}</option>
                  <option value="Agreements">{t('agreements', 'Agreements')}</option>
                </select>
              </div>

              {/* Associated Case Number */}
              <div className="doc-form-group">
                <label className="doc-form-label">Associated Case Number (Optional)</label>
                <input
                  type="text"
                  placeholder={casesList.length > 0 ? `e.g. ${casesList[0].caseNumber}` : 'Select or enter case number'}
                  value={newDocCaseNumber}
                  onChange={(e) => setNewDocCaseNumber(e.target.value)}
                  className="doc-form-input"
                  list="existing-cases-list"
                />
                <datalist id="existing-cases-list">
                  {casesList.map((c) => (
                    <option key={c.id || c.caseNumber} value={c.caseNumber}>
                      {c.caseNumber}{c.client ? ` - ${c.client}` : ''}
                    </option>
                  ))}
                </datalist>
              </div>

              {/* PDF and Image Selection */}
              <div className="doc-form-group">
                <label className="doc-form-label">Document Type</label>
                <div className="doc-type-toggle-row">
                  <button
                    type="button"
                    className={`doc-type-toggle-btn ${newDocType === 'pdf' ? 'active' : ''}`}
                    onClick={() => setNewDocType('pdf')}
                  >
                    <FileText size={18} color={newDocType === 'pdf' ? '#DC2626' : '#64748B'} />
                    <span>PDF Document (.pdf)</span>
                  </button>
                  <button
                    type="button"
                    className={`doc-type-toggle-btn ${newDocType === 'image' ? 'active' : ''}`}
                    onClick={() => setNewDocType('image')}
                  >
                    <ImageIcon size={18} color={newDocType === 'image' ? '#2563EB' : '#64748B'} />
                    <span>Image Scan (.png, .jpg)</span>
                  </button>
                </div>
              </div>

              {/* File Selection Box */}
              <div className="doc-form-group">
                <label className="doc-form-label">Select File to Encrypt</label>
                <div
                  onClick={() => docFileInputRef.current?.click()}
                  style={{
                    border: '1.5px dashed #CBD5E1',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center',
                    background: '#F8FAFC',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#D4AF37')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#CBD5E1')}
                >
                  <Paperclip size={20} color="#D4AF37" style={{ margin: '0 auto 6px' }} />
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0A192F' }}>
                    {newDocFileName || 'Click to select or drag document file'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                    Supports: PDF, JPG, PNG, DOCX (Max 25 MB • AES-256 Secured)
                  </div>
                </div>
                <input
                  type="file"
                  ref={docFileInputRef}
                  style={{ display: 'none' }}
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setNewDocFileName(file.name);
                      if (!newDocTitle.trim()) {
                        const base = file.name.replace(/\.[^/.]+$/, '');
                        setNewDocTitle(base);
                      }
                      if (file.name.toLowerCase().endsWith('.pdf')) {
                        setNewDocType('pdf');
                      } else if (file.name.match(/\.(png|jpe?g)$/i)) {
                        setNewDocType('image');
                      }
                    }
                  }}
                />
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  className="doc-btn-cancel"
                  onClick={() => {
                    setShowUploadDocModal(false);
                    setNewDocTitle('');
                    setNewDocFileName('');
                  }}
                  style={{
                    flex: 1,
                    padding: '12px 18px',
                    borderRadius: '12px',
                    border: '1.5px solid #E2E8F0',
                    background: '#FFFFFF',
                    color: '#64748B',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  {t('cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="doc-btn-submit"
                  style={{
                    flex: 1,
                    padding: '12px 18px',
                    borderRadius: '12px',
                    border: 'none',
                    background: '#0A192F',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <Lock size={16} color="#D4AF37" />
                  <span>{t('save', 'Save & Encrypt')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PREVIEW DOCUMENT MODAL                                    */}
      {/* ========================================================= */}
      {selectedDocForPreview && (
        <div className="doc-modal-backdrop" onClick={() => setSelectedDocForPreview(null)}>
          <div className="doc-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="doc-modal-header">
              <div className="doc-modal-title-group">
                {selectedDocForPreview.type === 'pdf' ? (
                  <FileText size={22} color="#DC2626" />
                ) : (
                  <ImageIcon size={22} color="#2563EB" />
                )}
                <h3 className="doc-modal-title" style={{ fontSize: '16px' }}>
                  {selectedDocForPreview.title}
                </h3>
              </div>
              <button
                type="button"
                className="doc-modal-close-btn"
                onClick={() => setSelectedDocForPreview(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{
              background: '#F8FAFC',
              borderRadius: '14px',
              padding: '16px',
              border: '1px solid #E2E8F0',
              marginBottom: '20px'
            }}>
              <div className="nyay-responsive-grid-2" style={{ fontSize: '13px' }}>
                <div>
                  <span style={{ color: '#64748B' }}>Category: </span>
                  <strong style={{ color: '#0A192F' }}>{selectedDocForPreview.category}</strong>
                </div>
                <div>
                  <span style={{ color: '#64748B' }}>File Size: </span>
                  <strong style={{ color: '#0A192F' }}>{selectedDocForPreview.size}</strong>
                </div>
                {selectedDocForPreview.caseNumber && (
                  <div>
                    <span style={{ color: '#64748B' }}>Case Number: </span>
                    <strong style={{ color: '#1B3B6F' }}>{selectedDocForPreview.caseNumber}</strong>
                  </div>
                )}
                <div>
                  <span style={{ color: '#64748B' }}>Security: </span>
                  <span style={{ color: '#15803D', fontWeight: 700 }}>🔒 AES-256 Encrypted</span>
                </div>
                <div>
                  <span style={{ color: '#64748B' }}>Date: </span>
                  <span style={{ color: '#0A192F' }}>{selectedDocForPreview.date}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B' }}>Court: </span>
                  <span style={{ color: '#0A192F' }}>{selectedDocForPreview.court}</span>
                </div>
                <div>
                  <span style={{ color: '#64748B' }}>Status: </span>
                  <span className={`vault-doc-status-badge ${selectedDocForPreview.status === 'Reviewed' ? 'reviewed' : selectedDocForPreview.status === 'Correction Required' ? 'correction' : 'pending'}`}>
                    {selectedDocForPreview.status || 'Pending'}
                  </span>
                </div>
              </div>
              {selectedDocForPreview.description && (
                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #E2E8F0', fontSize: '12.5px', color: '#475569' }}>
                  {selectedDocForPreview.description}
                </div>
              )}
            </div>

            {/* Cryptographically Verified Record */}
            <div style={{
              minHeight: '130px',
              background: '#0A192F',
              borderRadius: '14px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              padding: '20px',
              textAlign: 'center',
              gap: '8px'
            }}>
              <Shield size={32} color="#D4AF37" />
              <div style={{ fontWeight: 700, fontSize: '14px' }}>Cryptographically Verified Legal Record</div>
              <div style={{ fontSize: '11px', color: '#94A3B8', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                SHA-256: {selectedDocForPreview.checksum}
              </div>
            </div>

            {/* Advocate Document Review Controls */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button
                type="button"
                onClick={async () => {
                  await nyaySetuDataService.updateDocumentStatus(selectedDocForPreview.id, 'Reviewed', 'Document verified and accepted by Advocate.');
                  setSelectedDocForPreview((prev) => (prev ? { ...prev, status: 'Reviewed' } : null));
                  showToast('✅ Marked as Reviewed');
                }}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #86EFAC',
                  background: '#F0FDF4',
                  color: '#166534',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <CheckCircle2 size={15} /> Mark Reviewed
              </button>
              <button
                type="button"
                onClick={async () => {
                  const reason = window.prompt('Specify required correction for client:', 'Please upload a clearer or certified copy.');
                  if (reason) {
                    await nyaySetuDataService.updateDocumentStatus(selectedDocForPreview.id, 'Correction Required', reason);
                    setSelectedDocForPreview((prev) => (prev ? { ...prev, status: 'Correction Required' } : null));
                    showToast('⚠️ Correction requested');
                  }
                }}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #FCA5A5',
                  background: '#FEF2F2',
                  color: '#991B1B',
                  fontWeight: 700,
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <AlertCircle size={15} /> Request Correction
              </button>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setSelectedDocForPreview(null)}
                style={{
                  flex: 1,
                  padding: '11px 16px',
                  borderRadius: '12px',
                  border: '1.5px solid #E2E8F0',
                  background: '#FFFFFF',
                  color: '#64748B',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
              {(selectedDocForPreview.isLegalNotice || selectedDocForPreview.category?.includes('Notice')) && !nyaySetuDataService.isNoticeSharedWithClient(selectedDocForPreview) && (
                <button
                  type="button"
                  onClick={() => handleSendNoticeToClient(selectedDocForPreview)}
                  style={{
                    flex: 1,
                    padding: '11px 16px',
                    borderRadius: '12px',
                    border: 'none',
                    background: '#059669',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '13.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Send size={15} />
                  <span>Share with Client</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  handleDownloadDocument(selectedDocForPreview);
                  setSelectedDocForPreview(null);
                }}
                style={{
                  flex: 1,
                  padding: '11px 16px',
                  borderRadius: '12px',
                  border: 'none',
                  background: '#0A192F',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Download size={15} color="#D4AF37" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SHARE WITH CLIENT CONFIRMATION MODAL (LEGAL NOTICE)       */}
      {/* ========================================================= */}
      {shareNoticeConfirmTarget && (
        <div
          className="doc-modal-backdrop"
          style={{ zIndex: 9999 }}
          onClick={() => !isSendingNoticeToClient && setShareNoticeConfirmTarget(null)}
        >
          <div
            className="doc-modal-card"
            style={{ maxWidth: '480px', padding: '24px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(5, 150, 105, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Send size={20} color="#059669" />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800, color: '#0A192F' }}>
                  Share Legal Notice with Client
                </h3>
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  Ref: {shareNoticeConfirmTarget.refNo || shareNoticeConfirmTarget.id}
                </span>
              </div>
            </div>

            <p style={{ margin: '0 0 14px 0', fontSize: '14.5px', fontWeight: 600, color: '#1E293B', lineHeight: 1.5 }}>
              Are you sure you want to share this Legal Notice with the selected Client?
            </p>

            <div style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '10px',
              padding: '12px 14px',
              marginBottom: '18px',
              fontSize: '13px',
              color: '#334155',
              lineHeight: 1.6,
            }}>
              <div><strong>Notice:</strong> {shareNoticeConfirmTarget.title}</div>
              <div><strong>Client:</strong> {shareNoticeConfirmTarget.clientName} {shareNoticeConfirmTarget.clientEmail ? `(${shareNoticeConfirmTarget.clientEmail})` : ''}</div>
              <div><strong>Current Status:</strong> {nyaySetuDataService.getNoticeSharingStatus(shareNoticeConfirmTarget)} → <strong>Shared</strong></div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                disabled={isSendingNoticeToClient}
                onClick={() => setShareNoticeConfirmTarget(null)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSendingNoticeToClient}
                onClick={handleConfirmShareNoticeWithClient}
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#059669',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: isSendingNoticeToClient ? 'wait' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
              >
                <Send size={14} /> {isSendingNoticeToClient ? 'Sharing...' : 'Confirm Share'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DELETE DOCUMENT CONFIRMATION MODAL                        */}
      {/* ========================================================= */}
      {docToDelete && (
        <div className="doc-modal-backdrop" onClick={() => setDocToDelete(null)}>
          <div className="doc-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="doc-modal-header">
              <div className="doc-modal-title-group">
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#FEE2E2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Trash2 size={20} color="#DC2626" />
                </div>
                <div>
                  <h3 className="doc-modal-title" style={{ fontSize: '17px', color: '#0A192F', margin: 0 }}>
                    {t('deleteConfirmTitle', 'Delete Encrypted Document')}
                  </h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#64748B' }}>
                    Confirm document deletion from vault
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="doc-modal-close-btn"
                onClick={() => setDocToDelete(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{
              background: '#FFF1F2',
              border: '1px solid #FECDD3',
              borderRadius: '12px',
              padding: '14px 16px',
              marginBottom: '16px',
              fontSize: '13px',
              color: '#9F1239',
              lineHeight: '1.5'
            }}>
              <strong>Warning:</strong> {t('deleteConfirmDesc', 'Are you sure you want to permanently remove this document from your hardware-encrypted vault? This record will be erased.')}
            </div>

            <div style={{
              background: '#F8FAFC',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              padding: '14px 16px',
              marginBottom: '20px'
            }}>
              <div style={{ fontWeight: 700, fontSize: '14px', color: '#0A192F', marginBottom: '8px' }}>
                {docToDelete.title}
              </div>
              <div className="nyay-responsive-grid-2" style={{ fontSize: '12.5px', color: '#64748B', gap: '8px' }}>
                <div>Category: <strong style={{ color: '#0A192F' }}>{docToDelete.category}</strong></div>
                <div>Size: <strong style={{ color: '#0A192F' }}>{docToDelete.size}</strong></div>
                {docToDelete.caseNumber && (
                  <div style={{ gridColumn: 'span 2' }}>
                    Case: <strong style={{ color: '#1B3B6F' }}>{docToDelete.caseNumber}</strong>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setDocToDelete(null)}
                style={{
                  flex: 1,
                  padding: '11px 18px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: '#FFFFFF',
                  color: '#475569',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  cursor: 'pointer'
                }}
              >
                {t('cancel', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeleteDocument(docToDelete.id, docToDelete.title);
                  setDocToDelete(null);
                }}
                style={{
                  flex: 1,
                  padding: '11px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#DC2626',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 14px rgba(220, 38, 38, 0.25)'
                }}
              >
                <Trash2 size={16} />
                <span>{t('delete', 'Delete Document')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 13. EDIT PROFILE DETAILS MODAL                            */}
      {/* ========================================================= */}
      {showEditProfileModal && (
        <div className="modal-overlay" onClick={() => setShowEditProfileModal(false)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px', padding: '24px' }}>
            <div className="modal-header-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileEdit size={20} color="#D4AF37" />
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0A192F', margin: 0 }}>Edit Profile Information</h3>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setShowEditProfileModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editProfileMobile && !isValidMobileNumber(editProfileMobile)) {
                  showToast('⚠️ कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा (उदा. 9820012345)');
                  return;
                }
                if (updateUserProfile) {
                  updateUserProfile({
                    name: editProfileName,
                    mobile: editProfileMobile,
                    email: editProfileEmail,
                    district: editProfileDistrict,
                  });
                }
                setShowEditProfileModal(false);
                showToast('Profile information updated successfully!');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  Full Legal Name
                </label>
                <input
                  type="text"
                  className="new-case-input"
                  value={editProfileName}
                  onChange={(e) => setEditProfileName(e.target.value)}
                  placeholder="e.g. Adv. Rajeshwar Rao"
                  required
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', margin: 0 }}>
                    {currentLocale === 'mr' ? 'नोंदणीकृत मोबाईल नंबर' : currentLocale === 'hi' ? 'पंजीकृत मोबाइल नंबर' : 'Registered Mobile Number'}
                  </label>
                  {editProfileMobile && (
                    <span style={{ fontSize: '11px', fontWeight: 700, color: editProfileMobile.length === 10 ? '#059669' : '#D97706' }}>
                      {editProfileMobile.length}/10
                    </span>
                  )}
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={10}
                  onKeyDown={blockNonNumericKeys}
                  className="new-case-input"
                  value={editProfileMobile}
                  onChange={(e) => setEditProfileMobile(sanitizeMobileInput(e.target.value))}
                  placeholder="e.g. 7057064412"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  Primary Email Address
                </label>
                <input
                  type="email"
                  className="new-case-input"
                  value={editProfileEmail}
                  onChange={(e) => setEditProfileEmail(e.target.value)}
                  placeholder="e.g. rajeshwar.rao@nyaysetu.in"
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                  District / Jurisdiction
                </label>
                <input
                  type="text"
                  className="new-case-input"
                  value={editProfileDistrict}
                  onChange={(e) => setEditProfileDistrict(e.target.value)}
                  placeholder="e.g. Mumbai, Maharashtra"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setShowEditProfileModal(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="new-case-submit-btn"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  <Check size={16} />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 14. COURT MATTER REGISTRATION (Exact Match to Reference)   */}
      {/* ========================================================= */}
      {showAddCaseModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddCaseModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: '#FAF9F6',
            overflowY: 'auto',
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', minHeight: '100%' }}>
            <RegisterNewCaseView
              currentUser={user}
              initialConsultation={selectedConsultationForNewCase}
              onBack={() => {
                setSelectedConsultationForNewCase(null);
                setShowAddCaseModal(false);
              }}
              onViewMyCases={(newCase) => {
                setSelectedConsultationForNewCase(null);
                setShowAddCaseModal(false);
                setSelectedMenu('cases-my');
                navigate('/cases');
              }}
              onBackToDashboard={() => {
                setSelectedConsultationForNewCase(null);
                setShowAddCaseModal(false);
                setSelectedMenu('dashboard');
                navigate('/dashboard');
              }}
              onSaveCase={async (caseFormData) => {
                const advocateEmail = user?.email || '';
                const advocateId = user?.uid || user?.id || '';
                const advocateUid = user?.uid || user?.id || '';
                const advocateName = user?.name || (user?.email?.toLowerCase().includes('shinde') ? 'Adv. Vikramaditya Shinde' : 'Adv. Rajeshwar Rao');

                const internalCaseId = caseFormData.internalCaseId || `NS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
                const caseNumber = caseFormData.caseNumber?.trim() || internalCaseId;
                const cnrNumber = caseFormData.cnrNumber?.trim()?.toUpperCase() || 'PENDING-FILING';
                const status = caseFormData.caseStatus || 'Draft / Preparation';
                const isDraft = status.toLowerCase().includes('draft') || status.toLowerCase().includes('prep');
                const statusType = isDraft
                  ? 'draft'
                  : status.toLowerCase().includes('sched')
                  ? 'scheduled'
                  : status.toLowerCase().includes('pend')
                  ? 'pending'
                  : status.toLowerCase().includes('dispos') || status.toLowerCase().includes('judg')
                  ? 'disposed'
                  : 'filed';

                const clientUid = caseFormData.clientUid || caseFormData.citizenId || caseFormData.clientId || caseFormData.citizenUid || null;

                const createdCase = {
                  id: caseFormData.id || `case-${Date.now()}`,
                  internalCaseId,
                  caseNumber,
                  cnrNumber,
                  matterType: caseFormData.caseType,
                  caseType: caseFormData.caseType,
                  status,
                  statusType,
                  isDraft,
                  parties: `${caseFormData.clientName.trim()} v. ${caseFormData.opponentName.trim()}`,
                  court: caseFormData.designatedCourt,
                  client: caseFormData.clientName.trim(),
                  clientName: caseFormData.clientName.trim(),
                  clientEmail: (caseFormData.clientEmail || '').toLowerCase().trim(),
                  clientUid,
                  clientId: clientUid,
                  citizenId: clientUid,
                  citizenUid: clientUid,
                  clientMobile: caseFormData.clientContact,
                  opponentName: caseFormData.opponentName.trim(),
                  opponentAdvocate: (caseFormData.opponentAdvocate || '').trim(),
                  nextHearingDate: caseFormData.nextHearingDate?.trim() || (isDraft ? 'Pending / TBD' : '10 Dec 2026'),
                  filingDate: caseFormData.filingDate?.trim() || (isDraft ? 'Pending Court Filing' : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })),
                  stage: isDraft ? 'Drafting & Client Verification' : 'Initial Scrutiny & Summons',
                  acts: caseFormData.actsAndSections || 'BNS 2023, BNSS 2023',
                  actsAndSections: (caseFormData.actsAndSections || '').split(',').map((s) => s.trim()).filter(Boolean),
                  description: caseFormData.matterBrief,
                  notes: caseFormData.confidentialNotes,
                  confidentialNotes: caseFormData.confidentialNotes,
                  advocateName: advocateName,
                  advocateEmail: advocateEmail,
                  advocateId: advocateId,
                  advocateUid: advocateUid,
                  consultationId: caseFormData.consultationId || null,
                  citizenConfirmed: true,
                };

                setCasesList((prev) => [
                  createdCase,
                  ...prev.filter((c) => c.id !== createdCase.id && (!createdCase.internalCaseId || c.internalCaseId !== createdCase.internalCaseId) && (!createdCase.caseNumber || c.caseNumber !== createdCase.caseNumber))
                ]);
                await nyaySetuDataService.saveCase(createdCase);

                // Workflow Step 5: Enable Client role for the Citizen account
                if (createdCase.clientEmail) {
                  await nyaySetuDataService.enableClientRoleForCitizen(createdCase.clientEmail, createdCase.clientName, createdCase);
                  if (enableRoleForUser) {
                    await enableRoleForUser(createdCase.clientId || createdCase.clientEmail, 'CLIENT');
                  }
                }

                // Workflow Step 7: Link consultation to this case
                if (caseFormData.consultationId) {
                  await nyaySetuDataService.linkConsultationToCase(caseFormData.consultationId, createdCase);
                }

                setSelectedConsultationForNewCase(null);
                return createdCase;
              }}
              showToast={showToast}
            />
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* SWITCH ECOSYSTEM PERSONA MODAL (Screenshot 2)             */}
      {/* ========================================================= */}
      {showPersonaModal && (
        <div
          className="persona-modal-backdrop"
          onClick={() => setShowPersonaModal(false)}
        >
          <div
            className="persona-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="persona-modal-header">
              <div className="persona-modal-title-group">
                <Shield size={20} color="#D4AF37" className="persona-shield-icon" />
                <h2 className="persona-modal-title">Switch Ecosystem Persona</h2>
              </div>
              <button
                type="button"
                className="persona-modal-close-btn"
                onClick={() => setShowPersonaModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <p className="persona-modal-subtitle">
              NyaySetu seamlessly adapts features and workflows to each role in the legal system.
            </p>

            <div className="persona-options-list">
              {/* Option 1: Advocate / Legal Counsel */}
              <div
                className={`persona-option-card ${selectedPersona === 'advocate' ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedPersona('advocate');
                  if (selectRole) selectRole('advocate');
                  setSelectedMenu('dashboard');
                  showToast('🛡️ Switched Persona to: Advocate / Legal Counsel');
                  setShowPersonaModal(false);
                }}
              >
                <div className={`persona-icon-box ${selectedPersona === 'advocate' ? 'selected' : ''}`}>
                  <Briefcase size={20} />
                </div>
                <div className="persona-info-content">
                  <div className="persona-item-title">Advocate / Legal Counsel</div>
                  <div className="persona-item-desc">
                    Manage court dockets, cause lists, client briefs, and...
                  </div>
                </div>
                {selectedPersona === 'advocate' && (
                  <div className="persona-check-indicator">
                    <Check size={18} color="#D4AF37" strokeWidth={2.5} />
                  </div>
                )}
              </div>

              {/* Option 2: Client / Litigant */}
              <div
                className={`persona-option-card ${selectedPersona === 'client' ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedPersona('client');
                  if (selectRole) selectRole('client');
                  setSelectedMenu('client-dashboard');
                  showToast('👤 Switched Persona to: Client / Litigant');
                  setShowPersonaModal(false);
                }}
              >
                <div className={`persona-icon-box ${selectedPersona === 'client' ? 'selected' : ''}`}>
                  <User size={20} />
                </div>
                <div className="persona-info-content">
                  <div className="persona-item-title">Client / Litigant</div>
                  <div className="persona-item-desc">
                    Track case progress, hearing dates, attorney chats,...
                  </div>
                </div>
                {selectedPersona === 'client' && (
                  <div className="persona-check-indicator">
                    <Check size={18} color="#D4AF37" strokeWidth={2.5} />
                  </div>
                )}
              </div>

              {/* Option 3: Citizen / Public */}
              <div
                className={`persona-option-card ${selectedPersona === 'citizen' ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedPersona('citizen');
                  if (selectRole) selectRole('citizen');
                  setSelectedMenu('citizen-dashboard');
                  showToast('⚖️ Switched Persona to: Citizen / Public');
                  setShowPersonaModal(false);
                }}
              >
                <div className={`persona-icon-box ${selectedPersona === 'citizen' ? 'selected' : ''}`}>
                  <Scale size={20} />
                </div>
                <div className="persona-info-content">
                  <div className="persona-item-title">Citizen / Public</div>
                  <div className="persona-item-desc">
                    Free legal aid, Know Your Rights, AI legal guidance, and...
                  </div>
                </div>
                {selectedPersona === 'citizen' && (
                  <div className="persona-check-indicator">
                    <Check size={18} color="#D4AF37" strokeWidth={2.5} />
                  </div>
                )}
              </div>

              {/* Option 4: Super Admin / Central Registry */}
              <div
                className={`persona-option-card ${selectedPersona === 'admin' ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedPersona('admin');
                  if (selectRole) selectRole('admin');
                  setSelectedMenu('admin-dashboard');
                  showToast('🛡️ Switched Persona to: Super Admin / System Administrator');
                  setShowPersonaModal(false);
                }}
              >
                <div className={`persona-icon-box ${selectedPersona === 'admin' ? 'selected' : ''}`}>
                  <ShieldCheck size={20} />
                </div>
                <div className="persona-info-content">
                  <div className="persona-item-title">System Admin / Central Registry</div>
                  <div className="persona-item-desc">
                    System-wide oversight, verify advocates, assign legal aid, manage subscriptions & platform metrics...
                  </div>
                </div>
                {selectedPersona === 'admin' && (
                  <div className="persona-check-indicator">
                    <Check size={18} color="#D4AF37" strokeWidth={2.5} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      
      
      {/* ========================================================= */}
      {/* CASE DETAILS MODAL (Opens on Case Card Click)            */}
      {/* ========================================================= */}
      {selectedCaseDetail && (
        <div className="modal-overlay" onClick={() => setSelectedCaseDetail(null)}>
          <div
            className="case-details-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '560px',
              width: '92%',
              maxHeight: '85vh',
              overflowY: 'auto',
              padding: '24px 22px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
              border: '1.5px solid #F1E9DB'
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', borderBottom: '1px solid #F1F5F9', paddingBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Scale size={24} color="#D4AF37" />
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0A192F', margin: 0 }}>
                    {selectedCaseDetail.caseNumber}
                  </h3>
                  <span style={{ fontSize: '11.5px', color: '#B45309', fontFamily: 'monospace', fontWeight: 600 }}>
                    CNR: {selectedCaseDetail.cnrNumber}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCaseDetail(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Matter Info Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '22px' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>PARTIES INVOLVED</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0A192F', marginTop: '2px', lineHeight: '1.4' }}>
                  {selectedCaseDetail.parties}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div style={{ backgroundColor: '#F8FAFC', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Matter Classification</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#0A192F', marginTop: '2px' }}>
                    {selectedCaseDetail.matterType}
                  </div>
                </div>
                <div style={{ backgroundColor: '#F8FAFC', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Current Status</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E3A8A', marginTop: '2px' }}>
                    {selectedCaseDetail.status}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>COURT & FORUM</div>
                <div style={{ fontSize: '13.5px', color: '#334155', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                  <Building2 size={15} color="#D4AF37" />
                  <span>{selectedCaseDetail.court}</span>
                </div>
              </div>

              {selectedCaseDetail.stage && (
                <div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>CURRENT HEARING STAGE</div>
                  <div style={{ fontSize: '13px', color: '#0A192F', fontWeight: 600, marginTop: '2px' }}>
                    ⚖️ {selectedCaseDetail.stage}
                  </div>
                </div>
              )}

              {selectedCaseDetail.acts && (
                <div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>APPLICABLE ACTS & SECTIONS</div>
                  <div style={{ fontSize: '12.5px', color: '#B45309', fontWeight: 600, marginTop: '2px', backgroundColor: 'rgba(212, 175, 55, 0.08)', padding: '6px 10px', borderRadius: '8px' }}>
                    📜 {selectedCaseDetail.acts}
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>CLIENT NAME</div>
                  <div style={{ fontSize: '13px', color: '#0A192F', fontWeight: 600, marginTop: '2px' }}>
                    {selectedCaseDetail.client || 'Client on Record'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>NEXT HEARING DATE</div>
                  <div style={{ fontSize: '13px', color: '#E11D48', fontWeight: 700, marginTop: '2px' }}>
                    🗓️ {selectedCaseDetail.nextHearingDate}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {editingCaseStatus ? (
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '1.5px solid #CBD5E1',
                  borderRadius: '14px',
                  padding: '16px',
                  marginBottom: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: '13.5px', color: '#0A192F' }}>
                    ⚖️ Update Case Status &amp; Hearing Date
                  </strong>
                  <button
                    type="button"
                    onClick={() => setEditingCaseStatus(false)}
                    style={{ background: 'none', border: 'none', fontSize: '12px', color: '#64748B', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#475569', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                    Current Case Status *
                  </label>
                  <select
                    value={editCaseStatusValue}
                    onChange={(e) => setEditCaseStatusValue(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#0A192F',
                      background: '#FFFFFF',
                    }}
                  >
                    <option value="Draft / Preparation">Draft / Preparation</option>
                    <option value="Filed">Filed</option>
                    <option value="Pending Scrutiny">Pending Scrutiny</option>
                    <option value="Hearing Scheduled">Hearing Scheduled</option>
                    <option value="Evidence / Cross-Examination">Evidence / Cross-Examination</option>
                    <option value="Final Arguments">Final Arguments</option>
                    <option value="Judgment Delivered">Judgment Delivered</option>
                    <option value="Disposed">Disposed</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#475569', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                    Next Hearing Date
                  </label>
                  <input
                    type="text"
                    value={editCaseHearingDate}
                    onChange={(e) => setEditCaseHearingDate(e.target.value)}
                    placeholder="e.g. 15 Dec 2026 / Pending Scrutiny"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      color: '#0A192F',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#475569', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                    Current Stage / Proceedings Remarks
                  </label>
                  <input
                    type="text"
                    value={editCaseStage}
                    onChange={(e) => setEditCaseStage(e.target.value)}
                    placeholder="e.g. Summons Issued &amp; Written Statement Due"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '13px',
                      color: '#0A192F',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={async () => {
                      const newStatus = editCaseStatusValue || selectedCaseDetail.status;
                      const newHearing = editCaseHearingDate || selectedCaseDetail.nextHearingDate;
                      const newStage = editCaseStage || selectedCaseDetail.stage;
                      const isDraft = newStatus.toLowerCase().includes('draft') || newStatus.toLowerCase().includes('prep');
                      const statusType = isDraft
                        ? 'draft'
                        : newStatus.toLowerCase().includes('sched')
                        ? 'scheduled'
                        : newStatus.toLowerCase().includes('pend')
                        ? 'pending'
                        : newStatus.toLowerCase().includes('dispos')
                        ? 'disposed'
                        : 'filed';

                      const updatedCase = {
                        ...selectedCaseDetail,
                        status: newStatus,
                        statusType,
                        nextHearingDate: newHearing,
                        stage: newStage,
                        history: [
                          {
                            date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                            event: `Status updated to ${newStatus} • Next Hearing: ${newHearing}`,
                          },
                          ...(selectedCaseDetail.history || []),
                        ],
                      };

                      await nyaySetuDataService.saveCase(updatedCase);
                      setSelectedCaseDetail(updatedCase);
                      setCasesList((prev) => prev.map((c) => (c.id === updatedCase.id ? updatedCase : c)));
                      setEditingCaseStatus(false);
                      showToast(`⚖️ Case ${updatedCase.caseNumber} updated! Client notified of new hearing date.`);
                    }}
                    style={{
                      flex: 1,
                      padding: '9px 12px',
                      backgroundColor: '#0A192F',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '12.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Save &amp; Notify Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCaseStatus(false)}
                    style={{
                      padding: '9px 12px',
                      backgroundColor: '#FFFFFF',
                      color: '#475569',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontWeight: 600,
                      fontSize: '12.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  const clientName = selectedCaseDetail.client || selectedCaseDetail.clientName || 'Sunil Patil';
                  const clientEmail = selectedCaseDetail.clientEmail || 'sunil.patil@vardhaman.in';
                  const clientUid = selectedCaseDetail.clientId || selectedCaseDetail.clientUid || 'usr_client_demo';
                  const caseNumber = selectedCaseDetail.caseNumber || 'CS/1402/2023';
                  setSelectedCaseDetail(null);
                  handleOpenClientChat(clientName, clientEmail, clientUid, caseNumber);
                }}
                style={{
                  flex: '1 1 140px',
                  minWidth: 0,
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1.5px solid #0A192F',
                  backgroundColor: '#0A192F',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <MessageSquare size={15} color="#D4AF37" />
                <span>Message Client</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditCaseStatusValue(selectedCaseDetail.status || 'Draft / Preparation');
                  setEditCaseHearingDate(selectedCaseDetail.nextHearingDate || '');
                  setEditCaseStage(selectedCaseDetail.stage || '');
                  setEditingCaseStatus(true);
                }}
                style={{
                  flex: '1 1 160px',
                  minWidth: 0,
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1.5px solid #059669',
                  backgroundColor: '#ECFDF5',
                  color: '#065F46',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <CalendarIcon size={15} color="#059669" />
                <span>Update Status &amp; Hearing</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setNewDocCaseNumber(selectedCaseDetail.caseNumber);
                  setSelectedCaseDetail(null);
                  setShowUploadDocModal(true);
                }}
                style={{
                  flex: '1 1 150px',
                  minWidth: 0,
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1.5px solid #D4AF37',
                  backgroundColor: 'rgba(212, 175, 55, 0.1)',
                  color: '#0A192F',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <FolderOpen size={15} color="#D4AF37" />
                <span>Add Case Document</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedCaseDetail(null);
                  navigate('/notice-generator');
                }}
                style={{
                  flex: '1 1 130px',
                  minWidth: 0,
                  padding: '11px 14px',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  backgroundColor: '#F8FAFC',
                  color: '#0A192F',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <FileText size={15} color="#B45309" />
                <span>Draft Notice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 15. LOGOUT CONFIRMATION MODAL                             */}
      {/* ========================================================= */}
      {showLogoutModal && (
        <div className="modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div
            className="logout-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '420px',
              width: '90%',
              padding: '24px 22px',
              textAlign: 'center',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
              border: '1.5px solid #F1E9DB'
            }}
          >
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              backgroundColor: 'rgba(220, 38, 38, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <LogOut size={26} color="#DC2626" strokeWidth={2.2} />
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0A192F', margin: '0 0 8px 0' }}>
              {t('confirmLogout', 'Confirm Logout')}
            </h3>

            <p style={{ fontSize: '13px', color: '#64748B', lineHeight: '1.5', margin: '0 0 20px 0' }}>
              {t('logoutConfirmMsg', 'Are you sure you want to log out of your NyaySetu session? You will need to sign in again to access your legal matters.')}
            </p>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                style={{
                  flex: 1,
                  padding: '11px 16px',
                  borderRadius: '12px',
                  border: '1.5px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#64748B',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  cursor: 'pointer'
                }}
              >
                {t('cancel', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutModal(false);
                  if (logout) logout();
                  navigate('/login');
                }}
                style={{
                  flex: 1,
                  padding: '11px 16px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: '#DC2626',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)'
                }}
              >
                {t('logout', 'Logout')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 16. CHANGE APP LANGUAGE MODAL                             */}
      {/* ========================================================= */}
      {showLanguageModal && (
        <div className="modal-overlay" onClick={() => setShowLanguageModal(false)}>
          <div
            className="language-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '440px',
              width: '92%',
              padding: '22px 20px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
              border: '1.5px solid #F1E9DB'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Globe size={22} color="#D4AF37" />
                <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                  {t('changeAppLanguageTitle', 'Change App Language')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLanguageModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { code: 'mr', title: 'मराठी', sub: 'न्यायालयीन व विधी तंत्रज्ञान', char: 'म' },
                { code: 'hi', title: 'हिंदी', sub: 'विधिक प्रौद्योगिकी मंच', char: 'अ' },
                { code: 'en', title: 'English', sub: 'Indian Legal Technology Ecosystem', char: 'A' },
              ].map((lang) => {
                const isSelected = currentLocale === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      if (setLanguage) setLanguage(lang.code);
                      showToast(`🌐 Language switched to ${lang.title}`);
                      setShowLanguageModal(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '12px 14px',
                      borderRadius: '14px',
                      border: isSelected ? '2px solid #D4AF37' : '1.5px solid #E2E8F0',
                      backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.08)' : '#FFFFFF',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      backgroundColor: isSelected ? '#0A192F' : '#F1F5F9',
                      color: isSelected ? '#D4AF37' : '#0A192F',
                      fontWeight: 800,
                      fontSize: '18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {lang.char}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#0A192F' }}>
                        {lang.title}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#64748B' }}>
                        {lang.sub}
                      </div>
                    </div>
                    {isSelected && (
                      <CheckCircle2 size={18} color="#D4AF37" strokeWidth={2.4} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* NOTIFICATION CENTER MODAL (Exact match to User Request)   */}
      {/* ========================================================= */}
      {showNotificationsModal && (
        <div
          className="notifications-modal-overlay"
          onClick={() => setShowNotificationsModal(false)}
        >
          <div
            className="notifications-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="notifications-modal-header">
              <div className="notifications-modal-title-wrap">
                <Bell size={20} color="#D4AF37" />
                <h3 className="notifications-modal-title">
                  {getPanelText('notifications', currentLocale, 'Notifications & Alerts')}
                </h3>
                {unreadCount > 0 && (
                  <span className="notifications-count-pill">{unreadCount} New</span>
                )}
              </div>

              <div className="notifications-header-actions">
                <button
                  type="button"
                  className="notifications-header-icon-btn"
                  onClick={() => setShowNotificationsModal(false)}
                  aria-label="Close notifications"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Quick Filter Tabs & Action Strip */}
            <div className="notifications-tabs-strip">
              <div className="notifications-tabs-row">
                <button
                  type="button"
                  className={`notifications-tab-btn ${notificationsFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setNotificationsFilter('all')}
                >
                  All ({notificationsList.length})
                </button>
                <button
                  type="button"
                  className={`notifications-tab-btn ${notificationsFilter === 'messages' ? 'active' : ''}`}
                  onClick={() => setNotificationsFilter('messages')}
                >
                  Messages ({notificationsList.filter((n) => n.category === 'messages' || n.type === 'message').length})
                </button>
                <button
                  type="button"
                  className={`notifications-tab-btn ${notificationsFilter === 'hearings' ? 'active' : ''}`}
                  onClick={() => setNotificationsFilter('hearings')}
                >
                  Hearings ({notificationsList.filter((n) => n.category === 'hearings').length})
                </button>
                <button
                  type="button"
                  className={`notifications-tab-btn ${notificationsFilter === 'ecourts' ? 'active' : ''}`}
                  onClick={() => setNotificationsFilter('ecourts')}
                >
                  eCourts ({notificationsList.filter((n) => n.category === 'ecourts').length})
                </button>
                <button
                  type="button"
                  className={`notifications-tab-btn ${notificationsFilter === 'consultations' ? 'active' : ''}`}
                  onClick={() => setNotificationsFilter('consultations')}
                >
                  Calls ({notificationsList.filter((n) => n.category === 'consultations').length})
                </button>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  className="notifications-mark-read-btn"
                  onClick={handleMarkAllNotificationsRead}
                  title="Mark all notifications as read"
                >
                  <Check size={14} />
                  <span>{getPanelText('markAllRead', currentLocale, 'Mark All as Read')}</span>
                </button>
              )}
            </div>

            {/* Notifications Items List */}
            <div className="notifications-items-list">
              {notificationsList.filter(
                (n) =>
                  notificationsFilter === 'all' ||
                  n.category === notificationsFilter ||
                  (notificationsFilter === 'messages' && (n.category === 'messages' || n.type === 'message'))
              ).length === 0 ? (
                <div className="notifications-empty-state">
                  <Bell size={36} color="#CBD5E1" />
                  <p className="notifications-empty-title">
                    {getPanelText('noNotifications', currentLocale, 'No notifications found')}
                  </p>
                  <p className="notifications-empty-desc">
                    You're all caught up! New cause list alerts and court orders will appear here.
                  </p>
                </div>
              ) : (
                notificationsList
                  .filter(
                    (n) =>
                      notificationsFilter === 'all' ||
                      n.category === notificationsFilter ||
                      (notificationsFilter === 'messages' && (n.category === 'messages' || n.type === 'message'))
                  )
                  .map((item) => (
                    <div
                      key={item.id}
                      className={`notification-card-item ${!item.isRead ? 'unread' : ''}`}
                      onClick={() => handleNotificationClick(item)}
                    >
                      {!item.isRead && <span className="notification-unread-dot" />}

                      {/* Category Icon */}
                      <div className={`notification-icon-box ${item.category}`}>
                        {item.category === 'hearings' && <CalendarIcon size={18} />}
                        {item.category === 'ecourts' && <RefreshCw size={18} />}
                        {item.category === 'consultations' && <Phone size={18} />}
                        {(item.category === 'messages' || item.type === 'message') && <MessageSquare size={18} />}
                        {item.category === 'system' && <BookMarked size={18} />}
                      </div>

                      {/* Content */}
                      <div className="notification-content-wrap">
                        <div className="notification-header-line">
                          <h4 className="notification-title">{item.title}</h4>
                          {item.priority === 'urgent' && (
                            <span className="notification-urgent-badge">Urgent</span>
                          )}
                          {(item.caseNo || item.caseNumber) && (
                            <span className="notification-case-badge">{item.caseNo || item.caseNumber}</span>
                          )}
                        </div>

                        <p className="notification-desc-text">{item.message}</p>

                        <div className="notification-footer-line">
                          <span className="notification-time-text">
                            <Clock size={12} />
                            <span>{formatNotificationDateTime(item)}</span>
                          </span>

                          <div className="notification-item-actions-group">
                            {!item.isRead && (
                              <button
                                type="button"
                                className="notification-item-mark-read-btn"
                                onClick={(e) => handleMarkSingleNotificationRead(item.id, e)}
                                title="Mark as read"
                              >
                                <Check size={12} />
                                <span>Mark Read</span>
                              </button>
                            )}
                            {(item.category === 'messages' || item.type === 'message' || item.conversationId) ? (
                              <span
                                className="notification-view-action"
                                style={{
                                  background: 'linear-gradient(135deg, #0A192F 0%, #1A365D 100%)',
                                  color: '#F3E5AB',
                                  padding: '4px 12px',
                                  borderRadius: '14px',
                                  border: '1px solid #D4AF37',
                                  fontSize: '11px',
                                  fontWeight: 700,
                                }}
                              >
                                <span>Reply</span>
                                <ArrowRight size={12} />
                              </span>
                            ) : (
                              item.route && item.route !== '/dashboard' && item.route !== '/notifications' && (
                                <span className="notification-view-action">
                                  <span>View</span>
                                  <ArrowRight size={12} />
                                </span>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>

            {/* Footer */}
            <div className="notifications-modal-footer">
              <button
                type="button"
                className="notifications-pref-link"
                onClick={() => {
                  setShowNotificationsModal(false);
                  setShowNotificationModal(true);
                }}
              >
                <Settings size={14} />
                <span>{getPanelText('configureAlerts', currentLocale, 'Alert Preferences')}</span>
              </button>

              {notificationsList.length > 0 && (
                <button
                  type="button"
                  className="notifications-clear-btn"
                  onClick={handleClearAllNotifications}
                >
                  <Trash2 size={13} />
                  <span>{getPanelText('clearAll', currentLocale, 'Clear All')}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 17. NOTIFICATION PREFERENCES MODAL                        */}
      {/* ========================================================= */}
      {showNotificationModal && (
        <div className="modal-overlay" onClick={() => setShowNotificationModal(false)}>
          <div
            className="notification-pref-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '460px',
              width: '92%',
              padding: '22px 20px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
              border: '1.5px solid #F1E9DB'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Bell size={22} color="#D4AF37" />
                <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                  Notification Preferences
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNotificationModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              {[
                { key: 'hearingAlerts', label: 'Hearing Date & Cause List Alerts', desc: 'Instant alerts 24 hrs prior to scheduled hearings' },
                { key: 'caseUpdates', label: 'eCourts Order & Status Sync', desc: 'Real-time updates on orders uploaded by court registries' },
                { key: 'consultationReminders', label: 'Client Consultation Reminders', desc: 'SMS and calendar reminders 15 mins prior to calls' },
                { key: 'whatsappSync', label: 'WhatsApp Legal Notices & Updates', desc: 'Deliver urgent notices and hearing dates via verified WhatsApp' },
              ].map((item) => (
                <div
                  key={item.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: '1px solid #F1F5F9'
                  }}
                >
                  <div style={{ flex: 1, paddingRight: '12px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#0A192F' }}>{item.label}</div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{item.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationPrefs[item.key] ?? true}
                    onChange={(e) => setNotificationPrefs(prev => ({ ...prev, [item.key]: e.target.checked }))}
                    style={{ width: '18px', height: '18px', accentColor: '#D4AF37', cursor: 'pointer' }}
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowNotificationModal(false);
                showToast('🔔 Notification preferences updated successfully!');
              }}
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: '12px',
                backgroundColor: '#0A192F',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13.5px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 18. TERMS & LEGAL DISCLAIMER MODAL                         */}
      {/* ========================================================= */}
      {showTermsModal && (
        <div className="modal-overlay" onClick={() => setShowTermsModal(false)}>
          <div
            className="terms-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '520px',
              width: '92%',
              maxHeight: '80vh',
              overflowY: 'auto',
              padding: '24px 22px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
              border: '1.5px solid #F1E9DB'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Scale size={22} color="#D4AF37" />
                <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0A192F', margin: 0 }}>
                  Terms &amp; Legal Disclaimer
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ fontSize: '12.5px', color: '#334155', lineHeight: '1.6', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ backgroundColor: '#FEF9E7', padding: '10px 14px', borderRadius: '10px', borderLeft: '3px solid #D4AF37' }}>
                <strong>Bar Council of India Compliance:</strong> This platform is designed solely for legal workflow facilitation under Rule 36 of the Bar Council of India Rules. NyaySetu does not solicit work or advertise legal services.
              </div>
              <p>
                <strong>Digital Security &amp; Client Privilege:</strong> All client communications, documents stored in the Encrypted Vault, and consultation sessions are secured via cryptographic encryption conforming to the Digital Personal Data Protection Act, 2023.
              </p>
              <p>
                <strong>Accuracy of Court Information:</strong> Court cause lists, case status records, and judicial orders are aggregated from official eCourts National Judicial Data Grid (NJDG) feeds. Users are advised to verify certified copies from court registries for formal judicial filings.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              style={{
                width: '100%',
                padding: '11px',
                marginTop: '18px',
                borderRadius: '12px',
                backgroundColor: '#0A192F',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13.5px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              I Understand &amp; Agree
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 20. ADVOCATE DIRECT CLIENT CHAT / REPLY MODAL             */}
      {/* ========================================================= */}
      {showAdvocateChatModal && activeChatPartner && (
        <div className="modal-overlay" onClick={() => setShowAdvocateChatModal(false)}>
          <div
            className="advocate-chat-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="advocate-chat-modal-header">
              <div className="advocate-chat-header-left">
                <div className="advocate-chat-avatar">
                  {activeChatPartner.clientName ? activeChatPartner.clientName.charAt(0).toUpperCase() : 'C'}
                </div>
                <div className="advocate-chat-client-info">
                  <h3>
                    <span>{activeChatPartner.clientName}</span>
                    <span className="advocate-chat-case-tag">{activeChatPartner.caseNumber}</span>
                  </h3>
                  <p>
                    <span>{activeChatPartner.clientEmail}</span>
                    <span>•</span>
                    <span className="advocate-chat-secure-pill">
                      <Shield size={11} /> 256-Bit Encrypted
                    </span>
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  className="advocate-chat-close-btn"
                  onClick={() => setShowAdvocateChatModal(false)}
                  aria-label="Close Chat"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Conversation Messages Body */}
            <div className="advocate-chat-messages-container" ref={chatScrollRef}>
              {chatMessages.length === 0 ? (
                <div className="advocate-chat-empty-state">
                  <MessageSquare size={40} color="#CBD5E1" style={{ margin: '0 auto 10px' }} />
                  <h4 style={{ margin: '0 0 4px 0', color: '#0A192F', fontSize: '15px' }}>
                    No messages yet. Start your conversation.
                  </h4>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748B' }}>
                    Direct Counsel Channel with {activeChatPartner.clientName} regarding Case <strong>{activeChatPartner.caseNumber}</strong>.
                  </p>
                </div>
              ) : (
                deduplicateMessages(chatMessages).map((m) => {
                  const isMine =
                    m.senderRole === 'advocate' ||
                    (user?.email && m.senderEmail?.toLowerCase() === user.email.toLowerCase()) ||
                    m.senderUid === (user?.uid || user?.id || 'usr_adv_1');

                  return (
                    <div
                      key={m.id || m.timestamp}
                      className={`advocate-chat-bubble ${isMine ? 'mine' : 'theirs'}`}
                    >
                      <div className="advocate-chat-bubble-sender">
                        {isMine ? 'You (Assigned Counsel)' : `${m.senderName || activeChatPartner.clientName} (Client)`}
                      </div>

                      {m.text && (
                        <div className="advocate-chat-bubble-text">{m.text}</div>
                      )}

                      {/* Document Attachment Card */}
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
                            className="advocate-attachment-card"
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
                              <ImageIcon size={18} color={isMine ? '#D4AF37' : '#1E3A8A'} />
                            ) : (
                              <FileText size={18} color={isMine ? '#D4AF37' : '#1E3A8A'} />
                            )}
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '12px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {m.attachment.name || m.fileName || 'Attachment'}
                              </div>
                              <div style={{ fontSize: '10.5px', opacity: 0.8 }}>
                                {m.attachment.sizeFormatted || (m.attachment.size ? `${Math.round(m.attachment.size / 1024)} KB` : 'Document')}
                              </div>
                            </div>
                            <Download size={14} />
                          </div>
                        </div>
                      )}

                      {/* Meta timestamp & WhatsApp checkmarks */}
                      <div
                        className="advocate-chat-bubble-meta"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: isMine ? 'flex-end' : 'flex-start',
                          gap: '4px',
                          marginTop: '6px',
                        }}
                      >
                        <span>{m.timestamp}</span>
                        {isMine && (
                          <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                            {m.isRead || m.status === 'read' ? (
                              <CheckCheck size={13} color="#38BDF8" title="Read by Client" />
                            ) : m.status === 'delivered' ? (
                              <CheckCheck size={13} color="#94A3B8" title="Delivered" />
                            ) : (
                              <Check size={13} color="#94A3B8" title="Sent" />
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
            {isUploadingAdvocateDoc && (
              <div
                style={{
                  padding: '10px 16px',
                  backgroundColor: '#EFF6FF',
                  borderTop: '1px solid #BFDBFE',
                  fontSize: '12px',
                  color: '#1E40AF',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 600 }}>Uploading document...</span>
                  <span style={{ fontWeight: 700 }}>{advocateUploadProgress}%</span>
                </div>
                <div style={{ width: '100%', height: '6px', backgroundColor: '#DBEAFE', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${advocateUploadProgress}%`,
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
            {!isUploadingAdvocateDoc && advocateAttachedDoc && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 16px',
                  backgroundColor: '#FEF3C7',
                  borderTop: '1px solid #FDE68A',
                  fontSize: '12px',
                  color: '#92400E',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                  {(advocateAttachedDoc.fileType === 'image' || advocateAttachedDoc.type?.includes('image')) && (advocateAttachedDoc.previewUrl || advocateAttachedDoc.dataUrl) ? (
                    <img
                      src={advocateAttachedDoc.previewUrl || advocateAttachedDoc.dataUrl}
                      alt="preview"
                      style={{ width: '28px', height: '28px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #D97706', flexShrink: 0 }}
                    />
                  ) : (
                    <FileText size={15} color="#B45309" style={{ flexShrink: 0 }} />
                  )}
                  <span style={{ fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {advocateAttachedDoc.name}
                  </span>
                  <span style={{ fontSize: '10.5px', opacity: 0.85, flexShrink: 0 }}>({advocateAttachedDoc.sizeFormatted})</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAdvocateAttachedDoc(null);
                    if (advocateModalFileRef.current) advocateModalFileRef.current.value = '';
                    if (advocateFileRef.current) advocateFileRef.current.value = '';
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#92400E', padding: '2px 4px' }}
                  title="Remove attachment"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {/* Chat Reply Input Bar */}
            <form onSubmit={handleSendAdvocateReply} className="advocate-chat-input-bar">
              <input
                type="file"
                ref={advocateModalFileRef}
                style={{ display: 'none' }}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.xlsx,.xls,.pptx,.ppt,.zip"
                onClick={(e) => { e.target.value = null; }}
                onChange={handleAdvocateFileSelect}
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (advocateModalFileRef.current) {
                    advocateModalFileRef.current.value = null;
                    advocateModalFileRef.current.click();
                  }
                }}
                disabled={isUploadingAdvocateDoc}
                title="Attach File (PDF, DOC, DOCX, JPG, JPEG, PNG up to 25MB)"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: isUploadingAdvocateDoc ? 'not-allowed' : 'pointer',
                  color: isUploadingAdvocateDoc ? '#94A3B8' : '#1E3A8A',
                  padding: '8px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Paperclip size={18} />
              </button>
              <input
                type="text"
                className="advocate-chat-input"
                placeholder={`Type your reply to ${activeChatPartner.clientName}...`}
                value={advocateReplyText}
                onChange={(e) => setAdvocateReplyText(e.target.value)}
                disabled={isSendingReply || isUploadingAdvocateDoc}
                autoFocus
              />
              <button
                type="submit"
                className="advocate-chat-send-btn"
                disabled={isSendingReply || isUploadingAdvocateDoc || (!advocateReplyText.trim() && !advocateAttachedDoc)}
              >
                <Send size={15} />
                <span>{isSendingReply ? 'Sending...' : isUploadingAdvocateDoc ? 'Uploading...' : 'Send Reply'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 9. TOAST NOTIFICATION BANNER                             */}
      {/* ========================================================= */}
      {toastMessage && (
        <div className="vault-floating-toast" role="alert">
          <span>{toastMessage}</span>
        </div>
      )}
      </div>
    </div>
  );
}