import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  Search,
  Plus,
  Eye,
  Edit2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Scale,
  Users,
  Building,
  Phone,
  Mail,
  X,
  Check,
  Calendar,
} from 'lucide-react';
import '../../styles/AdminManagement.css';
import {
  fetchAdvocates,
  saveAdvocate,
  toggleAdvocateStatus,
} from '../../services/adminService';
import { useLanguage } from '../../localization/LanguageContext';
import {
  sanitizeMobileInput,
  isValidMobileNumber,
  blockNonNumericKeys,
} from '../../utils/validation';

export default function AdvocateManagementView({ onBackToDashboard, showToast }) {
  const { currentLocale } = useLanguage();
  const [advocates, setAdvocates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedAdvocate, setSelectedAdvocate] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    barEnrolment: '',
    state: 'Maharashtra',
    district: 'Mumbai',
    courts: 'Bombay High Court',
    practiceArea: 'Commercial Litigation',
    experience: '5 Years',
    status: 'Active',
    isVerified: true,
  });

  useEffect(() => {
    loadAdvocates();
  }, []);

  const loadAdvocates = async () => {
    setLoading(true);
    const data = await fetchAdvocates();
    setAdvocates(data);
    setLoading(false);
  };

  const filteredAdvocates = useMemo(() => {
    return advocates.filter((item) => {
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'active'
          ? item.status === 'Active'
          : item.status === 'Inactive';

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.mobile.includes(q) ||
        item.barEnrolment.toLowerCase().includes(q) ||
        item.courts.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [advocates, searchQuery, statusFilter]);

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      mobile: '',
      barEnrolment: '',
      state: 'Maharashtra',
      district: 'Mumbai',
      courts: 'Bombay High Court',
      practiceArea: 'Civil & Criminal Litigation',
      experience: '5 Years',
      status: 'Active',
      isVerified: true,
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (advocate) => {
    setSelectedAdvocate(advocate);
    setFormData({ ...advocate, mobile: sanitizeMobileInput(advocate.mobile) });
    setShowEditModal(true);
  };

  const handleOpenProfile = (advocate) => {
    setSelectedAdvocate(advocate);
    setShowProfileModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (!formData.name.trim() || !formData.email.trim() || !formData.barEnrolment.trim()) {
        if (showToast) showToast('⚠️ Please fill in all mandatory fields');
        return;
      }
      if (formData.mobile && !isValidMobileNumber(formData.mobile)) {
        if (showToast) showToast('⚠️ कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा (उदा. 9820012345)');
        return;
      }
      const updated = await saveAdvocate(formData);
      setAdvocates(updated);
      setShowAddModal(false);
      setShowEditModal(false);
      if (showToast) {
        showToast(
          formData.id
            ? '✓ Advocate details updated successfully'
            : '✓ New Advocate enrolled successfully'
        );
      }
    } catch (err) {
      if (showToast) showToast(`⚠️ ${err.message}`);
    }
  };

  const handleToggleStatus = async (advocate, e) => {
    if (e) e.stopPropagation();
    const updated = await toggleAdvocateStatus(advocate.id);
    setAdvocates(updated);
    const nextStatus = advocate.status === 'Active' ? 'Inactive' : 'Active';
    if (showToast) {
      showToast(`⚡ ${advocate.name} marked as ${nextStatus}`);
    }
  };

  const totalCount = advocates.length;
  const activeCount = advocates.filter((a) => a.status === 'Active').length;
  const inactiveCount = advocates.filter((a) => a.status === 'Inactive').length;
  const verifiedCount = advocates.filter((a) => a.isVerified).length;

  return (
    <div className="admin-mgmt-root">
      {/* 1. Header Bar */}
      <header className="admin-mgmt-header">
        <div className="admin-mgmt-header-left">
          <button
            type="button"
            className="admin-mgmt-back-btn"
            onClick={onBackToDashboard}
            aria-label="Back to Dashboard"
          >
            <ChevronLeft size={22} />
          </button>
          <h1 className="admin-mgmt-title">
            <span>Advocate Management</span>
            <span className="admin-mgmt-badge">Admin Panel</span>
          </h1>
        </div>

        <div className="admin-mgmt-header-right">
          <button type="button" className="admin-add-btn" onClick={handleOpenAdd}>
            <Plus size={16} strokeWidth={2.5} />
            <span>Add Advocate</span>
          </button>
        </div>
      </header>

      {/* 2. Main Body */}
      <main className="admin-mgmt-body">
        {/* Metric Summary Cards */}
        <div className="admin-metrics-row">
          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#EFF6FF', color: '#1E40AF' }}>
              <Scale size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{totalCount}</p>
              <p className="admin-metric-label">Total Advocates</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#DCFCE7', color: '#15803D' }}>
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{activeCount}</p>
              <p className="admin-metric-label">Active Counsel</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#FEE2E2', color: '#B91C1C' }}>
              <XCircle size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{inactiveCount}</p>
              <p className="admin-metric-label">Inactive Counsel</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#FEF3C7', color: '#92400E' }}>
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{verifiedCount}</p>
              <p className="admin-metric-label">Bar Verified</p>
            </div>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="admin-controls-strip">
          <div className="admin-search-box">
            <Search size={18} color="#64748B" />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search by advocate name, Bar enrolment, email, court..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8' }}
                onClick={() => setSearchQuery('')}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="admin-filter-pills">
            <button
              type="button"
              className={`admin-pill-btn ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              className={`admin-pill-btn ${statusFilter === 'active' ? 'active' : ''}`}
              onClick={() => setStatusFilter('active')}
            >
              Active ({activeCount})
            </button>
            <button
              type="button"
              className={`admin-pill-btn ${statusFilter === 'inactive' ? 'active' : ''}`}
              onClick={() => setStatusFilter('inactive')}
            >
              Inactive ({inactiveCount})
            </button>
          </div>
        </div>

        {/* Advocates Table */}
        <div className="admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Advocate Name</th>
                  <th>Bar Enrolment No.</th>
                  <th>Contact Details</th>
                  <th>Practice Courts</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdvocates.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                      No advocates found matching your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAdvocates.map((adv) => (
                    <tr key={adv.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, color: '#0A192F', fontSize: '14px' }}>
                            {adv.name}
                          </span>
                          <span style={{ fontSize: '12px', color: '#64748B' }}>
                            {adv.practiceArea} • {adv.experience}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1E293B' }}>
                            {adv.barEnrolment}
                          </span>
                          {adv.isVerified && (
                            <span className="admin-verified-tag" title="Bar Council & DigiLocker Verified">
                              <ShieldCheck size={12} /> BCI
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '12.5px', color: '#475569' }}>
                          <span>{adv.email}</span>
                          <span style={{ color: '#64748B' }}>{adv.mobile}</span>
                        </div>
                      </td>

                      <td style={{ maxWidth: '200px' }}>
                        <span style={{ fontSize: '12.5px', color: '#334155' }}>
                          {adv.courts}
                        </span>
                      </td>

                      <td>
                        <span className={`admin-status-badge ${adv.status === 'Active' ? 'active' : 'inactive'}`}>
                          <span className="admin-status-dot" />
                          <span>{adv.status}</span>
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions-cell" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="admin-table-action-btn view-btn"
                            onClick={() => handleOpenProfile(adv)}
                            title="View Full Advocate Profile"
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>

                          <button
                            type="button"
                            className="admin-table-action-btn edit-btn"
                            onClick={() => handleOpenEdit(adv)}
                            title="Edit Advocate Details"
                          >
                            <Edit2 size={13} />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            className={`admin-toggle-status-btn ${adv.status === 'Active' ? 'deactivate' : 'activate'}`}
                            onClick={(e) => handleToggleStatus(adv, e)}
                            title={adv.status === 'Active' ? 'Deactivate Advocate' : 'Activate Advocate'}
                          >
                            {adv.status === 'Active' ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* 3. Add / Edit Advocate Modal */}
      {(showAddModal || showEditModal) && (
        <div className="admin-modal-overlay" onClick={() => { setShowAddModal(false); setShowEditModal(false); }}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                <Scale size={18} color="#D4AF37" />
                <span>{showEditModal ? 'Edit Advocate Details' : 'Add New Advocate'}</span>
              </h3>
              <button
                type="button"
                className="admin-modal-close-btn"
                onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="admin-modal-body">
                <div className="admin-modal-grid-2">
                  <div className="admin-field-group">
                    <label className="admin-field-label">Full Name *</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Adv. Rajeshwar Rao"
                      required
                    />
                  </div>

                  <div className="admin-field-group">
                    <label className="admin-field-label">Bar Enrolment No. *</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.barEnrolment}
                      onChange={(e) => setFormData({ ...formData, barEnrolment: e.target.value })}
                      placeholder="e.g. MAH/4829/2012"
                      required
                    />
                  </div>
                </div>

                <div className="admin-modal-grid-2">
                  <div className="admin-field-group">
                    <label className="admin-field-label">Official Email *</label>
                    <input
                      type="email"
                      className="admin-field-input"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. rajeshwar.rao@nyaysetu.in"
                      required
                    />
                  </div>

                  <div className="admin-field-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="admin-field-label">Mobile Number (10 Digits) *</label>
                      {formData.mobile && (
                        <span style={{ fontSize: '11px', fontWeight: 700, color: formData.mobile.length === 10 ? '#059669' : '#D97706' }}>
                          {formData.mobile.length}/10
                        </span>
                      )}
                    </div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={10}
                      onKeyDown={blockNonNumericKeys}
                      className="admin-field-input"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: sanitizeMobileInput(e.target.value) })}
                      placeholder="e.g. 9820012345"
                      required
                    />
                  </div>
                </div>

                <div className="admin-modal-grid-2">
                  <div className="admin-field-group">
                    <label className="admin-field-label">Practice Courts</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.courts}
                      onChange={(e) => setFormData({ ...formData, courts: e.target.value })}
                      placeholder="e.g. Bombay High Court, NCLT"
                    />
                  </div>

                  <div className="admin-field-group">
                    <label className="admin-field-label">Practice Area</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.practiceArea}
                      onChange={(e) => setFormData({ ...formData, practiceArea: e.target.value })}
                      placeholder="e.g. Commercial Litigation"
                    />
                  </div>
                </div>

                <div className="admin-modal-grid-2">
                  <div className="admin-field-group">
                    <label className="admin-field-label">Experience</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                      placeholder="e.g. 14 Years"
                    />
                  </div>

                  <div className="admin-field-group">
                    <label className="admin-field-label">Account Status</label>
                    <select
                      className="admin-field-select"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-modal-cancel-btn"
                  onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-modal-save-btn">
                  {showEditModal ? 'Update Advocate' : 'Save Advocate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. View Advocate Profile Modal */}
      {showProfileModal && selectedAdvocate && (
        <div className="admin-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                <Scale size={18} color="#D4AF37" />
                <span>Advocate Profile</span>
              </h3>
              <button
                type="button"
                className="admin-modal-close-btn"
                onClick={() => setShowProfileModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="admin-modal-body">
              <div className="admin-profile-avatar-row">
                <div className="admin-profile-avatar-circle">
                  {selectedAdvocate.name.replace(/Adv\.\s*/i, '').slice(0, 2).toUpperCase()}
                </div>
                <div className="admin-profile-name-block">
                  <h3>{selectedAdvocate.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                    <span className={`admin-status-badge ${selectedAdvocate.status === 'Active' ? 'active' : 'inactive'}`}>
                      <span className="admin-status-dot" />
                      <span>{selectedAdvocate.status}</span>
                    </span>
                    {selectedAdvocate.isVerified && (
                      <span className="admin-verified-tag">
                        <ShieldCheck size={12} /> BCI Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-profile-details-grid">
                <div className="admin-detail-item">
                  <span className="admin-detail-key">Bar Enrolment No.</span>
                  <span className="admin-detail-val" style={{ fontFamily: 'monospace' }}>
                    {selectedAdvocate.barEnrolment}
                  </span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Experience</span>
                  <span className="admin-detail-val">{selectedAdvocate.experience}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Official Email</span>
                  <span className="admin-detail-val">{selectedAdvocate.email}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Mobile Phone</span>
                  <span className="admin-detail-val">{selectedAdvocate.mobile}</span>
                </div>

                <div className="admin-detail-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="admin-detail-key">Practice Courts</span>
                  <span className="admin-detail-val">{selectedAdvocate.courts}</span>
                </div>

                <div className="admin-detail-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="admin-detail-key">Core Practice Areas</span>
                  <span className="admin-detail-val">{selectedAdvocate.practiceArea}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Enrolment Date</span>
                  <span className="admin-detail-val">{selectedAdvocate.joinedDate}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Jurisdiction</span>
                  <span className="admin-detail-val">{selectedAdvocate.district}, {selectedAdvocate.state}</span>
                </div>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className={`admin-toggle-status-btn ${selectedAdvocate.status === 'Active' ? 'deactivate' : 'activate'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => {
                  handleToggleStatus(selectedAdvocate);
                  setSelectedAdvocate({
                    ...selectedAdvocate,
                    status: selectedAdvocate.status === 'Active' ? 'Inactive' : 'Active',
                  });
                }}
              >
                {selectedAdvocate.status === 'Active' ? 'Deactivate Advocate' : 'Activate Advocate'}
              </button>

              <button
                type="button"
                className="admin-modal-cancel-btn"
                onClick={() => setShowProfileModal(false)}
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
