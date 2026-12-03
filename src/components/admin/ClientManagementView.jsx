import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  Search,
  Plus,
  Eye,
  Edit2,
  CheckCircle2,
  XCircle,
  Briefcase,
  Users,
  Building2,
  Phone,
  Mail,
  X,
  Calendar,
} from 'lucide-react';
import '../../styles/AdminManagement.css';
import {
  fetchClients,
  saveClient,
  toggleClientStatus,
} from '../../services/adminService';
import { useLanguage } from '../../localization/LanguageContext';
import {
  sanitizeMobileInput,
  isValidMobileNumber,
  blockNonNumericKeys,
} from '../../utils/validation';

export default function ClientManagementView({ onBackToDashboard, showToast }) {
  const { currentLocale } = useLanguage();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    district: 'Mumbai, Maharashtra',
    clientType: 'Individual Litigant',
    activeCases: '',
    assignedAdvocate: 'Adv. Rajeshwar Rao',
    status: 'Active',
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    setLoading(true);
    const data = await fetchClients();
    setClients(data);
    setLoading(false);
  };

  const filteredClients = useMemo(() => {
    return clients.filter((item) => {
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
        (item.activeCases && item.activeCases.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [clients, searchQuery, statusFilter]);

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      mobile: '',
      district: 'Mumbai, Maharashtra',
      clientType: 'Individual Litigant',
      activeCases: 'New Matter / Filing in Progress',
      assignedAdvocate: 'Adv. Rajeshwar Rao',
      status: 'Active',
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (client) => {
    setSelectedClient(client);
    setFormData({ ...client, mobile: sanitizeMobileInput(client.mobile) });
    setShowEditModal(true);
  };

  const handleOpenProfile = (client) => {
    setSelectedClient(client);
    setShowProfileModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (!formData.name.trim() || !formData.email.trim() || !formData.mobile.trim()) {
        if (showToast) showToast('⚠️ Please enter client name, email and mobile');
        return;
      }
      if (!isValidMobileNumber(formData.mobile)) {
        if (showToast) showToast('⚠️ कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा (उदा. 9820012345)');
        return;
      }
      const updated = await saveClient(formData);
      setClients(updated);
      setShowAddModal(false);
      setShowEditModal(false);
      if (showToast) {
        showToast(
          formData.id
            ? '✓ Client details updated successfully'
            : '✓ New Client registered successfully'
        );
      }
    } catch (err) {
      if (showToast) showToast(`⚠️ ${err.message}`);
    }
  };

  const handleToggleStatus = async (client, e) => {
    if (e) e.stopPropagation();
    const updated = await toggleClientStatus(client.id);
    setClients(updated);
    const nextStatus = client.status === 'Active' ? 'Inactive' : 'Active';
    if (showToast) {
      showToast(`⚡ ${client.name} marked as ${nextStatus}`);
    }
  };

  const totalCount = clients.length;
  const activeCount = clients.filter((c) => c.status === 'Active').length;
  const inactiveCount = clients.filter((c) => c.status === 'Inactive').length;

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
            <span>Client Management</span>
            <span className="admin-mgmt-badge">Admin Panel</span>
          </h1>
        </div>

        <div className="admin-mgmt-header-right">
          <button type="button" className="admin-add-btn" onClick={handleOpenAdd}>
            <Plus size={16} strokeWidth={2.5} />
            <span>Add Client</span>
          </button>
        </div>
      </header>

      {/* 2. Main Body */}
      <main className="admin-mgmt-body">
        {/* Metric Summary Cards */}
        <div className="admin-metrics-row">
          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#EFF6FF', color: '#1E40AF' }}>
              <Briefcase size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{totalCount}</p>
              <p className="admin-metric-label">Total Litigants</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#DCFCE7', color: '#15803D' }}>
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{activeCount}</p>
              <p className="admin-metric-label">Active Clients</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#FEE2E2', color: '#B91C1C' }}>
              <XCircle size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{inactiveCount}</p>
              <p className="admin-metric-label">Inactive Clients</p>
            </div>
          </div>

          <div className="admin-metric-card">
            <div className="admin-metric-icon-box" style={{ background: '#F5F3FF', color: '#6D28D9' }}>
              <Building2 size={20} />
            </div>
            <div>
              <p className="admin-metric-val">{clients.filter((c) => c.clientType?.includes('Corporate') || c.clientType?.includes('LLP')).length}</p>
              <p className="admin-metric-label">Corporate Accounts</p>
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
              placeholder="Search by client name, email, mobile, district, case..."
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

        {/* Clients Table */}
        <div className="admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Client / Litigant</th>
                  <th>Contact Information</th>
                  <th>Location</th>
                  <th>Associated Matters</th>
                  <th>Assigned Advocate</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#64748B' }}>
                      No clients found matching your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredClients.map((client) => (
                    <tr key={client.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 700, color: '#0A192F', fontSize: '14px' }}>
                            {client.name}
                          </span>
                          <span style={{ fontSize: '12px', color: '#64748B' }}>
                            {client.clientType}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '12.5px', color: '#475569' }}>
                          <span>{client.email}</span>
                          <span style={{ color: '#64748B' }}>{client.mobile}</span>
                        </div>
                      </td>

                      <td>
                        <span style={{ fontSize: '12.5px', color: '#334155' }}>
                          {client.district}
                        </span>
                      </td>

                      <td style={{ maxWidth: '200px' }}>
                        <span style={{ fontSize: '12px', color: '#0A192F', fontWeight: 600 }}>
                          {client.activeCases}
                        </span>
                      </td>

                      <td>
                        <span style={{ fontSize: '12.5px', color: '#1E40AF', fontWeight: 600 }}>
                          {client.assignedAdvocate}
                        </span>
                      </td>

                      <td>
                        <span className={`admin-status-badge ${client.status === 'Active' ? 'active' : 'inactive'}`}>
                          <span className="admin-status-dot" />
                          <span>{client.status}</span>
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions-cell" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="admin-table-action-btn view-btn"
                            onClick={() => handleOpenProfile(client)}
                            title="View Full Client Profile"
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>

                          <button
                            type="button"
                            className="admin-table-action-btn edit-btn"
                            onClick={() => handleOpenEdit(client)}
                            title="Edit Client Details"
                          >
                            <Edit2 size={13} />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            className={`admin-toggle-status-btn ${client.status === 'Active' ? 'deactivate' : 'activate'}`}
                            onClick={(e) => handleToggleStatus(client, e)}
                            title={client.status === 'Active' ? 'Deactivate Client' : 'Activate Client'}
                          >
                            {client.status === 'Active' ? 'Deactivate' : 'Activate'}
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

      {/* 3. Add / Edit Client Modal */}
      {(showAddModal || showEditModal) && (
        <div className="admin-modal-overlay" onClick={() => { setShowAddModal(false); setShowEditModal(false); }}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                <Briefcase size={18} color="#D4AF37" />
                <span>{showEditModal ? 'Edit Client Details' : 'Add New Client'}</span>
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
                    <label className="admin-field-label">Client Name *</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Sunil Patil"
                      required
                    />
                  </div>

                  <div className="admin-field-group">
                    <label className="admin-field-label">Client Category</label>
                    <select
                      className="admin-field-select"
                      value={formData.clientType}
                      onChange={(e) => setFormData({ ...formData, clientType: e.target.value })}
                    >
                      <option value="Individual Litigant">Individual Litigant</option>
                      <option value="Corporate Litigant">Corporate Litigant</option>
                      <option value="LLP / Business">LLP / Business</option>
                      <option value="Legal Guardian">Legal Guardian</option>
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
                      placeholder="e.g. sunil.patil@vardhaman.in"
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
                    <label className="admin-field-label">District / City</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      placeholder="e.g. Pune, Maharashtra"
                    />
                  </div>

                  <div className="admin-field-group">
                    <label className="admin-field-label">Assigned Advocate</label>
                    <input
                      type="text"
                      className="admin-field-input"
                      value={formData.assignedAdvocate}
                      onChange={(e) => setFormData({ ...formData, assignedAdvocate: e.target.value })}
                      placeholder="e.g. Adv. Rajeshwar Rao"
                    />
                  </div>
                </div>

                <div className="admin-field-group">
                  <label className="admin-field-label">Associated Case Reference(s)</label>
                  <input
                    type="text"
                    className="admin-field-input"
                    value={formData.activeCases}
                    onChange={(e) => setFormData({ ...formData, activeCases: e.target.value })}
                    placeholder="e.g. CS/1402/2023, RERA/EXEC/449/2022"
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
                  {showEditModal ? 'Update Client' : 'Save Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. View Client Profile Modal */}
      {showProfileModal && selectedClient && (
        <div className="admin-modal-overlay" onClick={() => setShowProfileModal(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                <Briefcase size={18} color="#D4AF37" />
                <span>Client Profile</span>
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
                <div className="admin-profile-avatar-circle" style={{ background: '#1E3A8A', color: '#93C5FD', borderColor: '#3B82F6' }}>
                  {selectedClient.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="admin-profile-name-block">
                  <h3>{selectedClient.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                    <span className={`admin-status-badge ${selectedClient.status === 'Active' ? 'active' : 'inactive'}`}>
                      <span className="admin-status-dot" />
                      <span>{selectedClient.status}</span>
                    </span>
                    <span style={{ fontSize: '12px', color: '#64748B' }}>
                      {selectedClient.clientType}
                    </span>
                  </div>
                </div>
              </div>

              <div className="admin-profile-details-grid">
                <div className="admin-detail-item">
                  <span className="admin-detail-key">Email Address</span>
                  <span className="admin-detail-val">{selectedClient.email}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Mobile Phone</span>
                  <span className="admin-detail-val">{selectedClient.mobile}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">City & District</span>
                  <span className="admin-detail-val">{selectedClient.district}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Assigned Advocate</span>
                  <span className="admin-detail-val" style={{ color: '#1E40AF' }}>
                    {selectedClient.assignedAdvocate}
                  </span>
                </div>

                <div className="admin-detail-item" style={{ gridColumn: '1 / -1' }}>
                  <span className="admin-detail-key">Active Legal Matters</span>
                  <span className="admin-detail-val" style={{ fontWeight: 700 }}>
                    {selectedClient.activeCases}
                  </span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Registered Since</span>
                  <span className="admin-detail-val">{selectedClient.joinedDate}</span>
                </div>

                <div className="admin-detail-item">
                  <span className="admin-detail-key">Engagement Type</span>
                  <span className="admin-detail-val">Formal Court Representation</span>
                </div>
              </div>
            </div>

            <div className="admin-modal-footer">
              <button
                type="button"
                className={`admin-toggle-status-btn ${selectedClient.status === 'Active' ? 'deactivate' : 'activate'}`}
                style={{ padding: '8px 16px', fontSize: '13px' }}
                onClick={() => {
                  handleToggleStatus(selectedClient);
                  setSelectedClient({
                    ...selectedClient,
                    status: selectedClient.status === 'Active' ? 'Inactive' : 'Active',
                  });
                }}
              >
                {selectedClient.status === 'Active' ? 'Deactivate Client' : 'Activate Client'}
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
