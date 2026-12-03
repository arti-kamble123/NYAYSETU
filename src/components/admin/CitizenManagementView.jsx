import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  Search,
  Plus,
  Eye,
  Edit2,
  CheckCircle2,
  XCircle,
  Users,
  Shield,
  Phone,
  Mail,
  X,
  Calendar,
  HelpCircle,
  BookOpen,
} from 'lucide-react';
import '../../styles/AdminManagement.css';
import {
  fetchCitizens,
  saveCitizen,
  toggleCitizenStatus,
} from '../../services/adminService';
import { useLanguage } from '../../localization/LanguageContext';
import {
  sanitizeMobileInput,
  isValidMobileNumber,
  blockNonNumericKeys,
} from '../../utils/validation';

export default function CitizenManagementView({ onBackToDashboard, showToast }) {
  const { currentLocale } = useLanguage();
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedCitizen, setSelectedCitizen] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    state: 'Maharashtra',
    district: 'Mumbai',
    category: 'General Legal Guidance',
    queryType: 'Know Your Rights / General Query',
    status: 'Active',
  });

  useEffect(() => {
    loadCitizens();
  }, []);

  const loadCitizens = async () => {
    setLoading(true);
    const data = await fetchCitizens();
    setCitizens(data);
    setLoading(false);
  };

  const filteredCitizens = useMemo(() => {
    return citizens.filter((item) => {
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
        item.district.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.queryType.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [citizens, searchQuery, statusFilter]);

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      mobile: '',
      state: 'Maharashtra',
      district: 'Mumbai',
      category: 'General Legal Guidance',
      queryType: 'Know Your Rights / BNSS Query',
      status: 'Active',
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (citizen) => {
    setSelectedCitizen(citizen);
    setFormData({ ...citizen, mobile: sanitizeMobileInput(citizen.mobile) });
    setShowEditModal(true);
  };

  const handleOpenProfile = (citizen) => {
    setSelectedCitizen(citizen);
    setShowProfileModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (!formData.name.trim() || !formData.email.trim() || !formData.mobile.trim()) {
        if (showToast) showToast('⚠️ Please enter citizen name, email and mobile');
        return;
      }
      if (!isValidMobileNumber(formData.mobile)) {
        if (showToast) showToast('⚠️ कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा (उदा. 9820012345)');
        return;
      }
      const updated = await saveCitizen(formData);
      setCitizens(updated);
      setShowAddModal(false);
      setShowEditModal(false);
      if (showToast) {
        showToast(
          formData.id
            ? '✓ Citizen record updated successfully'
            : '✓ New Citizen enrolled successfully'
        );
      }
    } catch (err) {
      if (showToast) showToast(`⚠️ ${err.message}`);
    }
  };

  const handleToggleStatus = async (citizen, e) => {
    if (e) e.stopPropagation();
    const updated = await toggleCitizenStatus(citizen.id);
    setCitizens(updated);
    const nextStatus = citizen.status === 'Active' ? 'Inactive' : 'Active';
    if (showToast) {
      showToast(`⚡ ${citizen.name} marked as ${nextStatus}`);
    }
  };

  const totalCount = citizens.length;
  const activeCount = citizens.filter((c) => c.status === 'Active').length;
  const inactiveCount = citizens.filter((c) => c.status === 'Inactive').length;
  const legalAidCount = citizens.filter((c) => c.category?.toLowerCase().includes('aid') || c.category?.toLowerCase().includes('pro bono')).length;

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
            <span>Citizen Management</span>
            <span className="admin-mgmt-badge">Admin Panel</span>
          </h1>
        </div>

        <div className="admin-mgmt-header-right">
          <button type="button" className="admin-add-btn" onClick={handleOpenAdd}>
            <Plus size={16} strokeWidth={2.5} />
            <span>Add Citizen</span>
          </button>
        </div>
      </header>

      {/* 2. Main Body */}
      <main className="admin-mgmt-body">
        {/* Metric Summary Cards */}
        <div className="admin-metrics-row">
          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#EFF6FF', color: '#1E40AF' }}>
              <Users size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{totalCount}</p>
              <p className="admin-metric-label">Total Citizens</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#DCFCE7', color: '#15803D' }}>
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{activeCount}</p>
              <p className="admin-metric-label">Active Beneficiaries</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#FEE2E2', color: '#B91C1C' }}>
              <XCircle size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{inactiveCount}</p>
              <p className="admin-metric-label">Inactive Users</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#FEF3C7', color: '#92400E' }}>
              <Shield size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{legalAidCount}</p>
              <p className="admin-metric-label">Legal Aid / Pro Bono</p>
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
              placeholder="Search by citizen name, email, mobile, district, query..."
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

        {/* Citizens Table */}
        <div className="admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Citizen / User</th>
                  <th>Contact Details</th>
                  <th>Location</th>
                  <th>Legal Aid Category</th>
                  <th>Primary Legal Interest</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCitizens.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                      No citizens found matching your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredCitizens.map((cit) => (
                    <tr key={cit.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, color: '#0A192F', fontSize: '14px' }}>
                            {cit.name}
                          </span>
                          <span style={{ fontSize: '12px', color: '#64748B' }}>
                            Reg: {cit.registeredDate}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '12.5px', color: '#475569' }}>
                          <span>{cit.email}</span>
                          <span style={{ color: '#64748B' }}>{cit.mobile}</span>
                        </div>
                      </td>

                      <td>
                        <span style={{ fontSize: '12.5px', color: '#334155' }}>
                          {cit.district}, {cit.state}
                        </span>
                      </td>

                      <td>
                        <span className="admin-verified-tag" style={{ background: '#FEF9E7', color: '#92400E', borderColor: '#FDE68A' }}>
                          {cit.category}
                        </span>
                      </td>

                      <td style={{ maxWidth: '220px' }}>
                        <span style={{ fontSize: '12px', color: '#0A192F', fontWeight: 600 }}>
                          {cit.queryType}
                        </span>
                      </td>

                      <td>
                        <span className={`admin-status-badge ${cit.status === 'Active' ? 'active' : 'inactive'}`}>
                          <span className="admin-status-dot" />
                          <span>{cit.status}</span>
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions-cell" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="admin-table-action-btn view-btn"
                            onClick={() => handleOpenProfile(cit)}
                            title="View Full Citizen Profile"
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>

                          <button
                            type="button"
                            className="admin-table-action-btn edit-btn"
                            onClick={() => handleOpenEdit(cit)}
                            title="Edit Citizen Details"
                          >
                            <Edit2 size={13} />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            className={`admin-toggle-status-btn ${cit.status === 'Active' ? 'deactivate' : 'activate'}`}
                            onClick={(e) => handleToggleStatus(cit, e)}
                            title={cit.status === 'Active' ? 'Deactivate Citizen' : 'Activate Citizen'}
                          >
                            {cit.status === 'Active' ? 'Deactivate' : 'Activate'}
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

      {/* 3. Add / Edit Citizen Modal */}
      {(showAddModal || showEditModal) && (
        <div className="admin-modal-overlay" onClick={() => { setShowAddModal(false); setShowEditModal(false); }}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                <Users size={18} color="#D4AF37" />
                <span>{showEditModal ? 'Edit Citizen Details' : 'Add New Citizen'}</span>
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
                    <label className="admin-field-label">Citizen Name *</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Aarav Deshmukh"
                      required
                    />
                  </div>

                  <div className="admin-field-group">
                    <label className="admin-field-label">Legal Aid Category</label>
                    <select
                      className="admin-field-select"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="General Legal Guidance">General Legal Guidance</option>
                      <option value="Senior Citizen Welfare (Pro Bono)">Senior Citizen Welfare (Pro Bono)</option>
                      <option value="Women & Child Rights (Legal Aid)">Women & Child Rights (Legal Aid)</option>
                      <option value="Consumer Rights & Deficiency">Consumer Rights & Deficiency</option>
                      <option value="BPL Legal Aid Beneficiary">BPL Legal Aid Beneficiary</option>
                    </select>
                  </div>
                </div>

                <div className="admin-modal-grid-2">
                  <div className="admin-field-group">
                    <label className="admin-field-label">Email Address *</label>
                    <input
                      type="email"
                      className="admin-field-input"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. aarav.deshmukh@gmail.com"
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
                      placeholder="e.g. 9820789012"
                      required
                    />
                  </div>
                </div>

                <div className="admin-modal-grid-2">
                  <div className="admin-field-group">
                    <label className="admin-field-label">State</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="e.g. Maharashtra"
                    />
                  </div>

                  <div className="admin-field-group">
                    <label className="admin-field-label">District</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      placeholder="e.g. Nashik"
                    />
                  </div>
                </div>

                <div className="admin-field-group">
                  <label className="admin-field-label">Primary Legal Interest / Query</label>
                  <input
                    type="text"
                    className="admin-field-input"
                    value={formData.queryType}
                    onChange={(e) => setFormData({ ...formData, queryType: e.target.value })}
                    placeholder="e.g. BNSS e-FIR & Police Complaint Rights"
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

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-modal-cancel-btn"
                  onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-modal-save-btn">
                  {showEditModal ? 'Update Citizen' : 'Save Citizen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. View Citizen Profile Modal */}
      {showProfileModal && selectedCitizen && (
        <div className="admin-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                <Users size={18} color="#D4AF37" />
                <span>Citizen Profile</span>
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
                <div className="admin-profile-avatar-circle" style={{ background: '#065F46', color: '#6EE7B7', borderColor: '#10B981' }}>
                  {selectedCitizen.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="admin-profile-name-block">
                  <h3>{selectedCitizen.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                    <span className={`admin-status-badge ${selectedCitizen.status === 'Active' ? 'active' : 'inactive'}`}>
                      <span className="admin-status-dot" />
                      <span>{selectedCitizen.status}</span>
                    </span>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>
                      {selectedCitizen.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="admin-profile-details-grid">
                <div className="admin-detail-item">
                  <span className="admin-detail-key">Email Address</span>
                  <span className="admin-detail-val">{selectedCitizen.email}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Mobile Phone</span>
                  <span className="admin-detail-val">{selectedCitizen.mobile}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">District & State</span>
                  <span className="admin-detail-val">{selectedCitizen.district}, {selectedCitizen.state}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Registration Date</span>
                  <span className="admin-detail-val">{selectedCitizen.registeredDate}</span>
                </div>

                <div className="admin-detail-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="admin-detail-key">Primary Legal Interest / Rights Query</span>
                  <span className="admin-detail-val" style={{ fontWeight: 700 }}>
                    {selectedCitizen.queryType}
                  </span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">NALSA Tele-Law Access</span>
                  <span className="admin-detail-val" style={{ color: '#047857' }}>Active • Free Helpline 15100</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Ecosystem Role</span>
                  <span className="admin-detail-val">Citizen / Legal Aid Beneficiary</span>
                </div>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className={`admin-toggle-status-btn ${selectedCitizen.status === 'Active' ? 'deactivate' : 'activate'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => {
                  handleToggleStatus(selectedCitizen);
                  setSelectedCitizen({
                    ...selectedCitizen,
                    status: selectedCitizen.status === 'Active' ? 'Inactive' : 'Active',
                  });
                }}
              >
                {selectedCitizen.status === 'Active' ? 'Deactivate Citizen' : 'Activate Citizen'}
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
