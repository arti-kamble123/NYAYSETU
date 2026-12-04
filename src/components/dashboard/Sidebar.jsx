import React, { useState, useEffect } from 'react';
import '../../styles/Sidebar.css';
import { useLanguage } from '../../localization/LanguageContext';
import nyaySetuDataService, { DATA_CHANGE_EVENT } from '../../services/nyaySetuDataService';
import {
  LayoutGrid,
  PlusCircle,
  Briefcase,
  Gavel,
  Folder,
  FolderOpen,
  Calendar,
  Scale,
  Bot,
  Video,
  CreditCard,
  User,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  X,
  ShieldCheck,
  LogOut,
  Receipt,
  Award,
  FileText,
  RefreshCw,
  BookMarked,
  BookOpen,
  Shield,
  Users,
  MessageSquare,
  Bell,
  Globe,
  HelpCircle,
  Phone,
  Settings,
} from 'lucide-react';

export const ADMIN_SIDEBAR_SECTIONS = [
  {
    id: 'admin-dashboard',
    label: 'Dashboard',
    translationKey: 'dashboard',
    icon: LayoutGrid,
    isExpandable: false,
  },
  {
    id: 'admin-advocates',
    label: 'Advocate Management',
    translationKey: 'advocateManagement',
    icon: Scale,
    isExpandable: false,
  },
  {
    id: 'admin-clients',
    label: 'Client Management',
    translationKey: 'clientManagement',
    icon: Briefcase,
    isExpandable: false,
  },
  {
    id: 'admin-citizens',
    label: 'Citizen Management',
    translationKey: 'citizenManagement',
    icon: Users,
    isExpandable: false,
  },
  {
    id: 'admin-cases',
    label: 'Case Management',
    translationKey: 'cases',
    icon: Gavel,
    isExpandable: false,
  },
  {
    id: 'admin-consultations',
    label: 'Consultation Management',
    translationKey: 'consultation',
    icon: Video,
    isExpandable: false,
  },
  {
    id: 'admin-legal-aid',
    label: 'Legal Aid Management',
    translationKey: 'legalAid',
    icon: ShieldCheck,
    isExpandable: false,
  },
  {
    id: 'admin-subscriptions',
    label: 'Subscription Management',
    translationKey: 'membershipPlans',
    icon: Award,
    isExpandable: false,
  },
  {
    id: 'admin-payments',
    label: 'Payment Management',
    translationKey: 'payments',
    icon: CreditCard,
    isExpandable: false,
  },
  {
    id: 'admin-documents',
    label: 'Documents Management',
    translationKey: 'documents',
    icon: Folder,
    isExpandable: false,
  },
  {
    id: 'admin-notifications',
    label: 'Notifications',
    translationKey: 'notifications',
    icon: Bell,
    isExpandable: false,
  },
  {
    id: 'admin-reports',
    label: 'Reports & Analytics',
    translationKey: 'reportsAnalytics',
    icon: RefreshCw,
    isExpandable: false,
  },
  {
    id: 'admin-settings',
    label: 'Settings',
    translationKey: 'settings',
    icon: Settings,
    isExpandable: false,
  },
  {
    id: 'admin-profile',
    label: 'Profile',
    translationKey: 'profile',
    icon: User,
    isExpandable: false,
  },
];

