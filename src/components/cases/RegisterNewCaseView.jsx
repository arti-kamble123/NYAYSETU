import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronDown,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  FileText,
  AlertCircle,
  AlertTriangle,
  UserCheck,
  Loader2,
  FolderOpen,
  LayoutDashboard,
  X,
} from 'lucide-react';
import {
  sanitizeMobileInput,
  isValidMobileNumber,
  blockNonNumericKeys,
} from '../../utils/validation';
import { nyaySetuDataService } from '../../services/nyaySetuDataService';

export default function RegisterNewCaseView({
  onBack,
  onSaveCase,
  onViewMyCases,
  onBackToDashboard,
  showToast,
  existingCase = null,
  currentUser = null,
  initialConsultation = null,
}) {
  const [defaultInternalId] = useState(() => existingCase?.internalCaseId || `NS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`);
  const [advocateConsultations, setAdvocateConsultations] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [savedCaseResult, setSavedCaseResult] = useState(null);

  const [formData, setFormData] = useState(() => {
    const cMobile = initialConsultation?.clientMobile || initialConsultation?.contact || initialConsultation?.clientContact || '';
    const cleanMobile = cMobile ? sanitizeMobileInput(cMobile.replace('+91', '').trim()) : '';
    const cUid = existingCase?.clientId || existingCase?.clientUid || initialConsultation?.citizenUid || initialConsultation?.clientId || initialConsultation?.clientUid || '';
    const cName = existingCase?.clientName || existingCase?.client || initialConsultation?.clientName || initialConsultation?.client || '';
    const cEmail = existingCase?.clientEmail || initialConsultation?.clientEmail || '';
    const cBrief = existingCase?.description || (initialConsultation?.purpose ? `Consultation Brief: ${initialConsultation.purpose}` : (initialConsultation?.matterBrief || initialConsultation?.details || initialConsultation?.subject || ''));

    return {
      internalCaseId: existingCase?.internalCaseId || defaultInternalId,
      caseNumber: existingCase?.caseNumber || '',
      cnrNumber: existingCase?.cnrNumber || '',
      caseType: existingCase?.caseType || existingCase?.matterType || 'Civil Suit',
      designatedCourt: existingCase?.court || 'City Civil Court, Mumbai',
      state: existingCase?.state || initialConsultation?.state || 'Maharashtra',
      district: existingCase?.district || initialConsultation?.district || 'Mumbai',
      clientName: cName,
      clientEmail: cEmail,
      clientContact: existingCase?.clientContact || existingCase?.clientMobile || cleanMobile,
      consultationId: existingCase?.consultationId || initialConsultation?.id || '',
      citizenId: cUid,
      citizenConfirmed: true,
      opponentName: existingCase?.opponentName || '',
      opponentAdvocate: existingCase?.opponentAdvocate || '',
      actsAndSections:
        existingCase?.actsAndSections?.join?.(', ') ||
        existingCase?.acts ||
        'BNS 2023, BNSS 2023',
      caseStatus: existingCase?.status || 'Draft / Preparation',
      filingDate: existingCase?.filingDate || '',
      nextHearingDate: existingCase?.nextHearingDate && existingCase?.nextHearingDate !== 'TBD' ? existingCase.nextHearingDate : '',
      matterBrief: cBrief,
      confidentialNotes: existingCase?.notes || '',
    };
  });

  // Reactive listener: When initialConsultation prop changes, auto-populate all Litigant details
  useEffect(() => {
    if (initialConsultation) {
      const cMobile = initialConsultation.clientMobile || initialConsultation.contact || initialConsultation.clientContact || '';
      const cleanMobile = cMobile ? sanitizeMobileInput(cMobile.replace('+91', '').trim()) : '';
      const cUid = initialConsultation.citizenUid || initialConsultation.clientId || initialConsultation.clientUid || initialConsultation.citizenId || '';
      const cName = initialConsultation.clientName || initialConsultation.client || '';
      const cEmail = initialConsultation.clientEmail || '';
      const cBrief = initialConsultation.purpose
        ? `Consultation Brief: ${initialConsultation.purpose}`
        : (initialConsultation.matterBrief || initialConsultation.details || initialConsultation.subject || '');

      setFormData((prev) => ({
        ...prev,
        consultationId: initialConsultation.id || prev.consultationId,
        citizenId: cUid || prev.citizenId,
        clientName: cName || prev.clientName,
        clientEmail: cEmail || prev.clientEmail,
        clientContact: cleanMobile || prev.clientContact,
        district: initialConsultation.district || prev.district || 'Mumbai',
        state: initialConsultation.state || prev.state || 'Maharashtra',
        matterBrief: cBrief || prev.matterBrief,
        citizenConfirmed: true,
      }));
    }
  }, [initialConsultation]);

  useEffect(() => {
    if (currentUser?.email || currentUser?.name || currentUser?.uid) {
      const advocateEmail = currentUser?.email || '';
      const advocateId = currentUser?.id || currentUser?.uid || '';
      const advocateName = currentUser?.name || '';
      const advocateUid = currentUser?.uid || currentUser?.id || '';
      const list = nyaySetuDataService.getConsultations('advocate', advocateEmail, advocateId, advocateName, advocateUid);
      setAdvocateConsultations(list.filter((c) => c.status !== 'Rejected' && c.status !== 'Cancelled'));
    } else {
      const list = nyaySetuDataService.getConsultations('all');
      setAdvocateConsultations(list.filter((c) => c.status !== 'Rejected' && c.status !== 'Cancelled'));
    }
  }, [currentUser]);

  const handleSelectConsultation = (consId) => {
    const selected = advocateConsultations.find((c) => c.id === consId);
    if (!selected) return;

    const cMobile = selected.clientMobile || selected.contact || selected.clientContact || '';
    const cleanMobile = cMobile ? sanitizeMobileInput(cMobile.replace('+91', '').trim()) : '';
    const cUid = selected.citizenUid || selected.clientId || selected.citizenId || selected.clientUid || '';

    setFormData((prev) => ({
      ...prev,
      consultationId: selected.id,
      citizenId: cUid || prev.citizenId,
      clientName: selected.clientName || selected.client || prev.clientName,
      clientEmail: selected.clientEmail || prev.clientEmail,
      clientContact: cleanMobile || prev.clientContact,
      district: selected.district || prev.district || 'Mumbai',
      state: selected.state || prev.state || 'Maharashtra',
      matterBrief: selected.purpose ? `Consultation Brief: ${selected.purpose}` : prev.matterBrief,
      caseStatus: prev.caseStatus === 'Filed' ? 'Draft / Preparation' : (prev.caseStatus || 'Draft / Preparation'),
      citizenConfirmed: true,
    }));

    if (showToast) {
      showToast(`✓ Fetched details for ${selected.clientName} (${selected.clientEmail})`);
    }
  };

  const [activeDropdown, setActiveDropdown] = useState(null); // 'caseType' | 'caseStatus' | null
  const [focusedField, setFocusedField] = useState(null);
  const [showFilingDatePicker, setShowFilingDatePicker] = useState(false);
  const [showHearingDatePicker, setShowHearingDatePicker] = useState(false);

  const caseTypesList = [
    'Civil Suit',
    'Commercial Summary Suit',
    'Criminal Revision Application',
    'Bail Application',
    'Writ Petition (Civil)',
    'Writ Petition (Criminal)',
    'Negotiable Instruments (Sec 138)',
    'Consumer Protection Dispute',
    'Motor Accident Claim Petition (MACP)',
    'Matrimonial & Divorce Petition',
    'RERA Complaint',
    'Arbitration Petition',
  ];

  const caseStatusesList = [
    'Draft / Preparation',
    'Filed',
    'Pending Scrutiny',
    'Hearing Scheduled',
    'Judgment',
    'Disposed',
    'Closed',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!formData.clientName?.trim()) {
      if (showToast) showToast('⚠️ Please enter the Client Name');
      return;
    }
    if (!formData.clientEmail || !formData.clientEmail.trim() || !formData.clientEmail.includes('@')) {
      if (showToast) showToast('⚠️ Please enter a valid Client Email (required for Client Portal access)');
      return;
    }
    if (!formData.opponentName?.trim()) {
      if (showToast) showToast('⚠️ Please enter the Opponent Party Name');
      return;
    }
    if (formData.clientContact && formData.clientContact.trim()) {
      if (!isValidMobileNumber(formData.clientContact)) {
        if (showToast) {
          showToast('⚠️ Please enter a valid 10-digit mobile number (e.g. 9820012345)');
        }
        return;
      }
    }

    const cleanCnr = (formData.cnrNumber || '').trim().toUpperCase();
    if (cleanCnr && cleanCnr !== 'PENDING-FILING' && cleanCnr.length > 0 && cleanCnr.length < 16) {
      if (showToast) showToast('⚠️ If entering a CNR number, it must be 16 characters (or leave blank if pending court filing)');
      return;
    }

    // Generate a unique Case Number for every new matter if empty or pending
    const year = new Date().getFullYear();
    const uniqueRand = Math.floor(10000 + Math.random() * 90000);
    const internalId = formData.internalCaseId || `NS-${year}-${uniqueRand}`;
    const generatedCaseNum = formData.caseNumber?.trim() || internalId;
    const finalClientUid = formData.citizenId || null;

    const finalCaseData = {
      ...formData,
      internalCaseId: internalId,
      caseNumber: generatedCaseNum,
      cnrNumber: cleanCnr || 'PENDING-FILING',
      caseStatus: formData.caseStatus || 'Draft / Preparation',
      filingDate: formData.filingDate?.trim() || 'Pending Court Filing',
      nextHearingDate: formData.nextHearingDate?.trim() || 'Pending / TBD',
      isDraft: (formData.caseStatus || '').toLowerCase().includes('draft') || (formData.caseStatus || '').toLowerCase().includes('prep'),
      citizenConfirmed: true,
      clientUid: finalClientUid,
      clientId: finalClientUid,
      citizenId: finalClientUid,
      citizenUid: finalClientUid,
    };

    setIsSubmitting(true);
    try {
      if (onSaveCase) {
        const saved = await onSaveCase(finalCaseData);
        setSavedCaseResult(saved || finalCaseData);
        setShowSuccessPopup(true);
      } else {
        await nyaySetuDataService.saveCase(finalCaseData);
        setSavedCaseResult(finalCaseData);
        setShowSuccessPopup(true);
      }
    } catch (err) {
      console.error('Failed to register court matter:', err);
      setErrorMessage(err?.message || 'Failed to save matter to Firebase. Please check connection and try again.');
      setShowErrorPopup(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewMyCases = () => {
    setShowSuccessPopup(false);
    if (onViewMyCases) {
      onViewMyCases(savedCaseResult);
    } else if (onBack) {
      onBack();
    }
  };

  const handleBackToDashboard = () => {
    setShowSuccessPopup(false);
    if (onBackToDashboard) {
      onBackToDashboard();
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div
      className="register-new-case-page"
      style={{
        backgroundColor: '#FAF9F6',
        minHeight: '100vh',
        width: '100%',
        boxSizing: 'border-box',
        paddingBottom: '80px',
      }}
    >
      {/* 1. Header Bar (Dark Navy with Gold Bottom Border) */}
      <div
        className="register-new-case-header"
        style={{
          backgroundColor: '#061325',
          color: '#FFFFFF',
          padding: '16px 24px',
          borderBottom: '1.5px solid rgba(212, 175, 55, 0.35)',
          boxShadow: '0 2px 10px rgba(6, 19, 37, 0.22)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            maxWidth: '100%',
            margin: 0,
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                borderRadius: '10px',
                color: '#FFFFFF',
                cursor: 'pointer',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
              title="Back"
              aria-label="Back"
            >
              <ChevronLeft size={20} strokeWidth={2.4} color="#D4AF37" />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: '18px',
                  fontWeight: 700,
                  color: '#F3E5AB',
                  letterSpacing: '-0.2px',
                }}
              >
                {existingCase ? 'Edit Case Matter' : 'Register New Case'}
              </h1>
            </div>
          </div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#F3E5AB',
              background: 'rgba(212, 175, 55, 0.14)',
              border: '1px solid rgba(212, 175, 55, 0.35)',
              padding: '4px 10px',
              borderRadius: '999px',
              whiteSpace: 'nowrap',
            }}
          >
            {formData.internalCaseId || defaultInternalId}
          </span>
        </div>
      </div>

      {/* 2. Main Form Container (Responsive: Centered card on web, clean padding on mobile) */}
      <div className="register-case-body-container">
        <div className="register-case-inner-card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          {/* ========================================================= */}
          {/* QUICK LINK FROM CITIZEN CONSULTATION BANNER              */}
          {/* ========================================================= */}
          {advocateConsultations && advocateConsultations.length > 0 && (
            <div
              style={{
                background: '#F0FDF4',
                border: '1.5px solid #86EFAC',
                borderRadius: '14px',
                padding: '16px 20px',
                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.08)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '10px',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <UserCheck size={18} color="#059669" />
                  <strong style={{ fontSize: '14px', color: '#065F46' }}>
                    Auto-Fill Litigant from Citizen Consultation
                  </strong>
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    background: '#DCFCE7',
                    color: '#166534',
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontWeight: 700,
                  }}
                >
                  {advocateConsultations.length} Consultations Available
                </span>
              </div>

              <select
                value={formData.consultationId}
                onChange={(e) => handleSelectConsultation(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #A7F3D0',
                  background: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#0A192F',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                <option value="">-- Select Completed / Accepted Citizen Consultation --</option>
                {advocateConsultations.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.clientName} ({c.clientEmail || 'No Email'}) • {c.dateTime} • {c.mode} • Status: {c.status === 'Scheduled' || c.status === 'Completed' ? '✓ Accepted / Confirmed' : c.status}
                  </option>
                ))}
              </select>

              {formData.consultationId && (
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div
                    style={{
                      fontSize: '12px',
                      color: '#047857',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 600,
                    }}
                  >
                    <CheckCircle2 size={15} color="#059669" />
                    <span>
                      Linked to <strong>{formData.clientName}</strong> ({formData.clientEmail})! Submitting will create case as Draft / Preparation and enable Client Portal access.
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: '11.5px',
                      color: '#065F46',
                      background: '#DCFCE7',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 600,
                    }}
                  >
                    <span>✓</span>
                    <span>Citizen Confirmation Received: Citizen agreed for legal representation after consultation.</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* SECTION 1: Court & Identification Details                 */}
          {/* ========================================================= */}
          <div>
            <div style={{ marginBottom: '14px' }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#0A192F',
                  letterSpacing: '-0.2px',
                }}
              >
                Court &amp; Identification Details
              </h2>
              <div
                style={{
                  width: '42px',
                  height: '2.5px',
                  backgroundColor: '#D4AF37',
                  marginTop: '5px',
                  borderRadius: '2px',
                }}
              />
            </div>

            <div className="register-case-form-grid">
              {/* Case Number */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'caseNumber' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                    Court Case Number (Optional)
                  </span>
                  <span style={{ fontSize: '10.5px', color: '#92400E', fontWeight: 700, background: '#FEF3C7', padding: '1px 6px', borderRadius: '4px' }}>
                    ID: {formData.internalCaseId || defaultInternalId}
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. CS/1402/2026"
                  value={formData.caseNumber}
                  onFocus={() => setFocusedField('caseNumber')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, caseNumber: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* CNR Number */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'cnrNumber' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                    CNR Number (Optional)
                  </span>
                  <span style={{ fontSize: '10.5px', color: '#64748B' }}>
                    Pending Filing
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="e.g. MHCC010048292026"
                  value={formData.cnrNumber}
                  onFocus={() => setFocusedField('cnrNumber')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, cnrNumber: e.target.value.toUpperCase() })}
                  maxLength={16}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                    textTransform: 'uppercase',
                  }}
                />
              </div>

              {/* Case Type Dropdown */}
              <div style={{ position: 'relative' }}>
                <div
                  onClick={() => setActiveDropdown(activeDropdown === 'caseType' ? null : 'caseType')}
                  style={{
                    background: '#FFFFFF',
                    border: activeDropdown === 'caseType' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                    borderRadius: '12px',
                    padding: '8px 16px 10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                      Case Type *
                    </span>
                    <span style={{ fontSize: '14.5px', fontWeight: 600, color: '#0A192F' }}>
                      {formData.caseType}
                    </span>
                  </div>
                  <ChevronDown size={18} color="#64748B" />
                </div>

                {activeDropdown === 'caseType' && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      marginTop: '6px',
                      background: '#FFFFFF',
                      border: '1.5px solid #CBD5E1',
                      borderRadius: '12px',
                      boxShadow: '0 8px 24px rgba(10, 25, 47, 0.12)',
                      zIndex: 50,
                      maxHeight: '240px',
                      overflowY: 'auto',
                    }}
                  >
                    {caseTypesList.map((type) => (
                      <div
                        key={type}
                        onClick={() => {
                          setFormData({ ...formData, caseType: type });
                          setActiveDropdown(null);
                        }}
                        style={{
                          padding: '12px 16px',
                          fontSize: '14px',
                          fontWeight: formData.caseType === type ? 700 : 500,
                          color: formData.caseType === type ? '#1D4ED8' : '#0A192F',
                          background: formData.caseType === type ? '#EFF6FF' : '#FFFFFF',
                          cursor: 'pointer',
                          borderBottom: '1px solid #F1F5F9',
                        }}
                      >
                        {type}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Designated Court */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'designatedCourt' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  Designated Court *
                </div>
                <input
                  type="text"
                  required
                  value={formData.designatedCourt}
                  onFocus={() => setFocusedField('designatedCourt')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, designatedCourt: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* State */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'state' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  State
                </div>
                <input
                  type="text"
                  value={formData.state}
                  onFocus={() => setFocusedField('state')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* District */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'district' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  District
                </div>
                <input
                  type="text"
                  value={formData.district}
                  onFocus={() => setFocusedField('district')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* SECTION 2: Parties & Representation                       */}
          {/* ========================================================= */}
          <div>
            <div style={{ marginBottom: '14px' }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#0A192F',
                  letterSpacing: '-0.2px',
                }}
              >
                Parties &amp; Representation
              </h2>
              <div
                style={{
                  width: '42px',
                  height: '2.5px',
                  backgroundColor: '#D4AF37',
                  marginTop: '5px',
                  borderRadius: '2px',
                }}
              />
            </div>

            <div className="register-case-form-grid">
              {/* Client Name */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'clientName' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  Client Name *
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aarav Deshmukh"
                  value={formData.clientName}
                  onFocus={() => setFocusedField('clientName')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Client Mobile / Contact */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'clientContact' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                    Client Mobile
                  </span>
                  {formData.clientContact && (
                    <span style={{ fontSize: '11px', fontWeight: 700, color: formData.clientContact.length === 10 ? '#059669' : '#D97706' }}>
                      {formData.clientContact.length}/10
                    </span>
                  )}
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={10}
                  onKeyDown={blockNonNumericKeys}
                  placeholder="e.g. 9820012345"
                  value={formData.clientContact}
                  onFocus={() => setFocusedField('clientContact')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, clientContact: sanitizeMobileInput(e.target.value) })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Client Email (Mandatory for Client Portal Access) */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'clientEmail' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                    Client Email *
                  </span>
                  {formData.clientEmail && formData.clientEmail.includes('@') && (
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#059669' }}>
                      ✓ Valid Email
                    </span>
                  )}
                </div>
                <input
                  type="email"
                  required
                  placeholder="e.g. aarav.deshmukh@gmail.com"
                  value={formData.clientEmail}
                  onFocus={() => setFocusedField('clientEmail')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Client User ID (Auto-fetched from Consultation UID) */}
              <div
                style={{
                  background: '#F8FAFC',
                  border: focusedField === 'citizenId' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                    Client User ID / UID
                  </span>
                  {formData.citizenId && (
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#047857', background: '#DCFCE7', padding: '1px 8px', borderRadius: '4px' }}>
                      ✓ Auto-Fetched from Consultation
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  readOnly
                  placeholder="Auto-linked from Citizen Consultation"
                  value={formData.citizenId || ''}
                  onFocus={() => setFocusedField('citizenId')}
                  onBlur={() => setFocusedField(null)}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: formData.citizenId ? '#0A192F' : '#94A3B8',
                    fontFamily: 'monospace',
                  }}
                />
              </div>

              {/* Opponent Party */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'opponentName' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  Opponent Party *
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Respondent / Opposite Party Name"
                  value={formData.opponentName}
                  onFocus={() => setFocusedField('opponentName')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, opponentName: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Opponent Advocate / Counsel */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'opponentAdvocate' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  Opponent Advocate / Counsel (Optional)
                </div>
                <input
                  type="text"
                  placeholder="e.g. Adv. Opposite Counsel"
                  value={formData.opponentAdvocate}
                  onFocus={() => setFocusedField('opponentAdvocate')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, opponentAdvocate: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* SECTION 3: Statutory Acts & Matter Details                */}
          {/* ========================================================= */}
          <div>
            <div style={{ marginBottom: '14px' }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#0A192F',
                  letterSpacing: '-0.2px',
                }}
              >
                Statutory Acts &amp; Matter Details
              </h2>
              <div
                style={{
                  width: '42px',
                  height: '2.5px',
                  backgroundColor: '#D4AF37',
                  marginTop: '5px',
                  borderRadius: '2px',
                }}
              />
            </div>

            <div className="register-case-form-grid">
              {/* Acts & Sections */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'actsAndSections' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  Acts &amp; Sections
                </div>
                <input
                  type="text"
                  value={formData.actsAndSections}
                  onFocus={() => setFocusedField('actsAndSections')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, actsAndSections: e.target.value })}
                  placeholder="e.g. BNS 2023, BNSS 2023"
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Current Case Status Dropdown */}
              <div style={{ position: 'relative' }}>
                <div
                  onClick={() => setActiveDropdown(activeDropdown === 'caseStatus' ? null : 'caseStatus')}
                  style={{
                    background: '#FFFFFF',
                    border: activeDropdown === 'caseStatus' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                    borderRadius: '12px',
                    padding: '8px 16px 10px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                    transition: 'border-color 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: activeDropdown === 'caseStatus' ? '#061325' : '#64748B', marginBottom: '2px' }}>
                      Current Case Status
                    </span>
                    <span style={{ fontSize: '14.5px', fontWeight: 600, color: '#0A192F' }}>
                      {formData.caseStatus}
                    </span>
                  </div>
                  <ChevronDown size={18} color={activeDropdown === 'caseStatus' ? '#061325' : '#64748B'} />
                </div>

                {activeDropdown === 'caseStatus' && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      marginTop: '6px',
                      background: '#FFFFFF',
                      border: '1.5px solid #CBD5E1',
                      borderRadius: '12px',
                      boxShadow: '0 8px 24px rgba(10, 25, 47, 0.12)',
                      zIndex: 50,
                      maxHeight: '220px',
                      overflowY: 'auto',
                    }}
                  >
                    {caseStatusesList.map((status) => (
                      <div
                        key={status}
                        onClick={() => {
                          setFormData({ ...formData, caseStatus: status });
                          setActiveDropdown(null);
                        }}
                        style={{
                          padding: '12px 16px',
                          fontSize: '14px',
                          fontWeight: formData.caseStatus === status ? 700 : 500,
                          color: formData.caseStatus === status ? '#1D4ED8' : '#0A192F',
                          background: formData.caseStatus === status ? '#EFF6FF' : '#FFFFFF',
                          cursor: 'pointer',
                          borderBottom: '1px solid #F1F5F9',
                        }}
                      >
                        {status}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Filing Date */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'filingDate' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  Filing Date (Optional)
                </div>
                <input
                  type="text"
                  placeholder="e.g. 25 Nov 2026"
                  value={formData.filingDate}
                  onFocus={() => setFocusedField('filingDate')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, filingDate: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Next Hearing Date */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'nextHearingDate' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '8px 16px 10px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '2px' }}>
                  Next Hearing Date (Optional)
                </div>
                <input
                  type="text"
                  placeholder="e.g. 10 Dec 2026"
                  value={formData.nextHearingDate}
                  onFocus={() => setFocusedField('nextHearingDate')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, nextHearingDate: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14.5px',
                    fontWeight: 600,
                    color: formData.nextHearingDate ? '#0A192F' : '#94A3B8',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Matter Brief & Prayer */}
              <div
                className="register-case-col-full"
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'matterBrief' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '10px 16px 12px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
                  Matter Brief &amp; Prayer
                </div>
                <textarea
                  rows={3}
                  placeholder="Enter key facts, cause of action, and legal relief sought..."
                  value={formData.matterBrief}
                  onFocus={() => setFocusedField('matterBrief')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, matterBrief: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14px',
                    lineHeight: '1.55',
                    fontWeight: 500,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                  }}
                />
              </div>

              {/* Confidential Advocate Notes */}
              <div
                className="register-case-col-full"
                style={{
                  background: '#FFFFFF',
                  border: focusedField === 'confidentialNotes' ? '1.5px solid #061325' : '1.5px solid #CBD5E1',
                  borderRadius: '12px',
                  padding: '10px 16px 12px',
                  boxShadow: '0 1px 3px rgba(10, 25, 47, 0.03)',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748B', marginBottom: '4px' }}>
                  Confidential Advocate Notes (Private)
                </div>
                <textarea
                  rows={2}
                  placeholder="Internal strategy notes, witness reminders, or chamber remarks (visible only to Advocate)..."
                  value={formData.confidentialNotes}
                  onFocus={() => setFocusedField('confidentialNotes')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setFormData({ ...formData, confidentialNotes: e.target.value })}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '14px',
                    lineHeight: '1.55',
                    fontWeight: 500,
                    color: '#0A192F',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* BOTTOM BUTTON: Register & Save Matter (Dark Navy)         */}
          {/* ========================================================= */}
          <div style={{ marginTop: '10px' }}>
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                height: '52px',
                backgroundColor: isSubmitting ? '#1E293B' : '#061325',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: 700,
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow: isSubmitting ? 'none' : '0 4px 14px rgba(6, 19, 37, 0.3)',
                transition: 'background-color 0.15s ease, transform 0.15s ease',
                opacity: isSubmitting ? 0.85 : 1,
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={20} className="animate-spin" color="#D4AF37" />
                  <span>Saving to Firebase Database...</span>
                </>
              ) : existingCase ? (
                'Update Case Record'
              ) : (
                'Register & Save Matter'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>

    {/* ========================================================= */}
    {/* SUCCESS CONFIRMATION POPUP                                */}
    {/* ========================================================= */}
    {showSuccessPopup && (
      <div
        className="modal-overlay"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          backgroundColor: 'rgba(6, 19, 37, 0.72)',
          backdropFilter: 'blur(5px)',
          WebkitBackdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            maxWidth: '500px',
            width: '100%',
            padding: '34px 28px 30px',
            boxShadow: '0 24px 50px rgba(6, 19, 37, 0.32)',
            border: '1.5px solid #F1E9DB',
            textAlign: 'center',
            position: 'relative',
            boxSizing: 'border-box',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          {/* Green Success Checkmark Icon */}
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: '#ECFDF5',
              border: '2.5px solid #A7F3D0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px auto',
              boxShadow: '0 6px 18px rgba(16, 185, 129, 0.2)',
            }}
          >
            <CheckCircle2 size={42} color="#059669" strokeWidth={2.4} />
          </div>

          {/* Heading */}
          <h3
            style={{
              margin: '0 0 8px 0',
              fontSize: '21px',
              fontWeight: 800,
              color: '#0A192F',
              letterSpacing: '-0.3px',
            }}
          >
            {existingCase ? 'Matter Updated Successfully!' : 'Matter Registered Successfully!'}
          </h3>

          {/* Message */}
          <p
            style={{
              margin: '0 0 20px 0',
              fontSize: '14px',
              color: '#475569',
              lineHeight: '1.5',
            }}
          >
            Your new court matter has been successfully registered and saved.
          </p>

          {/* Case & Client Details Display */}
          <div
            style={{
              backgroundColor: '#F8FAFC',
              border: '1.5px solid #E2E8F0',
              borderRadius: '14px',
              padding: '16px 18px',
              marginBottom: '16px',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Case Number:</span>
              <span
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  fontFamily: 'monospace',
                  backgroundColor: '#FEF3C7',
                  color: '#92400E',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  border: '1px solid #FDE68A',
                }}
              >
                {savedCaseResult?.caseNumber || formData.caseNumber || formData.internalCaseId}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Client Name:</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#0A192F' }}>
                {savedCaseResult?.clientName || formData.clientName}
              </span>
            </div>

            {formData.designatedCourt && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 600 }}>Designated Court:</span>
                <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155', maxWidth: '65%', textAlign: 'right' }}>
                  {formData.designatedCourt}
                </span>
              </div>
            )}
          </div>

          {/* Confirmation Message */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '12.5px',
              color: '#065F46',
              backgroundColor: '#DCFCE7',
              padding: '9px 14px',
              borderRadius: '8px',
              fontWeight: 600,
              marginBottom: '24px',
              border: '1px solid #BBF7D0',
            }}
          >
            <CheckCircle2 size={16} color="#059669" />
            <span>The matter is now available in your My Cases section.</span>
          </div>

          {/* Popup Buttons */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={handleViewMyCases}
              style={{
                flex: '1 1 140px',
                minWidth: 0,
                height: '48px',
                backgroundColor: '#061325',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '11px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(6, 19, 37, 0.25)',
                transition: 'background-color 0.15s ease',
              }}
            >
              <FolderOpen size={17} color="#D4AF37" />
              <span>View My Cases</span>
            </button>

            <button
              type="button"
              onClick={handleBackToDashboard}
              style={{
                flex: '1 1 140px',
                minWidth: 0,
                height: '48px',
                backgroundColor: '#FFFFFF',
                color: '#0A192F',
                border: '1.5px solid #CBD5E1',
                borderRadius: '11px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'background-color 0.15s ease',
              }}
            >
              <LayoutDashboard size={17} color="#64748B" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ========================================================= */}
    {/* ERROR CONFIRMATION POPUP (Firebase Save Failure)          */}
    {/* ========================================================= */}
    {showErrorPopup && (
      <div
        className="modal-overlay"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          backgroundColor: 'rgba(6, 19, 37, 0.72)',
          backdropFilter: 'blur(5px)',
          WebkitBackdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '20px',
            maxWidth: '460px',
            width: '100%',
            padding: '30px 26px',
            boxShadow: '0 24px 50px rgba(6, 19, 37, 0.32)',
            border: '1.5px solid #FECACA',
            textAlign: 'center',
            position: 'relative',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#FEF2F2',
              border: '2px solid #FECACA',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
            }}
          >
            <AlertTriangle size={34} color="#DC2626" />
          </div>

          <h3
            style={{
              margin: '0 0 8px 0',
              fontSize: '20px',
              fontWeight: 800,
              color: '#991B1B',
            }}
          >
            Registration Failed
          </h3>

          <p
            style={{
              margin: '0 0 16px 0',
              fontSize: '13.5px',
              color: '#475569',
              lineHeight: '1.5',
            }}
          >
            An error occurred while saving the court matter to the Firebase database. Your form input has been preserved so you can retry.
          </p>

          {errorMessage && (
            <div
              style={{
                backgroundColor: '#FFF1F2',
                border: '1px solid #FFE4E6',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '12px',
                color: '#BE123C',
                marginBottom: '20px',
                textAlign: 'left',
                wordBreak: 'break-word',
                fontFamily: 'monospace',
              }}
            >
              {errorMessage}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowErrorPopup(false)}
            style={{
              width: '100%',
              height: '46px',
              backgroundColor: '#061325',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '11px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <span>Review Form &amp; Try Again</span>
          </button>
        </div>
      </div>
    )}
    </div>
  );
}
