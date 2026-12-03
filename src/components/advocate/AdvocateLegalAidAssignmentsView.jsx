import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../localization/LanguageContext';
import {
  Scale,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowLeft,
  FileText,
  Search,
  Filter,
  Download,
  ExternalLink,
  User,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  Briefcase,
  ChevronRight,
  Eye,
  Building,
} from 'lucide-react';
import nyaySetuDataService, { DATA_CHANGE_EVENT } from '../../services/nyaySetuDataService';

export default function AdvocateLegalAidAssignmentsView({
  onBackToDashboard,
  showToast,
  advocateName = 'Adv. Rajeshwar Rao',
  advocateEmail = '',
}) {
  const { currentLocale } = useLanguage();
  const [assignments, setAssignments] = useState([]);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCase, setSelectedCase] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const reloadAssignments = () => {
    const all = nyaySetuDataService.getLegalAidRequests();
    const isDefaultAdvocate = !advocateEmail || advocateEmail.toLowerCase() === 'rajeshwar.rao@nyaysetu.in';
    const myAssignments = all.filter((a) => {
      if (isDefaultAdvocate) {
        return (
          (a.assignedAdvocate && a.assignedAdvocate.toLowerCase().includes('rajeshwar')) ||
          a.assignedAdvocate === advocateName ||
          a.assignedAdvocateEmail === advocateEmail ||
          (!a.assignedAdvocate && (a.status === 'Advocate Assigned' || a.status === 'In Progress'))
        );
      }
      return (
        (a.assignedAdvocate && a.assignedAdvocate.toLowerCase() === advocateName.toLowerCase()) ||
        (a.assignedAdvocateEmail && a.assignedAdvocateEmail.toLowerCase() === advocateEmail.toLowerCase())
      );
    });
    setAssignments(myAssignments);
  };

  useEffect(() => {
    reloadAssignments();
    const handleDataSync = () => reloadAssignments();
    window.addEventListener(DATA_CHANGE_EVENT, handleDataSync);
    return () => window.removeEventListener(DATA_CHANGE_EVENT, handleDataSync);
  }, [advocateName, advocateEmail]);

  const handleUpdateStatus = async (appId, newStatus, note) => {
    setIsUpdatingStatus(true);
    try {
      await nyaySetuDataService.updateLegalAidStatus(appId, newStatus, note);
      showToast(`⚖️ Legal Aid Case (${appId}) updated to: ${newStatus}`);
      reloadAssignments();
      if (selectedCase && selectedCase.id === appId) {
        setSelectedCase((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      showToast(`❌ Failed to update status: ${err.message}`);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const filteredList = assignments.filter((item) => {
    if (filter === 'Active' && item.status !== 'In Progress' && item.status !== 'Advocate Assigned') return false;
    if (filter === 'Completed' && item.status !== 'Completed') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = (item.applicantName || '').toLowerCase().includes(q);
      const matchId = (item.applicationId || item.id || '').toLowerCase().includes(q);
      const matchCat = (item.category || '').toLowerCase().includes(q);
      const matchSummary = (item.caseSummary || item.description || '').toLowerCase().includes(q);
      return matchName || matchId || matchCat || matchSummary;
    }
    return true;
  });

  const activeCount = assignments.filter((a) => a.status === 'In Progress' || a.status === 'Advocate Assigned').length;
  const completedCount = assignments.filter((a) => a.status === 'Completed').length;

  return (
    <div style={{ padding: '24px', background: '#F8FAFC', minHeight: '85vh', boxSizing: 'border-box' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={onBackToDashboard}
            style={{
              background: '#FFFFFF',
              border: '1.5px solid #E2E8F0',
              borderRadius: '10px',
              padding: '8px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: '#0A192F',
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.45rem', color: '#0A192F', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Scale size={24} color="#D4AF37" /> {currentLocale === 'mr' ? 'मोफत कायदेशीर मदत (DLSA)' : currentLocale === 'hi' ? 'निःशुल्क विधिक सहायता (DLSA)' : 'Free Legal Aid Assignments'}
            </h1>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
              Official statutory legal aid assignments assigned to you by NALSA & DLSA under Section 12, Legal Services Authorities Act, 1987.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={() => showToast('📑 Generating official DLSA pro bono roster report...')}
            style={{
              background: '#0A192F',
              color: '#F3E5AB',
              border: '1px solid #D4AF37',
              borderRadius: '8px',
              padding: '9px 16px',
              fontSize: '0.86rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Download size={14} /> Download DLSA Roster
          </button>
        </div>
      </div>

      {/* Statutory Mandate Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0A192F 0%, #172A45 100%)',
          borderRadius: '14px',
          padding: '20px',
          marginBottom: '24px',
          color: '#FFFFFF',
          border: '1.5px solid #D4AF37',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ maxWidth: '780px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(212, 175, 55, 0.2)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.78rem', color: '#F3E5AB', fontWeight: 700, marginBottom: '8px' }}>
            <ShieldCheck size={14} color="#D4AF37" /> CONSTITUTIONAL MANDATE • ARTICLE 39A
          </div>
          <h3 style={{ margin: '0 0 6px 0', fontSize: '1.1rem', color: '#FFFFFF' }}>
            State Appointed Legal Counsel Panel: {advocateName}
          </h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: '#CBD5E1', lineHeight: '1.4' }}>
            As an empanelled advocate with the District Legal Services Authority (DLSA), your pro bono counsel ensures equal justice for underprivileged litigants. Case status updates made here directly reflect on the citizen's tracking dashboard and the DLSA portal.
          </p>
        </div>
        <div style={{ background: 'rgba(255, 255, 255, 0.08)', borderRadius: '10px', padding: '12px 18px', textAlign: 'center', flex: '0 1 auto', minWidth: '140px' }}>
          <div style={{ fontSize: '1.7rem', fontWeight: 800, color: '#D4AF37' }}>{assignments.length}</div>
          <div style={{ fontSize: '0.78rem', color: '#CBD5E1', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Assigned Matters</div>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>Active Pro Bono Matters</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0284C7', marginTop: '4px' }}>{activeCount}</div>
        </div>
        <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>Completed Representations</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#16A34A', marginTop: '4px' }}>{completedCount}</div>
        </div>
        <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>Empanelled Jurisdiction</div>
          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0A192F', marginTop: '6px' }}>DLSA Mumbai & Pune</div>
        </div>
        <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600 }}>NALSA Helpline Support</div>
          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#B45309', marginTop: '6px' }}>15100 (National Free Legal Aid)</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ background: '#FFFFFF', padding: '16px 20px', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['All', 'Active', 'Completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              style={{
                padding: '7px 16px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                border: filter === tab ? '1.5px solid #0A192F' : '1px solid #E2E8F0',
                background: filter === tab ? '#0A192F' : '#FFFFFF',
                color: filter === tab ? '#FFFFFF' : '#64748B',
              }}
            >
              {tab === 'All' ? 'All Matters' : tab}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '6px 12px', flex: '1 1 220px', minWidth: 0, maxWidth: '340px' }}>
          <Search size={16} color="#64748B" style={{ marginRight: '8px' }} />
          <input
            type="text"
            placeholder="Search by ID, applicant, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.86rem', color: '#0A192F' }}
          />
        </div>
      </div>

      {/* Assignments List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredList.length === 0 ? (
          <div style={{ background: '#FFFFFF', padding: '40px', textAlign: 'center', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <Scale size={48} color="#CBD5E1" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px 0', color: '#0A192F' }}>No Legal Aid Assignments Found</h3>
            <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
              No pro bono matters match the current filter criteria.
            </p>
          </div>
        ) : (
          filteredList.map((item) => (
            <div
              key={item.id}
              style={{
                background: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                padding: '20px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ background: '#FEF3C7', color: '#92400E', padding: '3px 8px', borderRadius: '5px', fontSize: '0.8rem', fontWeight: 800, border: '1px solid #FDE68A' }}>
                      {item.applicationId || item.id}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
                      Submitted: {item.submittedDate || 'Recent'} • {item.dlsaOffice || 'DLSA Maharashtra'}
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#0A192F', fontWeight: 700 }}>
                    {item.applicantName} <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#64748B' }}>({item.category})</span>
                  </h3>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      background:
                        item.status === 'Completed'
                          ? '#DCFCE7'
                          : item.status === 'In Progress'
                          ? '#E0F2FE'
                          : item.status === 'Advocate Assigned'
                          ? '#FEF3C7'
                          : '#F1F5F9',
                      color:
                        item.status === 'Completed'
                          ? '#15803D'
                          : item.status === 'In Progress'
                          ? '#0369A1'
                          : item.status === 'Advocate Assigned'
                          ? '#B45309'
                          : '#475569',
                      border: '1px solid currentColor',
                    }}
                  >
                    ● {item.status}
                  </span>
                </div>
              </div>

              {/* Case Summary */}
              <div style={{ background: '#F8FAFC', padding: '12px 16px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.88rem', color: '#334155', lineHeight: '1.45' }}>
                <strong>Matter Summary:</strong> {item.caseSummary || item.description || 'Pro bono representation requested under NALSA scheme for marginalized citizen.'}
              </div>

              {/* Details & Contacts Row */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', fontSize: '0.82rem', color: '#64748B' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Phone size={14} color="#0A192F" /> {item.applicantMobile || '+91 98207 89012'}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Mail size={14} color="#0A192F" /> {item.applicantEmail || 'citizen@nyaysetu.in'}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Building size={14} color="#0A192F" /> {item.district || 'Pune District & Sessions Court'}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Briefcase size={14} color="#0A192F" /> Annual Income: {item.annualIncome || 'Below ₹1,50,000'}
                </span>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #E2E8F0', paddingTop: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedCase(item)}
                    style={{
                      background: '#FFFFFF',
                      border: '1.5px solid #CBD5E1',
                      borderRadius: '6px',
                      padding: '7px 14px',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: '#0A192F',
                    }}
                  >
                    <Eye size={14} /> View Full Application Brief
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast(`📜 DLSA Statutory Assignment Order for ${item.applicationId || item.id} downloaded.`)}
                    style={{
                      background: '#FFFFFF',
                      border: '1.5px solid #CBD5E1',
                      borderRadius: '6px',
                      padding: '7px 14px',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: '#0A192F',
                    }}
                  >
                    <Download size={14} /> Download Order (PDF)
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {item.status !== 'In Progress' && item.status !== 'Completed' && (
                    <button
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() => handleUpdateStatus(item.id, 'In Progress', 'Advocate initiated case assessment and filing preparation')}
                      style={{
                        background: '#0284C7',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '7px 14px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <Clock size={14} /> Mark Representation In Progress
                    </button>
                  )}

                  {item.status !== 'Completed' && (
                    <button
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() => handleUpdateStatus(item.id, 'Completed', 'Counsel provided and final disposal memo submitted to DLSA')}
                      style={{
                        background: '#16A34A',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '7px 14px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <CheckCircle2 size={14} /> Mark Case Completed
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Case Brief Modal */}
      {selectedCase && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(10, 25, 47, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              maxWidth: '650px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E2E8F0', paddingBottom: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scale size={20} color="#D4AF37" />
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#0A192F' }}>
                  Legal Aid Application Brief ({selectedCase.applicationId || selectedCase.id})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#64748B' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: '#64748B', fontSize: '0.8rem', display: 'block' }}>Applicant Name</span>
                <strong>{selectedCase.applicantName}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: '0.8rem', display: 'block' }}>Category & Income</span>
                <strong>{selectedCase.category}</strong> (Annual: {selectedCase.annualIncome || 'Under ₹1.5L'})
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: '0.8rem', display: 'block' }}>Assigned Advocate</span>
                <strong style={{ color: '#B45309' }}>{selectedCase.assignedAdvocate || advocateName}</strong>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: '0.8rem', display: 'block' }}>Matter Description</span>
                <p style={{ margin: '4px 0', background: '#F8FAFC', padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  {selectedCase.caseSummary || selectedCase.description}
                </p>
              </div>

              {selectedCase.trackingTimeline && (
                <div>
                  <span style={{ color: '#64748B', fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>
                    Statutory Progress Timeline
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {selectedCase.trackingTimeline.map((step, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem' }}>
                        <span style={{ color: step.done ? '#16A34A' : '#94A3B8' }}>{step.done ? '✓' : '○'}</span>
                        <strong style={{ color: step.done ? '#0A192F' : '#64748B' }}>{step.stage}</strong>
                        <span style={{ color: '#94A3B8' }}>({step.date})</span>
                        {step.note && <span style={{ color: '#64748B' }}>- {step.note}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #E2E8F0', paddingTop: '16px', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                style={{
                  background: '#0A192F',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 18px',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Close Brief
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
