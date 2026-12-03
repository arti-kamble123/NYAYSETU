import React, { useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import NyaySetuEmblem from './NyaySetuEmblem';
import LanguageSelectorPill from './LanguageSelectorPill';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../localization/LanguageContext';
import {
  LayoutDashboard,
  Briefcase,
  Calendar,
  Users,
  Phone,
  FolderLock,
  BookOpen,
  Scale,
  FileCheck,
  Search,
  BookMarked,
  Bot,
  MessageSquare,
  Newspaper,
  CreditCard,
  Shield,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown
} from 'lucide-react';

export default function Header() {
  const { user, isAuthenticated, logout, selectRole } = useAuth();
  const { t, currentLocale } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [knowledgeDropdownOpen, setKnowledgeDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: currentLocale === 'mr' ? 'डॅशबोर्ड' : currentLocale === 'hi' ? 'डैशबोर्ड' : 'Dashboard', icon: LayoutDashboard },
    { path: '/cases', label: currentLocale === 'mr' ? 'केसेस' : currentLocale === 'hi' ? 'केस' : 'Cases', icon: Briefcase },
    { path: '/calendar', label: currentLocale === 'mr' ? 'कॅलेंडर' : currentLocale === 'hi' ? 'कैलेंडर' : 'Calendar', icon: Calendar },
    { path: '/lawyer-directory', label: currentLocale === 'mr' ? 'वकील डिरेक्टरी' : currentLocale === 'hi' ? 'वकील डायरेक्टरी' : 'Lawyers', icon: Users },
    { path: '/consultations', label: currentLocale === 'mr' ? 'सल्लामसलत' : currentLocale === 'hi' ? 'परामर्श' : 'Consultations', icon: Phone },
    { path: '/documents', label: currentLocale === 'mr' ? 'दस्तऐवज व्हॉल्ट' : currentLocale === 'hi' ? 'दस्तावेज़ वॉल्ट' : 'Doc Vault', icon: FolderLock },
    {
      isDropdown: true,
      label: currentLocale === 'mr' ? 'कायदे ज्ञान' : currentLocale === 'hi' ? 'कानूनी ज्ञान' : 'Legal Hub',
      icon: BookOpen,
      basePath: '/legal',
      children: [
        { path: '/legal-hub', label: currentLocale === 'mr' ? 'ज्ञान केंद्र मुख्य' : currentLocale === 'hi' ? 'ज्ञान केंद्र मुख्य' : 'Knowledge Hub Main' },
        { path: '/constitution', label: currentLocale === 'mr' ? 'भारताचे संविधान' : currentLocale === 'hi' ? 'भारत का संविधान' : 'Constitution of India' },
        { path: '/acts-browser', label: currentLocale === 'mr' ? 'केंद्रीय कायदे ब्राउझर' : currentLocale === 'hi' ? 'केंद्रीय कानून ब्राउज़र' : 'Central Acts' },
        { path: '/state-laws', label: currentLocale === 'mr' ? 'राज्य कायदे' : currentLocale === 'hi' ? 'राज्य कानून' : 'State Laws' },
        { path: '/temporal-law-finder', label: currentLocale === 'mr' ? 'कालानुरूप कायदे शोधक' : currentLocale === 'hi' ? 'कालानुरूप कानून खोजक' : 'Temporal Law Finder' },
        { path: '/legal-forms', label: currentLocale === 'mr' ? 'कायदेशीर अर्ज नमुने' : currentLocale === 'hi' ? 'कानूनी फॉर्म प्रारूप' : 'Legal Forms' },
      ]
    },
    { path: '/ecourts-search', label: currentLocale === 'mr' ? 'ई-कोर्ट्स सर्च' : currentLocale === 'hi' ? 'ई-कोर्ट्स खोज' : 'eCourts', icon: Search },
    { path: '/notice-generator', label: currentLocale === 'mr' ? 'नोटीस जनरेटर' : currentLocale === 'hi' ? 'नोटिस जनरेटर' : 'Legal Notices', icon: FileCheck },
    { path: '/judgments', label: currentLocale === 'mr' ? 'न्यायालयीन निकाल' : currentLocale === 'hi' ? 'अदालती फैसले' : 'Judgments', icon: BookMarked },
    { path: '/ai-assistant', label: currentLocale === 'mr' ? 'AI असिस्टंट' : currentLocale === 'hi' ? 'एआई सहायक' : 'AI Assistant', icon: Bot, isHighlighted: true },
    { path: '/chat-list', label: currentLocale === 'mr' ? 'चॅट' : currentLocale === 'hi' ? 'चैट' : 'Chat', icon: MessageSquare },
    { path: '/legal-news', label: currentLocale === 'mr' ? 'बातम्या आणि शिक्षण' : currentLocale === 'hi' ? 'समाचार व शिक्षा' : 'News & Edu', icon: Newspaper },
    { path: '/payments', label: currentLocale === 'mr' ? 'पेमेंट्स' : currentLocale === 'hi' ? 'भुगतान' : 'Payments', icon: CreditCard },
    { path: '/admin-cms', label: currentLocale === 'mr' ? 'ॲडमिन CMS' : currentLocale === 'hi' ? 'एडमिन CMS' : 'Admin CMS', icon: Shield },
  ];

  const isLegalActive = [
    '/legal-hub',
    '/constitution',
    '/acts-browser',
    '/act-detail',
    '/section-detail',
    '/state-laws',
    '/temporal-law-finder',
    '/legal-forms'
  ].some(p => location.pathname.startsWith(p));

  return (
    <header
      style={{
        backgroundColor: 'var(--primary-navy)',
        borderBottom: '1px solid var(--border-gold)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 4px 24px rgba(2, 12, 27, 0.45)',
      }}
    >
      {/* Top Header Row */}
      <div
        style={{
          borderBottom: '1px solid rgba(212, 175, 55, 0.15)',
          padding: '10px 20px',
        }}
      >
        <div
          style={{
            maxWidth: '1360px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          {/* Brand Left */}
          <Link
            to="/dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              textDecoration: 'none',
            }}
          >
            <NyaySetuEmblem size={42} showHalo={false} />
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span
                  className="font-brand"
                  style={{
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    letterSpacing: '1.8px',
                  }}
                >
                  NYAYSETU
                </span>
                <span
                  className="font-devanagari"
                  style={{
                    fontSize: '15px',
                    fontWeight: 700,
                    color: 'var(--champagne-gold)',
                  }}
                >
                  न्यायसेतू
                </span>
              </div>
              <p
                style={{
                  fontSize: '10.5px',
                  color: 'var(--champagne-gold-light)',
                  opacity: 0.85,
                  fontWeight: 500,
                  letterSpacing: '0.3px',
                  margin: 0,
                  lineHeight: 1.2,
                }}
              >
                {t('tagline') || 'Justice for All, One Platform'}
              </p>
            </div>
          </Link>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Language Selector */}
            <LanguageSelectorPill variant="dark" />

            {/* Role Badge & Quick Switch */}
            {isAuthenticated && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(212, 175, 55, 0.12)',
                  border: '1px solid rgba(212, 175, 55, 0.35)',
                }}
              >
                <Scale size={14} color="var(--champagne-gold)" />
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: 'var(--champagne-gold-light)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {user?.role || 'CITIZEN'}
                </span>
              </div>
            )}

            {/* Notifications Shortcut */}
            <Link
              to="/notifications"
              title="Notifications"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                color: 'rgba(255,255,255,0.85)',
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                textDecoration: 'none',
              }}
            >
              <Bell size={16} />
            </Link>

            {/* Profile & Settings Shortcuts */}
            <Link
              to="/profile"
              title="Profile"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                color: 'rgba(255,255,255,0.85)',
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                textDecoration: 'none',
              }}
            >
              <Settings size={16} />
            </Link>

            {/* Logout / Login button */}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                title="Logout"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(185, 28, 28, 0.15)',
                  border: '1px solid rgba(185, 28, 28, 0.35)',
                  color: '#FF8A8A',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <LogOut size={13} />
                <span>{currentLocale === 'mr' ? 'बाहेर पडा' : currentLocale === 'hi' ? 'लॉगआउट' : 'Logout'}</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="btn btn-outline-gold"
                style={{ padding: '6px 14px', fontSize: '12px' }}
              >
                {t('loginTitle') || 'Login'}
              </Link>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                backgroundColor: 'rgba(212, 175, 55, 0.15)',
                border: '1px solid var(--border-gold)',
                color: 'var(--champagne-gold)',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
              className="mobile-nav-toggle"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar Links Row */}
      <nav
        className="header-nav-bar-desktop"
        style={{
          backgroundColor: 'rgba(10, 25, 47, 0.95)',
          padding: '4px 16px',
          overflowX: 'auto',
          whiteSpace: 'nowrap',
          scrollbarWidth: 'none',
        }}
      >
        <div
          style={{
            maxWidth: '1360px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {navItems.map((item, idx) => {
            const Icon = item.icon;

            if (item.isDropdown) {
              return (
                <div
                  key={idx}
                  style={{ position: 'relative', display: 'inline-block' }}
                  onMouseEnter={() => setKnowledgeDropdownOpen(true)}
                  onMouseLeave={() => setKnowledgeDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setKnowledgeDropdownOpen(!knowledgeDropdownOpen)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 11px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: isLegalActive
                        ? '1px solid var(--border-gold)'
                        : '1px solid transparent',
                      backgroundColor: isLegalActive
                        ? 'rgba(212, 175, 55, 0.18)'
                        : 'transparent',
                      color: isLegalActive ? 'var(--champagne-gold-light)' : 'rgba(255, 255, 255, 0.85)',
                      transition: 'all 0.15s ease-in-out',
                    }}
                  >
                    <Icon size={14} color={isLegalActive ? 'var(--champagne-gold)' : 'currentColor'} />
                    <span>{item.label}</span>
                    <ChevronDown size={12} />
                  </button>

                  {/* Dropdown Menu */}
                  {knowledgeDropdownOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        backgroundColor: 'var(--primary-navy-dark)',
                        border: '1px solid var(--border-gold)',
                        borderRadius: '10px',
                        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
                        padding: '6px 0',
                        minWidth: '220px',
                        zIndex: 100,
                      }}
                    >
                      {item.children.map((child, cIdx) => (
                        <NavLink
                          key={cIdx}
                          to={child.path}
                          onClick={() => setKnowledgeDropdownOpen(false)}
                          style={({ isActive }) => ({
                            display: 'block',
                            padding: '8px 16px',
                            fontSize: '12px',
                            fontWeight: isActive ? 700 : 500,
                            color: isActive ? 'var(--champagne-gold)' : 'rgba(255, 255, 255, 0.9)',
                            backgroundColor: isActive ? 'rgba(212, 175, 55, 0.12)' : 'transparent',
                            textDecoration: 'none',
                            transition: 'all 0.15s',
                          })}
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={idx}
                to={item.path}
                style={({ isActive }) => ({
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 11px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: isActive ? 700 : 500,
                  textDecoration: 'none',
                  color: isActive
                    ? 'var(--champagne-gold-light)'
                    : item.isHighlighted
                    ? 'var(--champagne-gold)'
                    : 'rgba(255, 255, 255, 0.85)',
                  backgroundColor: isActive
                    ? 'rgba(212, 175, 55, 0.18)'
                    : item.isHighlighted
                    ? 'rgba(212, 175, 55, 0.1)'
                    : 'transparent',
                  border: isActive
                    ? '1px solid var(--border-gold)'
                    : item.isHighlighted
                    ? '1px dashed rgba(212, 175, 55, 0.4)'
                    : '1px solid transparent',
                  transition: 'all 0.15s ease-in-out',
                })}
              >
                <Icon size={14} color="currentColor" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Mobile Slide-out Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: 'var(--primary-navy-dark)',
            borderTop: '1px solid var(--border-gold)',
            padding: '16px',
            maxHeight: '75vh',
            overflowY: 'auto',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '8px' }}>
            {navItems.map((item, idx) => {
              if (item.isDropdown) {
                return (
                  <div key={idx} style={{ gridColumn: '1 / -1', marginTop: '6px' }}>
                    <div
                      style={{
                        fontSize: '11px',
                        color: 'var(--champagne-gold)',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '4px 8px',
                      }}
                    >
                      {item.label}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '6px', marginTop: '4px' }}>
                      {item.children.map((child, cIdx) => (
                        <NavLink
                          key={cIdx}
                          to={child.path}
                          onClick={() => setMobileMenuOpen(false)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(255,255,255,0.05)',
                            color: '#FFFFFF',
                            fontSize: '12px',
                            textDecoration: 'none',
                          }}
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                );
              }

              const Icon = item.icon;
              return (
                <NavLink
                  key={idx}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    backgroundColor: isActive ? 'rgba(212, 175, 55, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    color: isActive ? 'var(--champagne-gold-light)' : '#FFFFFF',
                    border: isActive ? '1px solid var(--champagne-gold)' : '1px solid transparent',
                    fontSize: '12px',
                    fontWeight: 600,
                    textDecoration: 'none',
                  })}
                >
                  <Icon size={15} color="currentColor" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
