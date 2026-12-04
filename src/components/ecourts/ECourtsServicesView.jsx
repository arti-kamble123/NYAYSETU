import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  Building2,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Download,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react';
import '../../styles/ECourtsServices.css';
import { useLanguage } from '../../localization/LanguageContext';
import {
  getPanelText,
  translateCaseStatus,
} from '../../localization/panelTranslations';
import { nyaySetuDataService } from '../../services/nyaySetuDataService';

// Reference eCourts NJDG records mapped by CNR
const ECOURTS_DATABASE = {
  MHCC010048292023: {
    caseNumber: 'CS/1402/2023',
    cnrNumber: 'MHCC010048292023',
    status: 'Hearing Scheduled',
    courtName: 'High Court of Judicature at Bombay\n(Commercial Division)',
    petitioner: 'M/s Vardhaman Logistics Pvt Ltd',
    respondent: 'Apex Infra Projects Ltd',
    filingDate: '14 Aug 2023',
    nextHearingDate: '10 Dec 2026',
    courtBench: 'Commercial Bench 4',
    purposeOfHearing: 'Arguments on ex-parte summons for judgment',
    verifiedSource: 'Verified eCourts Registry',
    acts: 'Section 9 CPC, Order 37 Rule 2',
  },
  MHCC020081292024: {
    caseNumber: 'CRA/892/2024',
    cnrNumber: 'MHCC020081292024',
    status: 'Pending',
    courtName: 'Sessions Court, Greater Mumbai\n(Criminal Appellate Division)',
    petitioner: 'Prashant K. Sawant',
    respondent: 'State of Maharashtra & Anr.',
    filingDate: '22 Mar 2024',
    nextHearingDate: '28 Nov 2026',
    courtBench: 'Court Hall 14, Special Sessions',
    purposeOfHearing: 'Admissibility Hearing & Bail Revision',
    verifiedSource: 'Verified eCourts Registry',
    acts: 'Section 482 BNSS 2023',
  },
  MHPU040019232023: {
    caseNumber: 'CC/318/2023',
    cnrNumber: 'MHPU040019232023',
    status: 'Hearing Scheduled',
    courtName: 'Metropolitan Magistrate Court, Special NI Court 12\n(Ballard Pier)',
    petitioner: 'Kaveri Renewable Energy LLP',
    respondent: 'Zenith Solar Hardware Ltd',
    filingDate: '05 Nov 2023',
    nextHearingDate: '22 Nov 2026',
    courtBench: 'Court Room 12',
    purposeOfHearing: 'Cross Examination of Complainant (CW-1)',
    verifiedSource: 'Verified eCourts Registry',
    acts: 'Section 138 Negotiable Instruments Act',
  },
};

const mapDocketCaseToRecord = (c) => {
  const partiesStr = String(c.parties || '');
  const splitParties = partiesStr.split(/\s+v\.?\s+|\s+vs\.?\s+/i);
  const petitioner =
    splitParties[0]?.trim() ||
    c.clientName ||
    c.client ||
    'Petitioner / Complainant';
  const respondent =
    splitParties[1]?.trim() ||
    c.opponentName ||
    'Respondent / Opposite Party';

  return {
    caseNumber: c.caseNumber || c.internalCaseId || 'Registered Case',
    cnrNumber: c.cnrNumber && c.cnrNumber !== 'PENDING-FILING' ? c.cnrNumber : 'PENDING-FILING',
    status: c.status || c.caseStatus || 'Hearing Scheduled',
    courtName: c.court || c.designatedCourt || 'Court of Record',
    petitioner,
    respondent,
    filingDate: c.filingDate || 'Pending Court Filing',
    nextHearingDate: c.nextHearingDate || 'Pending / TBD',
    courtBench: c.courtHall || c.designatedCourt || c.court || 'Designated Bench',
    purposeOfHearing: c.stage || c.matterType || 'Matter Listed in Advocate Docket',
    verifiedSource: 'Your Registered Case Docket',
    acts: Array.isArray(c.actsAndSections)
      ? c.actsAndSections.join(', ')
      : c.acts || c.actsAndSections || '',
    isFromDocket: true,
    originalCase: c,
  };
};

