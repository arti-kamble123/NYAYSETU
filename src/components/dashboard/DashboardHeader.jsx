import React, { useState, useRef, useEffect } from 'react';
import {
  Scale,
  Bell,
  Search,
  User,
  Menu,
  Building2,
  PlusCircle,
  Phone,
  Globe,
  ChevronDown,
  LogOut,
  RotateCcw,
  Sparkles,
  CloudUpload,
  Shield,
  Briefcase,
  Check,
  X,
  Settings,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../localization/LanguageContext';
import { AppConstants } from '../../utils/constants';

export default function DashboardHeader({
  onOpenMobileMenu,
  unreadNotificationsCount = 0,
  onOpenNotifications,
  isOnline = true,
  onToggleOnline,
  onAddCase,
  onProfileClick,
  user,
  onLogout,
  onSwitchRole,
  onResetFlow,
  selectedMenu = 'dashboard',
  onUploadDoc,
  onBack,
}) {
  const { user: authUser, selectRole } = useAuth();
  const { currentLocale, t } = useLanguage();
  const activeUser = user || authUser;
  const activeRole = activeUser?.role || AppConstants.roleAdvocate;

  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState(activeRole);

  useEffect(() => {
    if (activeUser?.role) {
      setSelectedPersona(activeUser.role);
    }
  }, [activeUser?.role]);

  // Handle escape key to close modal
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && showPersonaModal) {
        setShowPersonaModal(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPersonaModal]);

  const personaOptions = [
    {
      id: AppConstants.roleAdvocate,
      title: 'Advocate / Legal Counsel',
      desc: 'Manage court dockets, cause lists, client briefs, and...',
      icon: Briefcase,
    },
    {
      id: AppConstants.roleClient,
      title: 'Client / Litigant',
      desc: 'Track case progress, hearing dates, attorney chats,...',
      icon: User,
    },
    {
      id: AppConstants.roleCitizen,
      title: 'Citizen / Public',
      desc: 'Free legal aid, Know Your Rights, AI legal guidance, and...',
      icon: Scale,
    },
  ];

  const handleSelectPersona = async (roleId) => {
    setSelectedPersona(roleId);
    if (selectRole) {
      await selectRole(roleId);
    }
    setTimeout(() => {
      setShowPersonaModal(false);
    }, 250);
  };

  const userName = activeUser?.name || (
    activeRole === AppConstants.roleAdvocate
      ? 'Adv. Rajeshwar Rao'
      : activeRole === AppConstants.roleClient
      ? 'Client Rajeshwar Rao'
      : 'Citizen Rajeshwar Rao'
  );

  const initials = userName
    .replace(/^(Adv\.|Mr\.|Mrs\.|Dr\.)\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'RR';
  return (
    <header className={`nyaysetu-dashboard-header ${selectedMenu?.startsWith('docs') ? 'docs-vault-header-active' : ''} ${(selectedMenu?.startsWith('calendar') || selectedMenu === 'consultation') ? 'calendar-header-active' : ''} ${selectedMenu?.startsWith('profile') ? 'profile-header-active' : ''}`}>
      {/* Dedicated Mobile Header for Encrypted Legal Vault (Exact match to screenshot 1 & 2) */}
      {selectedMenu?.startsWith('docs') && (
        <div className="mobile-vault-topbar">
          <span className="mobile-vault-title-text">Encrypted Legal Vault</span>
          <button
            type="button"
            className="mobile-vault-cloud-btn"
            onClick={onUploadDoc}
            title="Upload Document to Encrypted Vault"
            aria-label="Upload document to encrypted vault"
          >
            <CloudUpload size={24} color="#D4AF37" />
          </button>
        </div>
      )}

      {/* Dedicated Mobile Header for Appointments & Consultations (Exact match to screenshot) */}
      {(selectedMenu?.startsWith('calendar') || selectedMenu === 'consultation') && (
        <div className="mobile-calendar-topbar">
          <button
            type="button"
            className="mobile-back-arrow-btn"
            onClick={onBack}
            aria-label="Back to Dashboard"
          >
            <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2.4} />
          </button>
          <span className="mobile-calendar-title-text">Appointments &amp; Consultations</span>
        </div>
      )}

      {/* Dedicated Mobile Header for Profile (Exact match to screenshot 1) */}
      {selectedMenu?.startsWith('profile') && (
        <div className="mobile-profile-topbar">
          <span className="mobile-profile-title-text">Profile</span>
          <button
            type="button"
            className="mobile-profile-settings-btn"
            onClick={() => {
              if (onOpenNotifications) onOpenNotifications();
            }}
            title="Settings & Preferences"
            aria-label="Profile Settings"
          >
            <Settings size={22} color="#D4AF37" />
          </button>
        </div>
      )}

      {/* Left: Mobile hamburger (mobile) / Portal Title or Breadcrumb (Desktop) */}
      <div className="header-left">
        <button
          type="button"
          className="header-mobile-toggle"
          onClick={onOpenMobileMenu}
          aria-label="Open Navigation Menu"
        >
          <Menu size={22} color="#FFFFFF" />
        </button>

        {/* Mobile Brand View (Shown on screens < 768px) */}
        <div className="header-brand-group mobile-only-brand">
          <div className="header-brand-emblem">
            <Scale size={18} color="#D4AF37" />
          </div>
          <div className="header-title-row">
            <span className="header-title-latin">NYAYSETU</span>
            <span className="header-title-devanagari">न्यायसेतू</span>
          </div>
        </div>

        {/* Desktop Portal View (Shown on screens >= 768px) */}
        <div className="desktop-header-title-area">
          <div className="desktop-portal-badge-row">
            <span className="desktop-portal-badge">ADVOCATE PRACTICE PORTAL</span>
          </div>
          <span className="desktop-portal-court">High Court of Judicature at Bombay</span>
        </div>
      </div>

      {/* Center: Quick Search Bar (Desktop) */}
      <div className="header-search-bar">
        <Search size={17} color="#94A3B8" />
        <input
          type="text"
          placeholder="Search Cases, Documents..."
          aria-label="Search cases"
        />
      </div>

      {/* Right: Actions, Notifications & Advocate Profile */}
      <div className="header-right">
        {/* National Legal Aid Helpline 15100 (Screenshot 2 Match) */}
        <a
          href="tel:15100"
          className="header-helpline-pill"
          title="NALSA Tele-Law Free Legal Aid: 15100"
        >
          <span className="helpline-icon-dot">
            <Phone size={12} strokeWidth={2.4} />
          </span>
          <span className="helpline-text">{t('helpline', '15100')}</span>
        </a>

        {/* Language Selector Pill (Screenshot 2 Match) */}
        <div className="header-lang-pill" title={t('changeAppLanguage', 'Change App Language')}>
          <Globe size={15} color="#D4AF37" />
          <span>{currentLocale === 'mr' ? 'मराठी' : currentLocale === 'hi' ? 'हिंदी' : 'EN'}</span>
        </div>

        {/* Notification Bell */}
        <button
          type="button"
          className="header-notification-btn"
          onClick={onOpenNotifications}
          aria-label="View notifications"
        >
          <Bell size={19} color="#FFFFFF" />
          {unreadNotificationsCount > 0 && (
            <span className="notification-badge-count">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* Profile Chip (Clicking opens Switch Ecosystem Persona Form - Matches Screenshot 1 & 2) */}
        <div>
          <div
            className="header-profile-chip"
            onClick={() => setShowPersonaModal(true)}
            role="button"
            tabIndex={0}
            aria-expanded={showPersonaModal}
            aria-haspopup="dialog"
            title="Switch Ecosystem Persona"
          >
            <div className="header-avatar-ring">
              <span className="header-avatar-initials">{initials}</span>
              <span
                className={`avatar-online-dot ${
                  isOnline ? 'online' : 'offline'
                }`}
              />
            </div>
            <div className="header-profile-text">
              <span className="header-profile-name">{userName}</span>
            </div>
            <ChevronDown
              size={14}
              color="#94A3B8"
              className="header-profile-arrow"
              style={{
                transform: showPersonaModal ? 'rotate(180deg)' : 'none',
                transition: 'transform 0.2s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* Switch Ecosystem Persona Modal (Exact Match to Reference Screenshot 2) */}
      {showPersonaModal && (
        <div
          className="persona-modal-backdrop"
          onClick={() => setShowPersonaModal(false)}
        >
          <div
            className="persona-modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="persona-modal-title"
          >
            {/* Header: Shield Icon + Title + Close Button */}
            <div className="persona-modal-header">
              <div className="persona-modal-title-group">
                <Shield size={20} color="#D4AF37" strokeWidth={1.8} className="persona-shield-icon" />
                <h3 id="persona-modal-title" className="persona-modal-title">
                  Switch Ecosystem Persona
                </h3>
              </div>
              <button
                type="button"
                className="persona-modal-close-btn"
                onClick={() => setShowPersonaModal(false)}
                aria-label="Close dialog"
              >
                <X size={18} color="#94A3B8" />
              </button>
            </div>

            {/* Subtitle Description */}
            <p className="persona-modal-subtitle">
              NyaySetu seamlessly adapts features and workflows to each role in the legal system.
            </p>

            {/* Persona Options List */}
            <div className="persona-options-list">
              {personaOptions.map((opt) => {
                const isSelected = selectedPersona === opt.id;
                const IconComponent = opt.icon;

                return (
                  <div
                    key={opt.id}
                    className={`persona-option-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectPersona(opt.id)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className={`persona-icon-box ${isSelected ? 'selected' : ''}`}>
                      <IconComponent size={20} strokeWidth={1.9} />
                    </div>

                    <div className="persona-info-content">
                      <div className="persona-item-title">{opt.title}</div>
                      <div className="persona-item-desc">{opt.desc}</div>
                    </div>

                    {isSelected && (
                      <div className="persona-check-indicator">
                        <Check size={18} color="#D4AF37" strokeWidth={2.4} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