export const SIDEBAR_SECTIONS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    translationKey: 'dashboard',
    icon: LayoutGrid,
    isExpandable: false,
  },
  {
    id: 'cases',
    label: 'Cases',
    translationKey: 'cases',
    icon: Briefcase,
    isExpandable: true,
    subItems: [
      { id: 'cases-my', label: 'My Cases', translationKey: 'myCases', icon: Folder },
      { id: 'cases-active', label: 'Active Cases', translationKey: 'activeCases', icon: Gavel },
      { id: 'cases-closed', label: 'Closed Cases', translationKey: 'closedCases', icon: CheckCircle2 },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    translationKey: 'documents',
    icon: Folder,
    isExpandable: true,
    subItems: [
      { id: 'documents-panel', label: 'Documents Panel', translationKey: 'documentsPanel', icon: FolderOpen },
      { id: 'documents-vault', label: 'Encrypted Vault', translationKey: 'encryptedVault', icon: ShieldCheck },
      { id: 'documents-all', label: 'All Documents', translationKey: 'allDocuments', icon: Folder },
    ],
  },
  {
    id: 'calendar',
    label: 'Calendar',
    translationKey: 'calendar',
    icon: Calendar,
    isExpandable: true,
    subItems: [
      { id: 'calendar-appointments', label: 'Appointments & Consultations', translationKey: 'appointmentsConsultations', icon: Calendar },
      { id: 'calendar-history', label: 'Consultation History', translationKey: 'consultationHistory', icon: CheckCircle2 },
    ],
  },
  {
    id: 'legal-services',
    label: 'Legal Services',
    translationKey: 'legalServices',
    icon: Scale,
    isExpandable: true,
    subItems: [
      { id: 'notice-generator', label: 'Notice Generator', translationKey: 'noticeGenerator', icon: FileText },
      { id: 'ecourts-services', label: 'eCourts Services', translationKey: 'ecourtsServices', icon: RefreshCw },
      { id: 'legal-library', label: 'Legal Library', translationKey: 'legalLibrary', icon: BookOpen },
      { id: 'judgments', label: 'Judgments & Precedents', translationKey: 'judgmentsAndCaseLaw', icon: BookMarked },
    ],
  },
  {
    id: 'ai-services',
    label: 'AI Services',
    translationKey: 'aiServices',
    icon: Bot,
    isExpandable: true,
    subItems: [
      { id: 'ai-assistant', label: 'AI Legal Assistant', translationKey: 'aiLegalAssistant', icon: Bot },
    ],
  },
  {
    id: 'consultation',
    label: 'Consultation',
    translationKey: 'consultation',
    icon: Video,
    isExpandable: true,
    subItems: [
      { id: 'consultation-appointments', label: 'Manage Consultation Requests', translationKey: 'manageConsultations', icon: Video },
      { id: 'consultation-history', label: 'Consultation History', translationKey: 'consultationHistory', icon: CheckCircle2 },
    ],
  },
  {
    id: 'legal-aid-assignments',
    label: 'Free Legal Aid Assignments',
    translationKey: 'legalAidAssignments',
    icon: Scale,
    isExpandable: false,
  },
  {
    id: 'messages',
    label: 'Messages',
    translationKey: 'messages',
    icon: MessageSquare,
    isExpandable: false,
  },
  {
    id: 'profile',
    label: 'Profile',
    translationKey: 'profile',
    icon: User,
    isExpandable: false,
  },
  {
    id: 'settings',
    label: 'Settings',
    translationKey: 'settings',
    icon: Settings,
    isExpandable: false,
  },
];

export const CLIENT_SIDEBAR_SECTIONS = [
  {
    id: 'client-dashboard',
    label: 'Dashboard',
    translationKey: 'dashboard',
    icon: LayoutGrid,
    isExpandable: false,
  },
  {
    id: 'client-cases',
    label: 'My Cases',
    translationKey: 'myCases',
    icon: Briefcase,
    isExpandable: false,
  },
  {
    id: 'client-find-advocate',
    label: 'Find Advocate',
    translationKey: 'findAdvocate',
    icon: Scale,
    isExpandable: false,
  },
  {
    id: 'client-book-consultation',
    label: 'Book Consultation',
    translationKey: 'bookConsultation',
    icon: PlusCircle,
    isExpandable: false,
  },
  {
    id: 'client-appointments',
    label: 'Appointments & Consultation',
    translationKey: 'appointmentsConsultation',
    icon: Calendar,
    isExpandable: false,
  },
  {
    id: 'client-documents',
    label: 'Documents',
    translationKey: 'documents',
    icon: Folder,
    isExpandable: false,
  },
  {
    id: 'client-payments',
    label: 'Payments',
    translationKey: 'payments',
    icon: CreditCard,
    isExpandable: false,
  },
  {
    id: 'client-messages',
    label: 'Messages',
    translationKey: 'messages',
    icon: MessageSquare,
    isExpandable: false,
  },
  {
    id: 'client-profile',
    label: 'Profile',
    translationKey: 'profile',
    icon: User,
    isExpandable: false,
  },
];