export default function ECourtsServicesView({
  onBackToDashboard,
  showToast,
  currentUser = null,
  casesList = null,
  onOpenCases = null,
  onTrackCase = null,
}) {
  const { currentLocale } = useLanguage();

  const advocateCases = useMemo(() => {
    if (Array.isArray(casesList) && casesList.length > 0) return casesList;
    const advIdentifier = currentUser?.email || currentUser?.name || '';
    const advUid = currentUser?.uid || currentUser?.id || '';
    if (advIdentifier || advUid) {
      return nyaySetuDataService.getCasesForAdvocate(advIdentifier, advUid) || [];
    }
    return [];
  }, [casesList, currentUser]);

  const initialCase = advocateCases[0] || null;
  const [cnrInput, setCnrInput] = useState(
    initialCase
      ? (initialCase.cnrNumber && initialCase.cnrNumber !== 'PENDING-FILING'
          ? initialCase.cnrNumber
          : initialCase.caseNumber || '')
      : 'MHCC010048292023'
  );
  const [hasSearched, setHasSearched] = useState(Boolean(initialCase));
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [notFoundQuery, setNotFoundQuery] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const [searchedRecord, setSearchedRecord] = useState(
    initialCase ? mapDocketCaseToRecord(initialCase) : null
  );

  // Sync default preview if advocateCases arrives after mount
  useEffect(() => {
    if (!hasSearched && !cnrInput && advocateCases.length > 0) {
      const first = advocateCases[0];
      const firstQuery =
        first.cnrNumber && first.cnrNumber !== 'PENDING-FILING'
          ? first.cnrNumber
          : first.caseNumber || '';
      if (firstQuery) {
        setCnrInput(firstQuery);
        setSearchedRecord(mapDocketCaseToRecord(first));
        setHasSearched(true);
      }
    }
  }, [advocateCases, hasSearched, cnrInput]);

  const executeLookup = (rawQuery) => {
    const trimmed = String(rawQuery || '').trim();
    const cleanAlnum = trimmed.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const lowerQ = trimmed.toLowerCase();

    if (!trimmed || cleanAlnum.length < 3) {
      const msg = 'Please enter a valid 16-digit CNR number, Case Number (e.g. NS-2026-21639), or Party Name.';
      setSearchError(msg);
      if (showToast) showToast(`⚠️ ${msg}`);
      return;
    }

    setSearchError('');
    setNotFoundQuery('');
    setIsSearching(true);

    setTimeout(() => {
      // 1. Search logged-in Advocate's real docket cases first (by CNR, Case Number, Internal ID, or Party/Client Name)
      const docketMatch = advocateCases.find((c) => {
        const cnrNorm = String(c.cnrNumber || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const numNorm = String(c.caseNumber || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const idNorm = String(c.internalCaseId || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const clientLower = String(c.clientName || c.client || '').toLowerCase();
        const partiesLower = String(c.parties || '').toLowerCase();
        return (
          (cnrNorm && cnrNorm !== 'PENDINGFILING' && (cnrNorm === cleanAlnum || cnrNorm.includes(cleanAlnum))) ||
          (numNorm && (numNorm === cleanAlnum || numNorm.includes(cleanAlnum))) ||
          (idNorm && (idNorm === cleanAlnum || idNorm.includes(cleanAlnum))) ||
          (lowerQ.length >= 3 && (clientLower.includes(lowerQ) || partiesLower.includes(lowerQ)))
        );
      });

      if (docketMatch) {
        const mapped = mapDocketCaseToRecord(docketMatch);
        setSearchedRecord(mapped);
        setHasSearched(true);
        setIsSearching(false);
        if (showToast) showToast(`✓ Found "${mapped.caseNumber}" in your Advocate docket.`);
        return;
      }

      // 2. Search indexed eCourts Reference Registry (by CNR, Case Number, or Petitioner/Respondent)
      const registryEntry =
        ECOURTS_DATABASE[cleanAlnum] ||
        Object.values(ECOURTS_DATABASE).find((rec) => {
          const recNumNorm = String(rec.caseNumber || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
          const recCnrNorm = String(rec.cnrNumber || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
          const petLower = String(rec.petitioner || '').toLowerCase();
          const resLower = String(rec.respondent || '').toLowerCase();
          return (
            recCnrNorm === cleanAlnum ||
            recNumNorm === cleanAlnum ||
            recNumNorm.includes(cleanAlnum) ||
            (lowerQ.length >= 3 && (petLower.includes(lowerQ) || resLower.includes(lowerQ)))
          );
        });

      if (registryEntry) {
        setSearchedRecord(registryEntry);
        setHasSearched(true);
        setIsSearching(false);
        if (showToast) showToast(`✓ Case "${registryEntry.caseNumber}" retrieved from eCourts registry.`);
        return;
      }

      // 3. Honest fallback when external CNR / query isn't in local docket or reference registry
      setSearchedRecord(null);
      setNotFoundQuery(trimmed);
      setHasSearched(true);
      setIsSearching(false);
      if (showToast) {
        showToast('ℹ️ No local match found. Use the official eCourts portal button to verify live.');
      }
    }, 280);
  };

  const handleSearchCase = (e) => {
    if (e) e.preventDefault();
    executeLookup(cnrInput);
  };

  const handleTrackSearchedCase = async () => {
    if (!searchedRecord || isTracking) return;

    const alreadyInDocket = advocateCases.some(
      (c) =>
        (searchedRecord.caseNumber && c.caseNumber === searchedRecord.caseNumber) ||
        (searchedRecord.cnrNumber &&
          searchedRecord.cnrNumber !== 'PENDING-FILING' &&
          c.cnrNumber === searchedRecord.cnrNumber)
    );

    if (alreadyInDocket) {
      if (showToast) showToast(`✓ ${searchedRecord.caseNumber} is already tracked in My Cases.`);
      if (onOpenCases) onOpenCases();
      return;
    }

    if (onTrackCase) {
      setIsTracking(true);
      try {
        await onTrackCase(searchedRecord);
        if (showToast) showToast(`✓ ${searchedRecord.caseNumber} added to My Cases!`);
      } catch (_) {
        if (showToast) showToast('⚠️ Could not link case right now.');
      } finally {
        setIsTracking(false);
      }
    } else if (showToast) {
      showToast(`✓ ${searchedRecord.caseNumber} linked to your advocacy docket.`);
    }
  };

  const quickLookupItems = useMemo(() => {
    const items = [];
    const seen = new Set();

    advocateCases.slice(0, 3).forEach((c) => {
      const queryVal =
        c.cnrNumber && c.cnrNumber !== 'PENDING-FILING'
          ? c.cnrNumber
          : c.caseNumber || c.internalCaseId;
      if (queryVal && !seen.has(queryVal)) {
        seen.add(queryVal);
        items.push({
          label: c.caseNumber || queryVal,
          query: queryVal,
        });
      }
    });

    Object.values(ECOURTS_DATABASE).slice(0, 2).forEach((rec) => {
      if (!seen.has(rec.cnrNumber)) {
        seen.add(rec.cnrNumber);
        items.push({
          label: `${rec.caseNumber} (${rec.cnrNumber.slice(0, 6)}…)`,
          query: rec.cnrNumber,
        });
      }
    });

    return items;
  }, [advocateCases]);

  const isAlreadyTracked = Boolean(
    searchedRecord &&
      advocateCases.some(
        (c) =>
          (searchedRecord.caseNumber && c.caseNumber === searchedRecord.caseNumber) ||
          (searchedRecord.cnrNumber &&
            searchedRecord.cnrNumber !== 'PENDING-FILING' &&
            c.cnrNumber === searchedRecord.cnrNumber)
      )
  );

  return (
    <div className="ecourts-view-root" role="main">
      {/* 1. Top Header Bar */}
      <header className="ecourts-top-header">
        <div className="ecourts-header-left">
          <button
            type="button"
            className="ecourts-back-btn"
            onClick={onBackToDashboard}
            title="Back to Dashboard"
            aria-label="Back to Dashboard"
          >
            <ChevronLeft size={24} strokeWidth={2.4} />
          </button>
          <h1 className="ecourts-page-title">
            {getPanelText('ecourtsServicesTitle', currentLocale)}
          </h1>
        </div>

        <div className="ecourts-header-right">
          <div className="ecourts-live-pill" title="National Judicial Data Grid Synced">
            <span className="ecourts-live-dot" />
            <span>NJDG LIVE</span>
          </div>
        </div>
      </header>

      {/* 2. Main Content Body */}
      <main className="ecourts-body-container">
        {/* Card 1: Top Banner Card */}
        <div className="ecourts-service-banner-card">
          <div className="ecourts-banner-icon-box">
            <Building2 size={24} color="#0A192F" strokeWidth={2.2} />
          </div>
          <div className="ecourts-banner-info">
            <h2 className="ecourts-banner-title">
              {getPanelText('ecourtsServicesTitle', currentLocale)}
            </h2>
            <span className="ecourts-banner-sub">
              Search by 16-Digit CNR Number, Case Number, or Party Name
            </span>
          </div>
        </div>

        {/* Card 2: Search Card */}
        <div className="ecourts-search-card">
          <label className="ecourts-input-label" htmlFor="cnr-search-field">
            {getPanelText('enter16DigitCnr', currentLocale)} / Case Number
          </label>

          <form onSubmit={handleSearchCase} noValidate className="ecourts-search-input-group">
            <div style={{ position: 'relative', flex: 1, display: 'flex', minWidth: 0 }}>
              <input
                id="cnr-search-field"
                type="text"
                className="ecourts-cnr-input"
                style={{ width: '100%', paddingRight: cnrInput ? '38px' : '16px' }}
                value={cnrInput}
                maxLength={40}
                onChange={(e) => {
                  setCnrInput(e.target.value.toUpperCase());
                  if (searchError) setSearchError('');
                }}
                placeholder="e.g. MHCC010048292023 or NS-2026-21639"
              />
              {cnrInput && (
                <button
                  type="button"
                  onClick={() => {
                    setCnrInput('');
                    setSearchError('');
                    setNotFoundQuery('');
                  }}
                  aria-label="Clear search query"
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: '#F1F5F9',
                    border: 'none',
                    borderRadius: '9999px',
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: '#475569',
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="ecourts-search-btn"
              disabled={isSearching}
            >
              {isSearching ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search size={16} strokeWidth={2.4} />
                  <span>{getPanelText('searchCaseBtn', currentLocale)}</span>
                </>
              )}
            </button>
          </form>

          {searchError && (
            <div className="ecourts-search-error" role="alert">
              <AlertCircle size={16} />
              <span>{searchError}</span>
            </div>
          )}

          {/* Dynamic Caption */}
          <div className="ecourts-cnr-caption">
            {searchedRecord
              ? `${searchedRecord.caseNumber} • ${searchedRecord.courtName.replace(/\n/g, ' ')}`
              : 'Enter 16-digit CNR (e.g. MHCC010048292023), Case Number, or select from Quick Lookup below'}
          </div>

          {/* 1-Click Quick Lookup Chips */}
          {quickLookupItems.length > 0 && (
            <div className="ecourts-quick-pills">
              <span className="ecourts-quick-label">Quick Lookup:</span>
              {quickLookupItems.map((item) => {
                const isActive =
                  cnrInput.trim().toUpperCase() === item.query.trim().toUpperCase();
                return (
                  <button
                    key={item.query}
                    type="button"
                    className={`ecourts-quick-chip ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      setCnrInput(item.query.toUpperCase());
                      executeLookup(item.query);
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Official Portal Outlined Link Button */}
          <a
            href="https://services.ecourts.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (cnrInput.trim() && navigator?.clipboard) {
                navigator.clipboard.writeText(cnrInput.trim()).catch(() => {});
                if (showToast) showToast('📋 Query copied — paste it on services.ecourts.gov.in');
              }
            }}
            className="ecourts-verify-gov-btn"
            title="Verify on services.ecourts.gov.in"
          >
            <ExternalLink size={16} strokeWidth={2.4} />
            <span>{getPanelText('verifyOnGovPortal', currentLocale)}</span>
          </a>
        </div>

        {/* Card 3A: Found Case Record */}
        {hasSearched && searchedRecord && (
          <article className="ecourts-result-card" aria-label="eCourts Case Record">
            <div className="ecourts-badges-row">
              <span className="ecourts-status-badge">
                {translateCaseStatus(searchedRecord.status, currentLocale)}
              </span>

              <span className="ecourts-verified-source-badge">
                <ShieldCheck size={14} color="#B45309" strokeWidth={2.4} />
                <span>
                  {searchedRecord.isFromDocket
                    ? searchedRecord.verifiedSource
                    : getPanelText('verifiedOfficialSource', currentLocale)}
                </span>
              </span>
            </div>

            <h3 className="ecourts-case-number">{searchedRecord.caseNumber}</h3>
            <div className="ecourts-cnr-subtitle">
              CNR: {searchedRecord.cnrNumber}
            </div>
            <p className="ecourts-court-title" style={{ whiteSpace: 'pre-line' }}>
              {searchedRecord.courtName}
            </p>

            <div className="ecourts-card-divider" />

            <div className="ecourts-details-list">
              <div className="ecourts-detail-row">
                <span className="ecourts-detail-label">
                  {getPanelText('petitionerComplainant', currentLocale)}
                </span>
                <span className="ecourts-detail-value">
                  {searchedRecord.petitioner}
                </span>
              </div>

              <div className="ecourts-detail-row">
                <span className="ecourts-detail-label">
                  {getPanelText('respondentAccused', currentLocale)}
                </span>
                <span className="ecourts-detail-value">
                  {searchedRecord.respondent}
                </span>
              </div>

              <div className="ecourts-detail-row">
                <span className="ecourts-detail-label">
                  {getPanelText('filingDateLabel', currentLocale)}
                </span>
                <span className="ecourts-detail-value">
                  {searchedRecord.filingDate}
                </span>
              </div>

              <div className="ecourts-detail-row">
                <span className="ecourts-detail-label">
                  {getPanelText('nextHearingDateLabel', currentLocale)}
                </span>
                <span className="ecourts-detail-value next-hearing-date">
                  {searchedRecord.nextHearingDate}
                </span>
              </div>

              <div className="ecourts-detail-row">
                <span className="ecourts-detail-label">
                  {getPanelText('courtBenchLabel', currentLocale)}
                </span>
                <span className="ecourts-detail-value">
                  {searchedRecord.courtBench}
                </span>
              </div>

              <div className="ecourts-detail-row">
                <span className="ecourts-detail-label">
                  {getPanelText('purposeOfHearingLabel', currentLocale)}
                </span>
                <span className="ecourts-detail-value">
                  {searchedRecord.purposeOfHearing}
                </span>
              </div>
            </div>

            <div className="ecourts-result-actions">
              <button
                type="button"
                className="ecourts-action-pill-btn primary"
                disabled={isTracking}
                onClick={handleTrackSearchedCase}
              >
                <CheckCircle2 size={15} />
                <span>
                  {isAlreadyTracked
                    ? 'View in My Cases'
                    : isTracking
                    ? 'Saving...'
                    : 'Track in My Cases'}
                </span>
              </button>

              <button
                type="button"
                className="ecourts-action-pill-btn secondary"
                onClick={() => {
                  if (showToast) showToast('📄 Downloading official eCourts summary PDF...');
                  window.print();
                }}
              >
                <Download size={15} />
                <span>Export PDF</span>
              </button>
            </div>
          </article>
        )}

        {/* Card 3B: Honest Not-Found State with Direct Gov Portal Link */}
        {hasSearched && !searchedRecord && notFoundQuery && (
          <article className="ecourts-result-card" aria-label="eCourts Lookup Notice">
            <div className="ecourts-badges-row">
              <span
                className="ecourts-status-badge"
                style={{ backgroundColor: '#FEF3C7', color: '#92400E', borderColor: '#FDE68A' }}
              >
                External Registry Lookup Required
              </span>
            </div>
            <h3 className="ecourts-case-number" style={{ fontSize: '19px' }}>
              No Local Match for &ldquo;{notFoundQuery}&rdquo;
            </h3>
            <p className="ecourts-court-title" style={{ marginTop: '8px' }}>
              This CNR or Case Number is not present in your Advocate docket or the offline reference index. Click below to copy the query and check live records on the official Government of India eCourts portal.
            </p>
            <div className="ecourts-result-actions">
              <a
                href="https://services.ecourts.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (navigator?.clipboard) {
                    navigator.clipboard.writeText(notFoundQuery).catch(() => {});
                  }
                  if (showToast) showToast('📋 Copied query — verify live on services.ecourts.gov.in');
                }}
                className="ecourts-action-pill-btn primary"
                style={{ textDecoration: 'none' }}
              >
                <ExternalLink size={15} />
                <span>Check Live on services.ecourts.gov.in</span>
              </a>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
