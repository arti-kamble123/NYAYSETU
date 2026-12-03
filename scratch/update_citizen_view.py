with open('src/components/citizen/CitizenDashboardView.jsx', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update imports
import_old = "import {\n  Shield,\n  BookOpen,\n  Bot,\n  HelpCircle,\n  Phone,\n  FileText,\n  ExternalLink,\n  Search,\n  CheckCircle2,\n  AlertTriangle,\n  User,\n  Bookmark,\n  Send,\n  Calendar,\n  Gavel,\n  Scale,\n  Sparkles,\n  ChevronDown,\n  ChevronUp,\n  Globe,\n  Clock,\n  ArrowRight,\n  Info,\n} from 'lucide-react';"
import_new = """import {
  Shield,
  BookOpen,
  Bot,
  HelpCircle,
  Phone,
  FileText,
  ExternalLink,
  Search,
  CheckCircle2,
  AlertTriangle,
  User,
  Bookmark,
  Send,
  Calendar,
  Gavel,
  Scale,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Globe,
  Clock,
  ArrowRight,
  Info,
  Briefcase,
  PlusCircle,
  Award,
  Video,
  X,
} from 'lucide-react';"""

assert import_old in text, "import_old not found"
text = text.replace(import_old, import_new, 1)

# 2. Update citizenName to Aarav Deshmukh for citizen portal
name_old = "  const citizenEmail = user?.email || 'aarav.deshmukh@gmail.com';\n  const citizenName = user?.name || 'Aarav Deshmukh';"
name_new = """  const citizenEmail = user?.role === 'CITIZEN' && user?.email ? user.email : 'aarav.deshmukh@gmail.com';
  const citizenName = user?.role === 'CITIZEN' && user?.name ? user.name : 'Aarav Deshmukh';

  // Advocate Search & Consultation States
  const [advocateSearchQuery, setAdvocateSearchQuery] = useState('');
  const [advocateSpecialization, setAdvocateSpecialization] = useState('All');
  const [showBookModal, setShowBookModal] = useState(false);
  const [selectedAdvocateForBooking, setSelectedAdvocateForBooking] = useState('Adv. Rajeshwar Rao');
  const [showAdvocateProfileModal, setShowAdvocateProfileModal] = useState(null);"""

assert name_old in text, "name_old not found"
text = text.replace(name_old, name_new, 1)

# 3. Add booking handler
booking_handler = """  // Submit Consultation Booking (Workflow 1: Citizen to Advocate)
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const advocateName = form.advocate.value;
    const mode = form.mode.value;
    const date = form.date.value;
    const time = form.time.value;
    const purpose = form.purpose.value;

    const newBooking = await nyaySetuDataService.bookConsultation({
      advocateName,
      clientName: citizenName,
      clientEmail: citizenEmail,
      clientMobile: user?.mobile || '+91 98207 89012',
      requesterRole: 'citizen',
      dateTime: `${date} • ${time}`,
      dateRaw: date,
      timeRaw: time,
      mode,
      status: 'Pending',
      purpose,
      fee: mode.includes('Video') ? '₹2,500' : '₹1,500',
    });

    setShowBookModal(false);
    showToast(`✅ Consultation request sent to ${advocateName}. Reference: ${newBooking.id}`);
  };

  // Submit Legal Aid"""

text = text.replace("  // Submit Legal Aid", booking_handler, 1)

# 4. Update banner buttons & add Advocate Consultation card in renderDashboard
banner_old = """        <div className="citizen-header-actions">
          <button className="citizen-btn-primary" onClick={() => onNavigate && onNavigate('citizen-ai-assistant')}>
            <Bot size={16} /> Ask AI Legal Assistant
          </button>
          <button className="citizen-btn-secondary" onClick={() => setShowAidFormModal(true)}>
            <Scale size={16} /> Apply for Free Legal Aid
          </button>
        </div>"""

banner_new = """        <div className="citizen-header-actions">
          <button className="citizen-btn-primary" onClick={() => onNavigate && onNavigate('citizen-find-advocate')}>
            <Scale size={16} /> Find Advocate & Consult
          </button>
          <button className="citizen-btn-secondary" onClick={() => onNavigate && onNavigate('citizen-ai-assistant')}>
            <Bot size={16} /> Ask AI Legal Assistant
          </button>
          <button className="citizen-btn-secondary" onClick={() => setShowAidFormModal(true)}>
            <Shield size={16} /> Apply for Free Legal Aid
          </button>
        </div>"""

assert banner_old in text, "banner_old not found"
text = text.replace(banner_old, banner_new, 1)

# Add consult advocate card above Free Legal Services card
adv_card = """      {/* New Case & Advocate Consultation Card */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid rgba(10, 25, 47, 0.08)',
          borderRadius: '12px',
          padding: '20px 24px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxShadow: '0 2px 8px rgba(10, 25, 47, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(10, 25, 47, 0.06)', color: '#0A192F', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Briefcase size={24} color="#D4AF37" />
          </div>
          <div>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', color: '#0A192F' }}>
              Want to File a New Case? Consult a Verified Advocate (वकील शोधा व सल्ला घ्या)
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#475569' }}>
              Have a property dispute, cheque bounce, or civil conflict? Connect with Bar Council verified advocates for an initial 1-on-1 legal consultation.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="citizen-btn-primary"
            onClick={() => onNavigate && onNavigate('citizen-find-advocate')}
          >
            <Scale size={15} /> Find Advocate
          </button>
          <button
            className="citizen-btn-secondary"
            style={{ color: '#0A192F', border: '1px solid #CBD5E1' }}
            onClick={() => {
              setSelectedAdvocateForBooking('Adv. Rajeshwar Rao');
              setShowBookModal(true);
            }}
          >
            <Calendar size={15} /> Book Consultation
          </button>
        </div>
      </div>

      {/* Free Legal Aid Help Highlight Card */}"""

aid_card_old = "      {/* Free Legal Aid Help Highlight Card */}"
assert aid_card_old in text, "aid_card_old not found"
text = text.replace(aid_card_old, adv_card, 1)

with open('src/components/citizen/CitizenDashboardView.jsx', 'w', encoding='utf-8') as f:
    f.write(text)

print("Part 1 CitizenDashboardView updated successfully!")
