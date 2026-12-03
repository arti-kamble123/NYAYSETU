with open('src/components/citizen/CitizenDashboardView.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

find_and_book_views = """  // FIND ADVOCATE VIEW (Citizen)
  const renderFindAdvocate = () => {
    const advocates = nyaySetuDataService.getAdvocates(advocateSearchQuery, advocateSpecialization);

    return (
      <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px' }}>
        <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '14px', marginBottom: '22px' }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Scale size={24} color="#D4AF37" /> Find Verified Legal Advocate (वकील शोधा)
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
            Search and consult Bar Council licensed advocates across Bombay High Court, Sessions Courts, and District Courts.
          </p>
        </div>

        {/* Search & Specialization Filters */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '22px' }}>
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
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
          {advocates.map((adv) => (
            <div key={adv.id} className="advocate-card">
              <div className="advocate-header">
                <div className="advocate-avatar">
                  {adv.name.replace('Adv. ', '').charAt(0)}
                </div>
                <div className="advocate-details">
                  <h3>{adv.name}</h3>
                  <div className="advocate-enrolment">Enrolment: {adv.barEnrolment}</div>
                  <div className="advocate-badge">
                    <CheckCircle2 size={12} /> Bar Council Verified
                  </div>
                </div>
              </div>

              <div className="advocate-meta">
                <div className="advocate-meta-item">
                  <Briefcase size={15} /> <strong>Practice:</strong> {adv.practiceArea}
                </div>
                <div className="advocate-meta-item">
                  <Scale size={15} /> <strong>Courts:</strong> {adv.courts}
                </div>
                <div className="advocate-meta-item">
                  <Award size={15} /> <strong>Experience:</strong> {adv.experience}
                </div>
              </div>

              <div className="advocate-footer">
                <button
                  className="client-link-btn"
                  onClick={() => setShowAdvocateProfileModal(adv)}
                >
                  View Profile & Record
                </button>
                <button
                  className="citizen-btn-primary"
                  style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                  onClick={() => {
                    setSelectedAdvocateForBooking(adv.name);
                    setShowBookModal(true);
                  }}
                >
                  <Calendar size={15} /> Book 1st Consultation
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // BOOK CONSULTATION VIEW (Citizen)
  const renderBookConsultation = () => (
    <div style={{ background: '#FFFFFF', border: '1px solid rgba(10, 25, 47, 0.08)', borderRadius: '12px', padding: '24px', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: '14px', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={24} color="#D4AF37" /> Book Legal Consultation (वकिलांचा कायदेशीर सल्ला घ्या)
        </h2>
        <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: '#64748B' }}>
          Schedule a private 1-on-1 audio/video consultation with an advocate for legal guidance before filing a case.
        </p>
      </div>

      <form onSubmit={handleBookingSubmit} style={{ marginTop: '16px' }}>
        <div className="client-form-group">
          <label>Select Verified Advocate *</label>
          <select name="advocate" className="client-form-select" defaultValue={selectedAdvocateForBooking || 'Adv. Rajeshwar Rao'}>
            {nyaySetuDataService.getAdvocates().map((adv) => (
              <option key={adv.id} value={adv.name}>
                {adv.name} ({adv.practiceArea} • {adv.courts})
              </option>
            ))}
          </select>
        </div>

        <div className="client-form-row">
          <div className="client-form-group">
            <label>Consultation Mode *</label>
            <select name="mode" className="client-form-select">
              <option value="Video Consultation">HD Video Consultation (45 Mins • ₹2,500)</option>
              <option value="Audio Consultation">Audio Advisory (30 Mins • ₹1,500)</option>
            </select>
          </div>

          <div className="client-form-group">
            <label>Preferred Date *</label>
            <input type="date" name="date" className="client-form-input" required defaultValue="2026-11-28" />
          </div>
        </div>

        <div className="client-form-group">
          <label>Preferred Time Slot *</label>
          <select name="time" className="client-form-select">
            <option value="11:00 AM - 11:45 AM">11:00 AM - 11:45 AM (Morning Slot)</option>
            <option value="02:30 PM - 03:15 PM">02:30 PM - 03:15 PM (Afternoon Slot)</option>
            <option value="05:00 PM - 05:45 PM">05:00 PM - 05:45 PM (Evening Slot)</option>
          </select>
        </div>

        <div className="client-form-group">
          <label>Dispute / Matter Summary (सल्ल्याचा विषय) *</label>
          <textarea
            name="purpose"
            rows="4"
            className="client-form-textarea"
            placeholder="Describe your dispute, property issue, financial grievance, or FIR question..."
            required
            defaultValue="Initial legal consultation regarding dispute and drafting legal notice."
          />
        </div>

        <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem', color: '#475569' }}>
          🔒 <strong>Privilege Protection:</strong> All consultations on NyaySetu are protected under Section 126 of the Indian Evidence Act / BSA 2023. Video streams are end-to-end encrypted.
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button type="submit" className="citizen-btn-primary" style={{ padding: '12px 24px', fontSize: '0.95rem' }}>
            Confirm & Send Consultation Request
          </button>
        </div>
      </form>
    </div>
  );

  // Subview routing"""

routing_old = "  // Subview routing\n  let content;"
text = text.replace(routing_old, find_and_book_views + "\n  let content;", 1)

# Add route checks
route_check_old = "  if (selectedMenu === 'citizen-rights') {"
route_check_new = """  if (selectedMenu === 'citizen-find-advocate') {
    content = renderFindAdvocate();
  } else if (selectedMenu === 'citizen-book-consultation') {
    content = renderBookConsultation();
  } else if (selectedMenu === 'citizen-rights') {"""

text = text.replace(route_check_old, route_check_new, 1)

# Add Book Consultation Modal and Profile Modal at end before closing tag
modal_additions = """      {/* BOOK CONSULTATION MODAL */}
      {showBookModal && (
        <div className="client-modal-backdrop" onClick={() => setShowBookModal(false)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="client-modal-header">
              <h3>Schedule 1-on-1 Legal Consultation</h3>
              <button className="client-modal-close" onClick={() => setShowBookModal(false)}>
                ✕
              </button>
            </div>
            <div className="client-modal-body">
              <form onSubmit={handleBookingSubmit}>
                <div className="client-form-group">
                  <label>Advocate</label>
                  <input
                    type="text"
                    name="advocate"
                    className="client-form-input"
                    defaultValue={selectedAdvocateForBooking || 'Adv. Rajeshwar Rao'}
                    readOnly
                  />
                </div>
                <div className="client-form-row">
                  <div className="client-form-group">
                    <label>Mode</label>
                    <select name="mode" className="client-form-select">
                      <option value="Video Consultation">Video Call (45 Mins • ₹2,500)</option>
                      <option value="Audio Consultation">Audio Advisory (30 Mins • ₹1,500)</option>
                    </select>
                  </div>
                  <div className="client-form-group">
                    <label>Date</label>
                    <input type="date" name="date" className="client-form-input" required defaultValue="2026-11-28" />
                  </div>
                </div>
                <div className="client-form-group">
                  <label>Time Slot</label>
                  <select name="time" className="client-form-select">
                    <option value="11:30 AM">11:30 AM Slot</option>
                    <option value="03:00 PM">03:00 PM Slot</option>
                    <option value="05:30 PM">05:30 PM Slot</option>
                  </select>
                </div>
                <div className="client-form-group">
                  <label>Subject / Matter Details (सल्ल्याचा विषय)</label>
                  <textarea
                    name="purpose"
                    rows="3"
                    className="client-form-textarea"
                    placeholder="Brief description of consultation request..."
                    required
                    defaultValue="Legal consultation regarding advice before filing court case."
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" className="client-btn-secondary" style={{ color: '#0A192F' }} onClick={() => setShowBookModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="citizen-btn-primary">
                    Submit Request
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ADVOCATE PROFILE MODAL */}
      {showAdvocateProfileModal && (
        <div className="client-modal-backdrop" onClick={() => setShowAdvocateProfileModal(null)}>
          <div className="client-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="client-modal-header">
              <h3>Advocate Profile</h3>
              <button className="client-modal-close" onClick={() => setShowAdvocateProfileModal(null)}>
                ✕
              </button>
            </div>
            <div className="client-modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                <div className="advocate-avatar" style={{ width: '60px', height: '60px', fontSize: '1.4rem' }}>
                  {showAdvocateProfileModal.name.replace('Adv. ', '').charAt(0)}
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: '#0A192F' }}>
                    {showAdvocateProfileModal.name}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: '#64748B', fontFamily: 'monospace' }}>
                    Bar Council Enrolment: {showAdvocateProfileModal.barEnrolment}
                  </div>
                  <div className="advocate-badge" style={{ marginTop: '4px' }}>
                    <CheckCircle2 size={12} /> Active & Verified Counsel
                  </div>
                </div>
              </div>

              <div style={{ background: '#F8FAFC', padding: '16px', borderRadius: '10px', fontSize: '0.88rem', lineHeight: '1.6', marginBottom: '20px' }}>
                <div><strong>Practice Areas:</strong> {showAdvocateProfileModal.practiceArea}</div>
                <div><strong>Courts of Practice:</strong> {showAdvocateProfileModal.courts}</div>
                <div><strong>Professional Experience:</strong> {showAdvocateProfileModal.experience}</div>
                <div><strong>Jurisdiction / District:</strong> {showAdvocateProfileModal.district}, {showAdvocateProfileModal.state}</div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  className="citizen-btn-primary"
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
    </div>
  );
}"""

close_old = "    </div>\n  );\n}"
assert close_old in text, "close_old not found"
text = text.replace(close_old, modal_additions, 1)

with open('src/components/citizen/CitizenDashboardView.jsx', 'w', encoding='utf-8') as f:
    f.write(text)

print("CitizenDashboardView fully updated with Find Advocate and Book Consultation!")