export const CITIZEN_SIDEBAR_SECTIONS = [
  {
    id: 'citizen-dashboard',
    label: 'Dashboard',
    translationKey: 'dashboard',
    icon: LayoutGrid,
    isExpandable: false,
  },
  {
    id: 'citizen-find-advocate',
    label: 'Find Advocate',
    translationKey: 'findAdvocate',
    icon: Scale,
    isExpandable: false,
  },
  {
    id: 'citizen-book-consultation',
    label: 'Book Consultation',
    translationKey: 'bookConsultation',
    icon: PlusCircle,
    isExpandable: false,
  },
  {
    id: 'citizen-appointments',
    label: 'My Appointments',
    translationKey: 'myAppointments',
    icon: Calendar,
    isExpandable: false,
  },
  {
    id: 'citizen-rights',
    label: 'Know Your Rights',
    translationKey: 'knowYourRights',
    icon: Shield,
    isExpandable: false,
  },
  {
    id: 'citizen-library',
    label: 'Legal Library',
    translationKey: 'legalLibrary',
    icon: BookOpen,
    isExpandable: false,
  },
  {
    id: 'citizen-ai-assistant',
    label: 'AI Legal Assistant',
    translationKey: 'aiLegalAssistant',
    icon: Bot,
    isExpandable: false,
  },
  {
    id: 'citizen-legal-aid',
    label: 'Free Legal Aid',
    translationKey: 'freeLegalAid',
    icon: Scale,
    isExpandable: false,
  },
  {
    id: 'citizen-contacts',
    label: 'Important Contacts',
    translationKey: 'importantContacts',
    icon: Phone,
    isExpandable: false,
  },
  {
    id: 'citizen-profile',
    label: 'Profile',
    translationKey: 'profile',
    icon: User,
    isExpandable: false,
  },
];

