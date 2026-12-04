import React, { useState, useEffect, useMemo } from 'react';
import '../../styles/AdminManagement.css';
import { useLanguage } from '../../localization/LanguageContext';
import nyaySetuDataService, { DATA_CHANGE_EVENT } from '../../services/nyaySetuDataService';
import { useAuth } from '../../context/AuthContext';
import ProfileRedesignedView from '../profile/ProfileRedesignedView';
import AdvocateManagementView from './AdvocateManagementView';
import ClientManagementView from './ClientManagementView';
import CitizenManagementView from './CitizenManagementView';
import {
  LayoutGrid,
  Scale,
  Users,
  Briefcase,
  Calendar,
  Shield,
  CreditCard,
  Folder,
  Bell,
  BarChart3,
  Settings,
  Award,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Send,
  Plus,
  Download,
  FileText,
  UserCheck,
  Check,
  X,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Building,
  Phone,
  Mail,
  Video,
  Save,
} from 'lucide-react';

export default function AdminDashboardView({
  selectedMenu = 'admin-dashboard',
  onNavigate,
  showToast = () => {},
}) {
  const { currentLocale } = useLanguage();
  const { user, updateUserProfile } = useAuth();

  // Core Data States
  const [kpis, setKpis] = useState({
    totalAdvocates: 4,
    totalClients: 4,
    totalCitizens: 4,
    totalCases: 5,
    totalConsultations: 3,
    pendingLegalAid: 2,
    activeSubscriptions: 3,
    paymentOverview: '₹5,000',
  });

  const [cases, setCases] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [legalAidList, setLegalAidList] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [settings, setSettings] = useState(nyaySetuDataService.getSystemSettings());
  const [advocates, setAdvocates] = useState([]);

  // Modals & Interactive View States
  const [selectedCaseModal, setSelectedCaseModal] = useState(null);
  const [selectedConsultationModal, setSelectedConsultationModal] = useState(null);
  const [selectedLegalAidModal, setSelectedLegalAidModal] = useState(null);
  const [showAssignAdvocateModal, setShowAssignAdvocateModal] = useState(null);
  const [showSendNotificationModal, setShowSendNotificationModal] = useState(false);
  const [showSettingsSavedAlert, setShowSettingsSavedAlert] = useState(false);

  // Search & Filters for Subviews
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Load and subscribe to real-time data
  const reloadData = () => {
    setKpis(nyaySetuDataService.getAdminKPIs());
    setCases(nyaySetuDataService.getCases());
    setConsultations(nyaySetuDataService.getConsultations('advocate'));
    setLegalAidList(nyaySetuDataService.getLegalAidRequests());
    setSubscriptions(nyaySetuDataService.getSubscriptions());
    setPayments(nyaySetuDataService.getPayments());
    setDocuments(nyaySetuDataService.getDocuments('admin'));
    setNotifications(nyaySetuDataService.getNotifications('admin'));
    setActivityLogs(nyaySetuDataService.getActivityLogs());
    setSettings(nyaySetuDataService.getSystemSettings());
    setAdvocates(nyaySetuDataService.getAdvocates());
  };

  useEffect(() => {
    reloadData();
    const adminUid = currentUser?.uid || currentUser?.id || 'admin_1';
    const adminEmail = currentUser?.email || 'admin@nyaysetu.in';
    const unsubNotifs = nyaySetuDataService.subscribeToUserNotifications(
      { userId: adminUid, userEmail: adminEmail, role: 'admin' },
      (notifs) => setNotifications(Array.isArray(notifs) ? notifs : [])
    );
    const handleSync = () => reloadData();
    window.addEventListener(DATA_CHANGE_EVENT, handleSync);
    return () => {
      if (typeof unsubNotifs === 'function') unsubNotifs();
      window.removeEventListener(DATA_CHANGE_EVENT, handleSync);
    };
  }, [currentUser?.id, currentUser?.uid, currentUser?.email]);

  // ==========================================
  // 1. ADMIN DASHBOARD OVERVIEW (KPIs & Metrics)
  // ==========================================
  const renderDashboardOverview = () => (
    <div>
      {/* Top Banner */}
      <div className="admin-header-banner" style={{ background: 'linear-gradient(135deg, #0A192F 0%, #172A45 100%)', borderRadius: '12px', padding: '24px 28px', color: '#FFFFFF', marginBottom: '24px', border: '1px solid rgba(212, 175, 55, 0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#D4AF37', textTransform: 'uppercase', letterSpacing: '1px' }}>
            National Legal Technology Administration
          </span>
          <h1 style={{ margin: '6px 0', fontSize: '1.7rem', color: '#F8FAFC' }}>
            NyaySetu Super Admin Control Center
          </h1>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#94A3B8' }}>
            System-wide oversight across Advocates, Litigants, Citizens, eCourts records, and NALSA Free Legal Aid.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="admin-mgmt-btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            onClick={() => setShowSendNotificationModal(true)}
          >
            <Bell size={16} /> Broadcast Notification
          </button>
        </div>
      </div>

      {/* 8 Primary KPI Cards (Exact match to User Request) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '16px', marginBottom: '28px' }}>
        {/* Card 1: Total Advocates */}
        <div
          onClick={() => onNavigate && onNavigate('admin-advocates')}
          style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'transform 0.15s ease, box-shadow 0.15s ease', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748B' }}>Total Advocates</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(10, 25, 47, 0.08)', color: '#0A192F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale size={20} color="#D4AF37" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0A192F' }}>{kpis.totalAdvocates}</div>
          <div style={{ fontSize: '0.78rem', color: '#059669', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <CheckCircle2 size={12} /> Bar Verified Counsel
          </div>
        </div>

        {/* Card 2: Total Clients */}
        <div
          onClick={() => onNavigate && onNavigate('admin-clients')}
          style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748B' }}>Total Clients</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(10, 25, 47, 0.08)', color: '#0A192F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Briefcase size={20} color="#0A192F" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0A192F' }}>{kpis.totalClients}</div>
          <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '4px' }}>Corporate & Private Litigants</div>
        </div>

        {/* Card 3: Total Citizens */}
        <div
          onClick={() => onNavigate && onNavigate('admin-citizens')}
          style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748B' }}>Total Citizens</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(10, 25, 47, 0.08)', color: '#0A192F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20} color="#0A192F" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0A192F' }}>{kpis.totalCitizens}</div>
          <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '4px' }}>Legal Awareness Users</div>
        </div>

        {/* Card 4: Total Cases */}
        <div
          onClick={() => onNavigate && onNavigate('admin-cases')}
          style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748B' }}>Total Cases</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(10, 25, 47, 0.08)', color: '#0A192F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Folder size={20} color="#C28E1D" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0A192F' }}>{kpis.totalCases}</div>
          <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '4px' }}>Civil, Criminal & Commercial</div>
        </div>

        {/* Card 5: Total Consultations */}
        <div
          onClick={() => onNavigate && onNavigate('admin-consultations')}
          style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748B' }}>Total Consultations</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(10, 25, 47, 0.08)', color: '#0A192F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Video size={20} color="#D4AF37" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0A192F' }}>{kpis.totalConsultations}</div>
          <div style={{ fontSize: '0.78rem', color: '#059669', marginTop: '4px' }}>Video & Audio Appointments</div>
        </div>

        {/* Card 6: Pending Legal Aid Applications */}
        <div
          onClick={() => onNavigate && onNavigate('admin-legal-aid')}
          style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748B' }}>Pending Legal Aid</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.15)', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#B45309' }}>{kpis.pendingLegalAid}</div>
          <div style={{ fontSize: '0.78rem', color: '#B45309', marginTop: '4px' }}>Awaiting Advocate Assignment</div>
        </div>

        {/* Card 7: Active Subscriptions */}
        <div
          onClick={() => onNavigate && onNavigate('admin-subscriptions')}
          style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748B' }}>Active Subscriptions</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(10, 25, 47, 0.08)', color: '#0A192F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={20} color="#D4AF37" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0A192F' }}>{kpis.activeSubscriptions}</div>
          <div style={{ fontSize: '0.78rem', color: '#059669', marginTop: '4px' }}>Advocate & Litigant Plans</div>
        </div>

        {/* Card 8: Payment Overview */}
        <div
          onClick={() => onNavigate && onNavigate('admin-payments')}
          style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', cursor: 'pointer', transition: 'transform 0.15s ease', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#64748B' }}>Payment Volume</span>
            <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#0A192F' }}>{kpis.paymentOverview}</div>
          <div style={{ fontSize: '0.78rem', color: '#059669', marginTop: '4px' }}>Settled Escrow Payments</div>
        </div>
      </div>

      {/* Two Column Layout: Quick Actions & Live Activity Stream */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '20px' }}>
        {/* Left: Pending Legal Aid Applications Awaiting Admin Review */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="#D4AF37" /> Free Legal Aid Queue (NALSA / DLSA)
            </h3>
            <button
              className="admin-mgmt-back-btn"
              style={{ fontSize: '0.82rem', color: '#0A192F', border: '1px solid #CBD5E1', padding: '4px 10px', whiteSpace: 'nowrap' }}
              onClick={() => onNavigate && onNavigate('admin-legal-aid')}
            >
              Manage All ({legalAidList.length}) →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {legalAidList.slice(0, 3).map((aid) => (
              <div
                key={aid.id}
                style={{ padding: '14px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}
              >
                <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                  <div style={{ fontWeight: '700', color: '#0A192F', fontSize: '0.95rem' }}>
                    {aid.applicantName} • <span style={{ fontSize: '0.8rem', color: '#64748B' }}>{aid.applicationId || aid.id}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '2px' }}>
                    Category: <strong>{aid.category}</strong> • Income: {aid.annualIncome}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '2px' }}>
                    {aid.dlsaOffice}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', padding: '4px 8px', borderRadius: '12px', background: aid.status === 'Advocate Assigned' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: aid.status === 'Advocate Assigned' ? '#059669' : '#B45309' }}>
                    ● {aid.status}
                  </span>
                  <button
                    className="admin-mgmt-btn-primary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    onClick={() => {
                      setSelectedLegalAidModal(aid);
                      setShowAssignAdvocateModal(aid);
                    }}
                  >
                    {aid.status === 'Advocate Assigned' ? 'Reassign' : 'Review & Assign'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Real-time System Activity Stream */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="#D4AF37" /> Real-time System Activity Log
            </h3>
            <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Audit Trail</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {activityLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', padding: '10px 12px', background: '#F8FAFC', borderRadius: '6px', fontSize: '0.85rem' }}
              >
                <div>
                  <strong style={{ color: '#0A192F' }}>{log.action}</strong> • <span style={{ color: '#475569' }}>{log.user} ({log.role})</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{log.timestamp}</span>
                  <span style={{ fontSize: '0.72rem', background: '#DCFCE7', color: '#15803D', padding: '2px 6px', borderRadius: '4px', fontWeight: '600' }}>
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // ==========================================
  // 5. CASE MANAGEMENT (Monitor all cases, assigned advocates, track status)
  // ==========================================
  const renderCaseManagement = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Folder size={24} color="#D4AF37" /> Platform Case Management & Allocation
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Monitor court filings, CNR numbers, assigned legal counsel, and live stages across Indian jurisdictions.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flex: '1 1 220px', maxWidth: '320px', minWidth: 0 }}>
          <input
            type="text"
            placeholder="Search by case no, party, court..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="admin-mgmt-search-input"
            style={{ width: '100%' }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {cases
          .filter((c) => !searchQuery || c.caseNumber?.toLowerCase().includes(searchQuery.toLowerCase()) || c.parties?.toLowerCase().includes(searchQuery.toLowerCase()))
          .map((c) => (
            <div
              key={c.id}
              style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}
            >
              <div style={{ maxWidth: '650px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: '700', fontSize: '1.05rem', color: '#0A192F' }}>{c.caseNumber}</span>
                  <span style={{ fontSize: '0.8rem', color: '#64748B', fontFamily: 'monospace' }}>CNR: {c.cnrNumber}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', padding: '3px 8px', borderRadius: '12px', background: c.status === 'Hearing Scheduled' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(10, 25, 47, 0.08)', color: c.status === 'Hearing Scheduled' ? '#059669' : '#0A192F' }}>
                    ● {c.status}
                  </span>
                </div>
                <div style={{ fontWeight: '600', color: '#334155', margin: '4px 0' }}>{c.parties}</div>
                <div style={{ fontSize: '0.82rem', color: '#64748B' }}>
                  Court: <strong>{c.court}</strong> • Client: {c.client}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#C28E1D', marginTop: '4px', fontWeight: '600' }}>
                  Assigned Advocate: {c.advocate || 'Adv. Rajeshwar Rao'}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="admin-mgmt-btn-primary"
                  style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                  onClick={() => setSelectedCaseModal(c)}
                >
                  <Eye size={14} /> View Case Record
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );

  // ==========================================
  // 6. CONSULTATION MANAGEMENT (View all requests, monitor status, payments)
  // ==========================================
  const renderConsultationManagement = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Video size={24} color="#D4AF37" /> Consultation & Video Advisory Operations
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Track client-to-advocate and citizen-to-advocate consultation bookings, escrow fees, and video room sessions.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {consultations.map((c) => (
          <div
            key={c.id}
            style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '8px', background: '#0A192F', color: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {c.mode?.includes('Video') ? <Video size={20} /> : <Phone size={20} />}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h4 style={{ margin: 0, color: '#0A192F', fontSize: '1rem' }}>{c.advocateName}</h4>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', padding: '2px 8px', borderRadius: '10px', background: c.status === 'Scheduled' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: c.status === 'Scheduled' ? '#059669' : '#B45309' }}>
                    ● {c.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#334155', marginTop: '2px' }}>
                  Applicant: <strong>{c.clientName}</strong> ({c.clientEmail || 'Litigant'}) • Slot: <strong>{c.dateTime}</strong>
                </div>
                <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '2px' }}>
                  Purpose: {c.purpose}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0A192F' }}>{c.fee || '₹2,500'}</span>
                <div style={{ fontSize: '0.75rem', color: '#059669' }}>Paid via Escrow</div>
              </div>
              <button
                className="admin-mgmt-btn-primary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => setSelectedConsultationModal(c)}
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================
  // 7. LEGAL AID MANAGEMENT (NALSA / DLSA Lifecycle & Advocate Assignment)
  // ==========================================
  const renderLegalAidManagement = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={24} color="#D4AF37" /> NALSA / DLSA Free Legal Aid Administration
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Manage statutory legal aid applications, enforce Section 12 criteria, approve petitions, and assign verified Advocates.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {legalAidList.map((aid) => (
          <div
            key={aid.id}
            style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}
          >
            <div style={{ maxWidth: '700px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#0A192F' }}>{aid.applicantName}</h4>
                <span style={{ fontSize: '0.8rem', color: '#64748B', fontFamily: 'monospace' }}>Ref: {aid.applicationId || aid.id}</span>
                <span style={{ fontSize: '0.78rem', fontWeight: '700', padding: '3px 10px', borderRadius: '12px', background: aid.status === 'Advocate Assigned' || aid.status === 'Approved' ? 'rgba(16, 185, 129, 0.15)' : aid.status === 'Rejected' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: aid.status === 'Advocate Assigned' || aid.status === 'Approved' ? '#059669' : aid.status === 'Rejected' ? '#DC2626' : '#B45309' }}>
                  ● Status: {aid.status}
                </span>
              </div>

              <div style={{ fontSize: '0.86rem', color: '#334155', margin: '6px 0' }}>
                Category: <strong>{aid.category}</strong> • Income: <strong>{aid.annualIncome}</strong> • District: <strong>{aid.district}</strong>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#64748B' }}>
                {aid.caseSummary}
              </div>

              <div style={{ marginTop: '8px', fontSize: '0.82rem', color: '#C28E1D', fontWeight: '600' }}>
                Assigned Pro Bono Counsel: {aid.assignedAdvocate ? `${aid.assignedAdvocate}` : 'None (Pending Admin Assignment)'}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <button
                className="admin-mgmt-btn-primary"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                onClick={() => setShowAssignAdvocateModal(aid)}
              >
                {aid.assignedAdvocate ? 'Reassign Advocate' : 'Assign Panel Advocate'}
              </button>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  style={{ background: '#DCFCE7', color: '#15803D', border: '1px solid #86EFAC', borderRadius: '6px', padding: '4px 10px', fontSize: '0.78rem', fontWeight: '600', cursor: 'pointer' }}
                  onClick={async () => {
                    await nyaySetuDataService.updateLegalAidStatus(aid.id, 'Approved', aid.assignedAdvocate, 'Approved by Legal Aid Board');
                    showToast(`✓ Legal Aid Application ${aid.applicationId || aid.id} Approved.`);
                  }}
                >
                  Approve
                </button>
                <button
                  style={{ background: '#FEE2E2', color: '#991B1B', border: '1px solid #FCA5A5', borderRadius: '6px', padding: '4px 10px', fontSize: '0.78rem', fontWeight: '600', cursor: 'pointer' }}
                  onClick={async () => {
                    await nyaySetuDataService.updateLegalAidStatus(aid.id, 'Rejected', null, 'Failed income threshold / documentation incomplete');
                    showToast(`✗ Application ${aid.applicationId || aid.id} Rejected.`);
                  }}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================
  // 8. SUBSCRIPTION MANAGEMENT
  // ==========================================
  const renderSubscriptionManagement = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={24} color="#D4AF37" /> Subscription Plans & Membership Tiers
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Monitor active advocate chambers subscriptions, corporate litigant retainers, and billing cycles.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '16px' }}>
        {subscriptions.map((sub) => (
          <div
            key={sub.id}
            style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px', background: '#F8FAFC', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', padding: '3px 8px', borderRadius: '10px', background: '#0A192F', color: '#D4AF37' }}>
                  {sub.planTier}
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', padding: '3px 8px', borderRadius: '10px', background: sub.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)', color: sub.status === 'Active' ? '#059669' : '#DC2626' }}>
                  ● {sub.status}
                </span>
              </div>
              <h3 style={{ margin: '4px 0', fontSize: '1.1rem', color: '#0A192F' }}>{sub.planName}</h3>
              <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0A192F', margin: '6px 0' }}>{sub.price}</div>
              <div style={{ fontSize: '0.85rem', color: '#334155', marginBottom: '6px' }}>
                Subscriber: <strong>{sub.userName}</strong> ({sub.userRole})
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                Expires: {sub.expiryDate} • Method: {sub.paymentMethod}
              </div>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '12px', marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                style={{ fontSize: '0.8rem', color: '#0A192F', background: 'none', border: '1px solid #CBD5E1', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer' }}
                onClick={async () => {
                  const nextStatus = sub.status === 'Active' ? 'Expired' : 'Active';
                  await nyaySetuDataService.updateSubscriptionStatus(sub.id, nextStatus);
                  showToast(`Subscription ${sub.id} marked as ${nextStatus}`);
                }}
              >
                Toggle Status
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================
  // 9. PAYMENT MANAGEMENT
  // ==========================================
  const renderPaymentManagement = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={24} color="#D4AF37" /> Financial Transactions & Invoices
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Escrow transaction audits, statutory fee remittances, invoice receipts, and client payments.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {payments.map((p) => (
          <div
            key={p.id}
            style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px 20px', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: '700', color: '#0A192F', fontSize: '0.98rem' }}>{p.title}</span>
                <span style={{ fontSize: '0.72rem', background: '#DCFCE7', color: '#15803D', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>
                  {p.status}
                </span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '2px' }}>
                {p.subtitle} • Date: {p.date}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontFamily: 'monospace' }}>
                Receipt: {p.receiptNo || p.id}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0A192F' }}>{p.amount}</div>
              <button
                style={{ background: 'none', border: 'none', color: '#C28E1D', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', padding: 0, marginTop: '2px' }}
                onClick={() => showToast(`📥 Downloading Invoice: ${p.receiptNo || p.id}`)}
              >
                Download Receipt →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================
  // 10. DOCUMENTS MANAGEMENT
  // ==========================================
  const renderDocumentsManagement = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Folder size={24} color="#D4AF37" /> Encrypted Vault & Documents Oversight
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Audit privileged documents stored under Section 126 Evidence Act / BSA 2023 with cryptographic checksums.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '14px' }}>
        {documents.map((d) => (
          <div
            key={d.id}
            style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px', background: '#F8FAFC', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#C28E1D', textTransform: 'uppercase' }}>
                  {d.category}
                </span>
                <span style={{ fontSize: '0.72rem', background: '#E2E8F0', padding: '2px 6px', borderRadius: '4px' }}>
                  {d.size}
                </span>
              </div>
              <h4 style={{ margin: '4px 0', fontSize: '0.98rem', color: '#0A192F', lineHeight: '1.4' }}>{d.title}</h4>
              <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '4px' }}>
                Client: {d.clientName} • Advocate: {d.advocateName}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748B', fontFamily: 'monospace', marginTop: '4px', wordBreak: 'break-all' }}>
                SHA256: {d.checksum?.substring(0, 24)}...
              </div>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '10px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', color: '#059669', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <ShieldCheck size={14} /> 256-bit Encrypted
              </span>
              <button
                style={{ background: 'none', border: '1px solid #CBD5E1', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', color: '#0A192F', cursor: 'pointer' }}
                onClick={() => showToast(`📥 Downloading encrypted document: ${d.title}`)}
              >
                Inspect
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================
  // 11. NOTIFICATIONS MANAGEMENT
  // ==========================================
  const renderNotificationsManagement = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={24} color="#D4AF37" /> System Notifications & Broadcast Center
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Dispatch statutory advisories, platform maintenance notices, and broadcast alerts across roles.
          </p>
        </div>
        <button
          className="admin-mgmt-btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          onClick={() => setShowSendNotificationModal(true)}
        >
          <Send size={15} /> Compose Broadcast
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {notifications.map((n) => (
          <div
            key={n.id}
            style={{ border: '1px solid #E2E8F0', borderRadius: '8px', padding: '14px 18px', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: '700', color: '#0A192F', fontSize: '0.95rem' }}>{n.title}</span>
                <span style={{ fontSize: '0.72rem', background: '#E2E8F0', padding: '2px 8px', borderRadius: '10px', textTransform: 'capitalize' }}>
                  Target: {n.targetRoles?.join(', ') || 'All Roles'}
                </span>
              </div>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#475569' }}>
                {n.message}
              </p>
            </div>
            <span style={{ fontSize: '0.78rem', color: '#64748B' }}>{n.time || 'Recent'}</span>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================
  // 12. REPORTS & ANALYTICS
  // ==========================================
  const renderReportsAnalytics = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={24} color="#D4AF37" /> Platform Reports, Metrics & Analytics
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            High-level metrics on case disposal velocity, legal aid penetration, and advocate adoption across districts.
          </p>
        </div>
        <button
          className="admin-mgmt-btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          onClick={() => showToast('📥 Exporting Comprehensive Annual PDF Audit Report...')}
        >
          <Download size={15} /> Export Audit Report (PDF)
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px', background: '#F8FAFC' }}>
          <h4 style={{ margin: '0 0 12px 0', color: '#0A192F' }}>Legal Categories Breakdown</h4>
          <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '2' }}>
            <div>● Commercial Summary Suits (CPC Order 37): <strong>35%</strong></div>
            <div>● Cyber Fraud & e-FIR Advice (BNSS 173): <strong>25%</strong></div>
            <div>● Section 138 NI Act Cheque Disrepute: <strong>20%</strong></div>
            <div>● Senior Citizen & Pro Bono Welfare: <strong>12%</strong></div>
            <div>● Property, Tenancy & Eviction: <strong>8%</strong></div>
          </div>
        </div>

        <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', padding: '18px', background: '#F8FAFC' }}>
          <h4 style={{ margin: '0 0 12px 0', color: '#0A192F' }}>Jurisdiction & Court Density</h4>
          <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '2' }}>
            <div>● High Court of Judicature at Bombay: <strong>45%</strong></div>
            <div>● NCLT Mumbai / Commercial Courts: <strong>25%</strong></div>
            <div>● District & Sessions Court, Pune: <strong>15%</strong></div>
            <div>● DLSA Nashik & Satara Tribunals: <strong>15%</strong></div>
          </div>
        </div>
      </div>
    </div>
  );

  // ==========================================
  // 13. SETTINGS & PLATFORM CONFIGURATION
  // ==========================================
  const renderSettings = () => (
    <div
      style={{
        background: '#FFFFFF',
        border: '1.5px solid #E2E8F0',
        borderTop: '3.5px solid #D4AF37',
        borderRadius: '16px',
        padding: '28px 32px',
        boxShadow: '0 4px 18px rgba(10, 25, 47, 0.04)',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          borderBottom: '1.5px solid #F1F5F9',
          paddingBottom: '20px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(212, 175, 55, 0.12)',
              border: '1px solid rgba(212, 175, 55, 0.3)',
              borderRadius: '6px',
              padding: '3px 10px',
              fontSize: '11px',
              fontWeight: '700',
              color: '#997300',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: '8px',
            }}
          >
            <Settings size={13} color="#D4AF37" /> Master Control Panel
          </div>
          <h2
            style={{
              margin: 0,
              fontSize: '1.35rem',
              color: '#0A192F',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            Global Website Settings & Infrastructure Policies
          </h2>
          <p style={{ margin: '6px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Configure national statutory helpline numbers, system alert email, and privilege standards.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: settings.maintenanceMode ? '#FEF2F2' : '#F0FDF4',
            border: settings.maintenanceMode ? '1px solid #FCA5A5' : '1px solid #BBF7D0',
            padding: '6px 14px',
            borderRadius: '20px',
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: settings.maintenanceMode ? '#EF4444' : '#10B981',
              display: 'inline-block',
            }}
          ></span>
          <span
            style={{
              fontSize: '12.5px',
              fontWeight: '700',
              color: settings.maintenanceMode ? '#991B1B' : '#15803D',
            }}
          >
            {settings.maintenanceMode ? 'Maintenance Mode Active' : 'System Online & Operational'}
          </span>
        </div>
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.target;
          const updated = {
            ...settings,
            platformName: form.platformName.value,
            portalTagline: form.portalTagline ? form.portalTagline.value : settings.portalTagline,
            nalsaHelpline: form.nalsaHelpline.value,
            legalAidSupportEmail: form.legalAidSupportEmail.value,
            systemAlertEmail: form.systemAlertEmail.value,
            maintenanceMode: form.maintenanceMode.checked,
          };
          await nyaySetuDataService.updateSystemSettings(updated);
          setSettings(updated);
          setShowSettingsSavedAlert(true);
          setTimeout(() => setShowSettingsSavedAlert(false), 3000);
          showToast('✓ Platform settings saved and synced across system.');
        }}
        style={{ width: '100%' }}
      >
        {showSettingsSavedAlert && (
          <div
            style={{
              background: '#ECFDF5',
              color: '#065F46',
              border: '1px solid #A7F3D0',
              borderRadius: '10px',
              padding: '14px 18px',
              marginBottom: '22px',
              fontSize: '0.92rem',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.12)',
            }}
          >
            <CheckCircle2 size={20} color="#059669" />
            <span>Settings successfully saved and updated across NyaySetu infrastructure!</span>
          </div>
        )}

        {/* Section 1: Platform Identity */}
        <div
          style={{
            background: '#FAF8F5',
            border: '1px solid #EAE3D2',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '14px',
              borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
              paddingBottom: '10px',
            }}
          >
            <Building size={18} color="#0A192F" />
            <h3
              style={{
                margin: 0,
                fontSize: '0.96rem',
                fontWeight: '700',
                color: '#0A192F',
                textTransform: 'uppercase',
                letterSpacing: '0.3px',
              }}
            >
              Platform Identity & Public Presence
            </h3>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
              gap: '16px',
            }}
          >
            <div className="admin-mgmt-form-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>
                Platform Name <span style={{ color: '#D4AF37' }}>*</span>
              </label>
              <input
                type="text"
                name="platformName"
                className="admin-mgmt-input"
                defaultValue={settings.platformName || 'NYAYSETU Legal Technology Platform'}
                required
              />
            </div>
            <div className="admin-mgmt-form-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>
                Platform Tagline
              </label>
              <input
                type="text"
                name="portalTagline"
                className="admin-mgmt-input"
                defaultValue={settings.portalTagline || 'Justice for All, One Unified Platform'}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Statutory Helplines & Legal Aid Routing */}
        <div
          style={{
            background: '#FAF8F5',
            border: '1px solid #EAE3D2',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '14px',
              borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
              paddingBottom: '10px',
            }}
          >
            <Phone size={18} color="#0A192F" />
            <h3
              style={{
                margin: 0,
                fontSize: '0.96rem',
                fontWeight: '700',
                color: '#0A192F',
                textTransform: 'uppercase',
                letterSpacing: '0.3px',
              }}
            >
              National Statutory Helpline & Legal Aid Routing
            </h3>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
              gap: '16px',
            }}
          >
            <div className="admin-mgmt-form-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>
                NALSA National Helpline <span style={{ color: '#D4AF37' }}>*</span>
              </label>
              <input
                type="text"
                name="nalsaHelpline"
                className="admin-mgmt-input"
                defaultValue={settings.nalsaHelpline || '15100'}
                placeholder="e.g. 15100"
                required
              />
            </div>
            <div className="admin-mgmt-form-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>
                Legal Aid Support Email <span style={{ color: '#D4AF37' }}>*</span>
              </label>
              <input
                type="email"
                name="legalAidSupportEmail"
                className="admin-mgmt-input"
                defaultValue={settings.legalAidSupportEmail || 'nalsa.support@nyaysetu.gov.in'}
                placeholder="e.g. nalsa.support@nyaysetu.gov.in"
                required
              />
            </div>
          </div>
        </div>

        {/* Section 3: Operational Alerts & Security Standards */}
        <div
          style={{
            background: '#FAF8F5',
            border: '1px solid #EAE3D2',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '14px',
              borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
              paddingBottom: '10px',
            }}
          >
            <ShieldCheck size={18} color="#0A192F" />
            <h3
              style={{
                margin: 0,
                fontSize: '0.96rem',
                fontWeight: '700',
                color: '#0A192F',
                textTransform: 'uppercase',
                letterSpacing: '0.3px',
              }}
            >
              System Alert Routing & Statutory Privilege
            </h3>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
              gap: '16px',
            }}
          >
            <div className="admin-mgmt-form-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>
                System Alert Email (DevOps / Admin) <span style={{ color: '#D4AF37' }}>*</span>
              </label>
              <input
                type="email"
                name="systemAlertEmail"
                className="admin-mgmt-input"
                defaultValue={settings.systemAlertEmail || 'admin@nyaysetu.in'}
                placeholder="e.g. admin@nyaysetu.in"
                required
              />
            </div>
            <div className="admin-mgmt-form-group" style={{ marginBottom: 0 }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1E293B', marginBottom: '6px' }}>
                Statutory Privilege & Encryption Standard
              </label>
              <input
                type="text"
                readOnly
                className="admin-mgmt-input"
                value={settings.encryptionStandard || 'AES-256-GCM / Section 126 BSA 2023 Privileged'}
                style={{ backgroundColor: '#F1F5F9', color: '#475569', cursor: 'not-allowed', fontWeight: '500' }}
              />
            </div>
          </div>
        </div>

        {/* Section 4: Maintenance Mode Banner */}
        <div
          style={{
            background: '#F8FAFC',
            padding: '18px 20px',
            borderRadius: '12px',
            border: '1.5px solid #E2E8F0',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '14px',
          }}
        >
          <input
            type="checkbox"
            id="maintenanceModeCheckbox"
            name="maintenanceMode"
            defaultChecked={settings.maintenanceMode}
            style={{ width: '20px', height: '20px', marginTop: '2px', cursor: 'pointer', accentColor: '#0A192F' }}
          />
          <div>
            <label
              htmlFor="maintenanceModeCheckbox"
              style={{ display: 'block', cursor: 'pointer', margin: 0, fontWeight: '700', color: '#0A192F', fontSize: '14px' }}
            >
              Enable System Maintenance Banner (Public portal read-only)
            </label>
            <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#64748B', lineHeight: '1.4' }}>
              When activated, public citizens and litigants are notified of ongoing scheduled maintenance. Active consultations and urgent filings can be deferred safely.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
            borderTop: '1px solid #F1F5F9',
            paddingTop: '20px',
          }}
        >
          <span style={{ fontSize: '12px', color: '#94A3B8' }}>
            🔒 All configuration parameters are protected under Ministry of Law & Justice Digital Safeguards.
          </span>
          <button
            type="submit"
            className="admin-mgmt-btn-primary"
            style={{
              padding: '12px 28px',
              fontSize: '14px',
              fontWeight: '700',
              gap: '8px',
              backgroundColor: '#0A192F',
              color: '#F8FAFC',
              border: '1.5px solid #D4AF37',
              borderRadius: '10px',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(10, 25, 47, 0.18)',
            }}
          >
            <Save size={17} color="#D4AF37" /> Save Configuration
          </button>
        </div>
      </form>
    </div>
  );

  // ==========================================
  // VIEW ROUTER
  // ==========================================
  let content;
  if (selectedMenu === 'admin-advocates') {
    content = <AdvocateManagementView onBackToDashboard={() => onNavigate && onNavigate('admin-dashboard')} showToast={showToast} />;
  } else if (selectedMenu === 'admin-clients') {
    content = <ClientManagementView onBackToDashboard={() => onNavigate && onNavigate('admin-dashboard')} showToast={showToast} />;
  } else if (selectedMenu === 'admin-citizens') {
    content = <CitizenManagementView onBackToDashboard={() => onNavigate && onNavigate('admin-dashboard')} showToast={showToast} />;
  } else if (selectedMenu === 'admin-cases') {
    content = renderCaseManagement();
  } else if (selectedMenu === 'admin-consultations') {
    content = renderConsultationManagement();
  } else if (selectedMenu === 'admin-legal-aid') {
    content = renderLegalAidManagement();
  } else if (selectedMenu === 'admin-subscriptions') {
    content = renderSubscriptionManagement();
  } else if (selectedMenu === 'admin-payments') {
    content = renderPaymentManagement();
  } else if (selectedMenu === 'admin-documents') {
    content = renderDocumentsManagement();
  } else if (selectedMenu === 'admin-notifications') {
    content = renderNotificationsManagement();
  } else if (selectedMenu === 'admin-reports') {
    content = renderReportsAnalytics();
  } else if (selectedMenu === 'admin-settings') {
    content = renderSettings();
  } else if (selectedMenu === 'admin-profile' || selectedMenu === 'profile') {
    content = (
      <ProfileRedesignedView
        user={user}
        role="admin"
        updateUserProfile={updateUserProfile}
        onBackToDashboard={() => onNavigate ? onNavigate('admin-dashboard') : null}
        showToast={showToast}
      />
    );
  } else {
    content = renderDashboardOverview();
  }

  const isEdgeToEdgeAdminView =
    selectedMenu === 'admin-advocates' ||
    selectedMenu === 'admin-clients' ||
    selectedMenu === 'admin-citizens' ||
    selectedMenu === 'admin-profile' ||
    selectedMenu === 'profile';

  return (
    <div
      className={`admin-view-container ${isEdgeToEdgeAdminView ? 'admin-view-container--edge' : ''}`}
      style={{ width: '100%', minHeight: '100vh', boxSizing: 'border-box' }}
    >
      {content}

      {/* MODAL: Assign Panel Advocate to Legal Aid */}
      {showAssignAdvocateModal && (
        <div className="client-modal-backdrop" onClick={() => setShowAssignAdvocateModal(null)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="client-modal-header" style={{ background: '#0A192F', color: '#FFFFFF' }}>
              <h3 style={{ margin: 0, color: '#FFFFFF' }}>Assign Advocate to Free Legal Aid Application</h3>
              <button className="client-modal-close" onClick={() => setShowAssignAdvocateModal(null)} style={{ color: '#FFFFFF' }}>
                ✕
              </button>
            </div>
            <div className="client-modal-body">
              <div style={{ background: '#F8FAFC', padding: '14px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.88rem' }}>
                <div><strong>Applicant:</strong> {showAssignAdvocateModal.applicantName}</div>
                <div><strong>Application Ref:</strong> {showAssignAdvocateModal.applicationId || showAssignAdvocateModal.id}</div>
                <div><strong>Category:</strong> {showAssignAdvocateModal.category}</div>
                <div><strong>Dispute:</strong> {showAssignAdvocateModal.caseSummary}</div>
              </div>

              <div className="admin-mgmt-form-group">
                <label>Select Verified Panel Advocate *</label>
                <select
                  id="selectedAdvocateDropdown"
                  className="admin-mgmt-select"
                  defaultValue={advocates[0]?.name || 'Adv. Rajeshwar Rao'}
                >
                  {advocates.map((adv) => (
                    <option key={adv.id} value={adv.name}>
                      {adv.name} ({adv.courts} • {adv.practiceArea})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button
                  type="button"
                  className="admin-mgmt-back-btn"
                  style={{ color: '#0A192F', border: '1px solid #CBD5E1', padding: '8px 16px' }}
                  onClick={() => setShowAssignAdvocateModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="admin-mgmt-btn-primary"
                  onClick={async () => {
                    const sel = document.getElementById('selectedAdvocateDropdown')?.value || 'Adv. Rajeshwar Rao';
                    await nyaySetuDataService.assignAdvocateToLegalAid(showAssignAdvocateModal.id, sel);
                    setShowAssignAdvocateModal(null);
                    showToast(`✓ Advocate ${sel} assigned to Legal Aid Case ${showAssignAdvocateModal.applicationId || showAssignAdvocateModal.id}!`);
                  }}
                >
                  Confirm & Assign Counsel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Broadcast Notification */}
      {showSendNotificationModal && (
        <div className="client-modal-backdrop" onClick={() => setShowSendNotificationModal(false)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px' }}>
            <div className="client-modal-header" style={{ background: '#0A192F', color: '#FFFFFF' }}>
              <h3 style={{ margin: 0, color: '#FFFFFF' }}>Compose System Broadcast Notification</h3>
              <button className="client-modal-close" onClick={() => setShowSendNotificationModal(false)} style={{ color: '#FFFFFF' }}>
                ✕
              </button>
            </div>
            <div className="client-modal-body">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.target;
                  const title = form.title.value;
                  const message = form.message.value;
                  const role = form.role.value;
                  await nyaySetuDataService.sendSystemNotification({
                    title,
                    message,
                    targetRoles: role === 'all' ? ['all'] : [role],
                    category: 'system',
                  });
                  setShowSendNotificationModal(false);
                  showToast('✓ Broadcast notification dispatched successfully!');
                }}
              >
                <div className="admin-mgmt-form-group">
                  <label>Target Audience *</label>
                  <select name="role" className="admin-mgmt-select">
                    <option value="all">All Users (Advocates, Clients & Citizens)</option>
                    <option value="advocate">Enrolled Advocates Only</option>
                    <option value="client">Clients / Litigants Only</option>
                    <option value="citizen">Citizens Only</option>
                  </select>
                </div>
                <div className="admin-mgmt-form-group">
                  <label>Notification Title *</label>
                  <input type="text" name="title" className="admin-mgmt-input" placeholder="e.g. Scheduled System Upgrade" required />
                </div>
                <div className="admin-mgmt-form-group">
                  <label>Message Content *</label>
                  <textarea name="message" rows="3" className="admin-mgmt-textarea" placeholder="Enter broadcast announcement..." required />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                  <button type="button" className="admin-mgmt-back-btn" style={{ color: '#0A192F', border: '1px solid #CBD5E1', padding: '8px 16px' }} onClick={() => setShowSendNotificationModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="admin-mgmt-btn-primary">
                    Send Broadcast
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Case Details */}
      {selectedCaseModal && (
        <div className="client-modal-backdrop" onClick={() => setSelectedCaseModal(null)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '620px' }}>
            <div className="client-modal-header" style={{ background: '#0A192F', color: '#FFFFFF' }}>
              <h3 style={{ margin: 0, color: '#FFFFFF' }}>Case Record: {selectedCaseModal.caseNumber}</h3>
              <button className="client-modal-close" onClick={() => setSelectedCaseModal(null)} style={{ color: '#FFFFFF' }}>
                ✕
              </button>
            </div>
            <div className="client-modal-body">
              <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '8px', marginBottom: '16px', lineHeight: '1.6', fontSize: '0.88rem' }}>
                <div><strong>Parties:</strong> {selectedCaseModal.parties}</div>
                <div><strong>CNR:</strong> {selectedCaseModal.cnrNumber}</div>
                <div><strong>Court:</strong> {selectedCaseModal.court}</div>
                <div><strong>Current Stage:</strong> {selectedCaseModal.status}</div>
                <div><strong>Assigned Counsel:</strong> {selectedCaseModal.advocate || 'Adv. Rajeshwar Rao'}</div>
                <div><strong>Next Hearing Date:</strong> {selectedCaseModal.hearingDate || '10 Dec 2026'}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button className="admin-mgmt-btn-primary" onClick={() => setSelectedCaseModal(null)}>
                  Close Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Consultation Details */}
      {selectedConsultationModal && (
        <div className="client-modal-backdrop" onClick={() => setSelectedConsultationModal(null)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="client-modal-header" style={{ background: '#0A192F', color: '#FFFFFF' }}>
              <h3 style={{ margin: 0, color: '#FFFFFF' }}>Consultation Audit: {selectedConsultationModal.id}</h3>
              <button className="client-modal-close" onClick={() => setSelectedConsultationModal(null)} style={{ color: '#FFFFFF' }}>
                ✕
              </button>
            </div>
            <div className="client-modal-body">
              <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '8px', marginBottom: '16px', lineHeight: '1.6', fontSize: '0.88rem' }}>
                <div><strong>Advocate:</strong> {selectedConsultationModal.advocateName}</div>
                <div><strong>Applicant:</strong> {selectedConsultationModal.clientName} ({selectedConsultationModal.clientEmail})</div>
                <div><strong>Slot:</strong> {selectedConsultationModal.dateTime}</div>
                <div><strong>Mode:</strong> {selectedConsultationModal.mode}</div>
                <div><strong>Status:</strong> {selectedConsultationModal.status}</div>
                <div><strong>Matter:</strong> {selectedConsultationModal.purpose}</div>
                <div><strong>Fee:</strong> {selectedConsultationModal.fee || '₹2,500'}</div>
                {selectedConsultationModal.meetingLink && (
                  <div><strong>Meeting Link:</strong> <a href={selectedConsultationModal.meetingLink} target="_blank" rel="noreferrer">{selectedConsultationModal.meetingLink}</a></div>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="admin-mgmt-btn-primary" onClick={() => setSelectedConsultationModal(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