export default function Sidebar({
  selectedMenu = 'dashboard',
  onSelectMenu,
  isMobileOpen = false,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
  onLogout,
  role = 'advocate',
  user = null,
}) {
  const { t } = useLanguage();
  const normalizedRole = (role || 'advocate').toLowerCase();

  const [expandedSections, setExpandedSections] = useState({
    cases: true,
    documents: false,
    calendar: true,
    'legal-services': false,
    'ai-services': false,
    consultation: true,
    payments: true,
    profile: false,
    'admin-panel': true,
  });

  // Automatically keep relevant accordion section open when active menu changes
  useEffect(() => {
    if (selectedMenu === 'calendar' || selectedMenu?.startsWith('calendar-') || selectedMenu === 'consultation' || selectedMenu?.startsWith('consultation')) {
      setExpandedSections((prev) => ({ ...prev, calendar: true, consultation: true }));
    } else if (selectedMenu === 'documents' || selectedMenu?.startsWith('documents-') || selectedMenu?.startsWith('docs-')) {
      setExpandedSections((prev) => ({ ...prev, documents: true }));
    } else if (selectedMenu === 'cases' || selectedMenu?.startsWith('cases-')) {
      setExpandedSections((prev) => ({ ...prev, cases: true }));
    } else if (selectedMenu === 'payments' || selectedMenu?.startsWith('payments-')) {
      setExpandedSections((prev) => ({ ...prev, payments: true }));
    } else if (selectedMenu === 'notice-generator' || selectedMenu === 'legal-services' || selectedMenu?.startsWith('notice') || selectedMenu === 'ecourts-services' || selectedMenu === 'ecourts-search' || selectedMenu?.startsWith('ecourts') || selectedMenu === 'legal-library' || selectedMenu === 'acts-browser') {
      setExpandedSections((prev) => ({ ...prev, 'legal-services': true }));
    }
  }, [selectedMenu]);

  const toggleSection = (sectionId) => {
    setExpandedSections((prev) => {
      const currentlyOpen = prev[sectionId] !== undefined ? prev[sectionId] : (selectedMenu === sectionId || selectedMenu?.startsWith(sectionId + '-'));
      return {
        ...prev,
        [sectionId]: !currentlyOpen,
      };
    });
  };

  const handleItemClick = (id) => {
    if (onSelectMenu) {
      onSelectMenu(id);
    }
    if (isMobileOpen && onCloseMobile) {
      onCloseMobile();
    }
  };

  const [unreadMsgCount, setUnreadMsgCount] = useState(0);

  useEffect(() => {
    const userId = user?.id || user?.uid || null;
    const userEmail = user?.email || null;
    const isMessagingRole =
      normalizedRole === 'advocate' ||
      normalizedRole === 'client' ||
      normalizedRole === 'citizen';

    if (!isMessagingRole || (!userEmail && !userId)) {
      setUnreadMsgCount(0);
      return;
    }

    setUnreadMsgCount(0);

    const updateUnread = () => {
      const c = nyaySetuDataService.getUnreadMessagesCount(userEmail, userId, null, normalizedRole);
      setUnreadMsgCount(c);
    };

    updateUnread();
    const unsubMessages = nyaySetuDataService.subscribeToMessages(
      {
        userEmail,
        userUid: userId,
        role: normalizedRole,
      },
      () => {
        updateUnread();
      }
    );
    window.addEventListener(DATA_CHANGE_EVENT, updateUnread);
    window.addEventListener('storage', updateUnread);
    return () => {
      if (typeof unsubMessages === 'function') unsubMessages();
      window.removeEventListener(DATA_CHANGE_EVENT, updateUnread);
      window.removeEventListener('storage', updateUnread);
    };
  }, [user?.email, user?.id, user?.uid, normalizedRole]);

  // Determine which sections to render based on user role
  let currentSections = SIDEBAR_SECTIONS;
  if (normalizedRole === 'admin') {
    currentSections = ADMIN_SIDEBAR_SECTIONS;
  } else if (normalizedRole === 'client') {
    currentSections = CLIENT_SIDEBAR_SECTIONS;
  } else if (normalizedRole === 'citizen') {
    currentSections = CITIZEN_SIDEBAR_SECTIONS;
  }

  // Persona Badge Details (Dynamic from currently logged in user)
  const personaBadge =
    normalizedRole === 'admin'
      ? {
          name: user?.name || 'System Administrator',
          sub: 'SUPER_ADMIN_ROOT',
          jurisdiction: 'NyaySetu Central Administration • Full Access',
        }
      : normalizedRole === 'client'
      ? {
          name: user?.name || 'Akansha',
          sub: user?.organization || 'Litigant Corporation',
          jurisdiction: user?.district ? `${user.district}, Maharashtra` : 'District & Sessions Court, Pune',
        }
      : normalizedRole === 'citizen'
      ? {
          name: user?.name || 'Citizen Litigant',
          sub: 'Legal Aid & Awareness Member',
          jurisdiction: user?.district ? `${user.district}, Maharashtra` : 'Citizen User Portal',
        }
      : {
          name: user?.name || 'Adv. Rajeshwar Rao',
          sub: user?.barRegistrationNumber || 'MAH/4829/2012',
          jurisdiction: (user?.practiceCourts && user.practiceCourts.length > 0)
            ? (Array.isArray(user.practiceCourts) ? user.practiceCourts.join(', ') : user.practiceCourts)
            : 'High Court of Judicature at Bombay & NCLT',
        };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`nyaysetu-sidebar ${isMobileOpen ? 'mobile-open' : ''} ${isCollapsed ? 'desktop-collapsed' : ''}`}>
        {/* Sidebar Brand Header */}
        <div className="sidebar-brand">
          <div
            className="sidebar-brand-content"
            style={{ cursor: 'pointer' }}
            onClick={() => handleItemClick(normalizedRole === 'admin' ? 'admin-dashboard' : normalizedRole === 'citizen' ? 'citizen-dashboard' : (normalizedRole === 'client' ? 'client-dashboard' : 'dashboard'))}
            title="Go to Dashboard"
          >
            <div className="sidebar-logo-icon">
              <Scale size={22} color="#D4AF37" strokeWidth={2.2} />
            </div>
            <div className="sidebar-brand-text">
              <div className="sidebar-brand-title">
                <span className="brand-latin" style={{ color: '#D4AF37', fontSize: '17px', fontWeight: 800 }}>NYAYSETU</span>
              </div>
              <span className="sidebar-brand-sub" style={{ color: '#F3E5AB', opacity: 0.85, fontSize: '11px' }}>
                {normalizedRole === 'admin' ? 'Super Admin Portal' : normalizedRole === 'client' ? 'Client Portal' : normalizedRole === 'citizen' ? 'Citizen Portal' : 'Justice for All'}
              </span>
            </div>
          </div>
          {isMobileOpen ? (
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onCloseMobile}
              aria-label="Close Sidebar"
            >
              <X size={20} color="#CBD5E1" />
            </button>
          ) : (
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={onToggleCollapse}
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#8A99AD', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          )}
        </div>

        {/* Practice / Role Chip */}
        <div className="sidebar-advocate-chip">
          <div className="advocate-chip-avatar">
            <User size={18} color="#D4AF37" strokeWidth={2.2} />
          </div>
          <div className="advocate-chip-info">
            <span className="advocate-chip-name" title={personaBadge.name}>
              {personaBadge.name}
            </span>
            <span className="advocate-chip-enrol">{personaBadge.sub}</span>
          </div>
          <span className="advocate-chip-status" title="Active on Portal" />
        </div>

        {/* Section List */}
        <nav className="sidebar-nav">
          <div className="sidebar-nav-label">
            {normalizedRole === 'admin'
              ? 'ADMIN MANAGEMENT'
              : normalizedRole === 'client'
              ? 'CLIENT NAVIGATION'
              : normalizedRole === 'citizen'
              ? 'CITIZEN NAVIGATION'
              : t('mainNavigation', 'MAIN NAVIGATION')}
          </div>

          {currentSections.map((section) => {
            const IconComponent = section.icon;
            const sectionLabel = section.translationKey ? t(section.translationKey, section.label) : section.label;

            if (!section.isExpandable) {
              const isSelected =
                selectedMenu === section.id ||
                (section.id === 'profile' && (selectedMenu === 'profile' || selectedMenu?.startsWith('profile-'))) ||
                (section.id === 'settings' && (selectedMenu === 'settings' || selectedMenu?.startsWith('settings-'))) ||
                (section.id === 'admin-dashboard' && (selectedMenu === 'dashboard' || selectedMenu === 'admin-dashboard')) ||
                (section.id === 'client-dashboard' && (selectedMenu === 'dashboard' || selectedMenu === 'client-dashboard')) ||
                (section.id === 'citizen-dashboard' && (selectedMenu === 'dashboard' || selectedMenu === 'citizen-dashboard')) ||
                (section.id === 'client-cases' && (selectedMenu === 'cases' || selectedMenu.startsWith('cases-'))) ||
                (section.id === 'client-documents' && (selectedMenu.startsWith('documents') || selectedMenu === 'client-upload-document' || selectedMenu === 'upload-case-document')) ||
                (section.id === 'client-payments' && selectedMenu.startsWith('payments')) ||
                (section.id === 'client-profile' && (selectedMenu === 'profile' || selectedMenu === 'client-profile' || selectedMenu?.startsWith('profile'))) ||
                (section.id === 'citizen-profile' && (selectedMenu === 'profile' || selectedMenu === 'citizen-profile' || selectedMenu?.startsWith('profile')));

              return (
                <button
                  key={section.id}
                  type="button"
                  className={`sidebar-menu-item ${isSelected ? 'active' : ''}`}
                  onClick={() => handleItemClick(section.id)}
                  title={sectionLabel}
                >
                  <span className="menu-item-icon">
                    <IconComponent size={19} strokeWidth={2.2} />
                  </span>
                  <span className="menu-item-text">{sectionLabel}</span>
                  {(section.id === 'messages' || section.id === 'client-messages') && unreadMsgCount > 0 && (
                    <span
                      style={{
                        marginLeft: 'auto',
                        backgroundColor: isSelected ? '#061325' : '#D4AF37',
                        color: isSelected ? '#D4AF37' : '#0A192F',
                        borderRadius: '10px',
                        padding: '1px 7px',
                        fontSize: '11px',
                        fontWeight: 800,
                        boxShadow: '0 1px 4px rgba(212, 175, 55, 0.4)'
                      }}
                    >
                      {unreadMsgCount}
                    </span>
                  )}
                </button>
              );
            }

            const isCalendar = section.id === 'calendar';
            const isConsultation = section.id === 'consultation';
            const isLegalServices = section.id === 'legal-services';
            const isAIServices = section.id === 'ai-services';
            const isSectionSelected =
              selectedMenu === section.id ||
              selectedMenu.startsWith(section.id + '-') ||
              (isLegalServices && (selectedMenu === 'notice-generator' || selectedMenu?.startsWith('notice') || selectedMenu === 'ecourts-services' || selectedMenu === 'ecourts-search' || selectedMenu?.startsWith('ecourts') || selectedMenu === 'legal-library' || selectedMenu === 'acts-browser' || selectedMenu?.startsWith('legal-library'))) ||
              (isAIServices && (selectedMenu === 'ai-assistant' || selectedMenu.startsWith('ai-')));

            const isExpanded =
              expandedSections[section.id] !== undefined
                ? Boolean(expandedSections[section.id])
                : Boolean(isSectionSelected);

            return (
              <div key={section.id} className="sidebar-accordion-group">
                <button
                  type="button"
                  className={`sidebar-menu-item expandable ${Boolean(section.subItems && section.subItems.length > 0) ? "has-subitems" : "no-subitems"} ${
                    isSectionSelected ? 'active' : ''
                  }`}
                  onClick={() => {
                    toggleSection(section.id);
                    if (section.id === 'documents') {
                      handleItemClick('documents-panel');
                    } else if (section.id === 'consultation') {
                      handleItemClick('consultation-appointments');
                    } else if (section.id === 'cases') {
                      handleItemClick('cases-my');
                    } else if (section.id === 'calendar') {
                      handleItemClick('calendar-appointments');
                    } else if (section.id === 'payments') {
                      handleItemClick('payments-transactions');
                    } else if (section.id === 'legal-services') {
                      handleItemClick('notice-generator');
                    } else if (section.id === 'ai-services') {
                      handleItemClick('ai-assistant');
                    } else {
                      handleItemClick(section.id);
                    }
                  }}
                  aria-expanded={isExpanded}
                  title={sectionLabel}
                >
                  <span className="menu-item-icon">
                    <IconComponent size={20} strokeWidth={2.2} />
                  </span>
                  <span className="menu-item-text">{sectionLabel}</span>
                  <span className="accordion-chevron">
                    {isExpanded ? (
                      <ChevronDown size={16} strokeWidth={2.4} />
                    ) : (
                      <ChevronRight size={16} strokeWidth={2.4} />
                    )}
                  </span>
                </button>

                {isExpanded && section.subItems && (
                  <div className="sidebar-submenu">
                    {section.subItems.map((subItem) => {
                      const SubIcon = subItem.icon;
                      const subLabel = subItem.translationKey ? t(subItem.translationKey, subItem.label) : subItem.label;
                      const isSubSelected =
                        selectedMenu === subItem.id ||
                        (isCalendar && selectedMenu === 'calendar' && subItem.id === 'calendar-appointments') ||
                        (isConsultation && selectedMenu === 'consultation' && subItem.id === 'consultation-appointments') ||
                        (section.id === 'payments' && (selectedMenu === 'payments' || selectedMenu === 'payments-transactions') && subItem.id === 'payments-transactions') ||
                        (section.id === 'payments' && selectedMenu === 'payments-plans' && subItem.id === 'payments-plans') ||
                        (section.id === 'legal-services' && (selectedMenu === 'notice-generator' || selectedMenu === 'legal-services') && subItem.id === 'notice-generator') ||
                        (section.id === 'legal-services' && (selectedMenu === 'ecourts-services' || selectedMenu === 'ecourts-search' || selectedMenu?.startsWith('ecourts')) && subItem.id === 'ecourts-services') ||
                        (section.id === 'legal-services' && (selectedMenu === 'legal-library' || selectedMenu === 'acts-browser' || selectedMenu?.startsWith('legal-library')) && subItem.id === 'legal-library');

                      return (
                        <button
                          key={subItem.id}
                          type="button"
                          className={`sidebar-submenu-item ${
                            isSubSelected ? 'active' : ''
                          }`}
                          onClick={() => handleItemClick(subItem.id)}
                        >
                          <span className="submenu-item-dot" />
                          <span className="submenu-item-icon">
                            <SubIcon size={16} strokeWidth={2.2} />
                          </span>
                          <span className="submenu-item-text">
                            {subLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {/* Direct In-Menu Logout (Elevated well above taskbar) */}
          <div
            className="sidebar-menu-group"
            style={{
              marginTop: '16px',
              paddingTop: '14px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              marginBottom: '32px',
              paddingBottom: '12px',
            }}
          >
            <button
              type="button"
              className="sidebar-menu-item"
              onClick={() => {
                if (onLogout) {
                  onLogout();
                }
                if (isMobileOpen && onCloseMobile) {
                  onCloseMobile();
                }
              }}
              style={{
                background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.22) 0%, rgba(185, 28, 28, 0.3) 100%)',
                border: '1.5px solid #EF4444',
                color: '#FFFFFF',
                fontWeight: 700,
                width: '100%',
                padding: '11px 14px',
                borderRadius: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '13px',
                minHeight: '44px',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 10px rgba(220, 38, 38, 0.25)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#DC2626';
                e.currentTarget.style.color = '#FFFFFF';
                e.currentTarget.style.borderColor = '#FCA5A5';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(220, 38, 38, 0.45)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(220, 38, 38, 0.22) 0%, rgba(185, 28, 28, 0.3) 100%)';
                e.currentTarget.style.color = '#FFFFFF';
                e.currentTarget.style.borderColor = '#EF4444';
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(220, 38, 38, 0.25)';
              }}
              title={t('logout', 'Logout of NyaySetu')}
            >
              <span className="menu-item-icon" style={{ color: '#EF4444', display: 'flex', alignItems: 'center' }}>
                <LogOut size={19} strokeWidth={2.4} />
              </span>
              <span className="menu-item-text" style={{ color: '#FFFFFF', fontWeight: 700, fontSize: '15px' }}>
                {t('logout', 'Logout')}
              </span>
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
}
