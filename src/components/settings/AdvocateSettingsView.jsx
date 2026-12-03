import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  User,
  ShieldCheck,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Globe,
  Check,
  Bell,
  Scale,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../localization/LanguageContext';
import '../../styles/AdvocateSettings.css';

export default function AdvocateSettingsView({
  onBackToDashboard,
  onOpenTermsModal = () => {},
  showToast = () => {},
}) {
  const { currentLocale, setLanguage, t } = useLanguage();
  const { user, updateUserProfile, changePassword } = useAuth();

  // Active advocate identifier
  const uid = user?.id || user?.uid || 'usr_adv_1';
  const email = user?.email || 'rajeshwar.rao@nyaysetu.in';

  // Section 2: Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Section 4: Notification Settings (Only 3 essential reminders)
  const [notificationPrefs, setNotificationPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem(`nyaysetu_adv_notif_prefs_${uid}`);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return {
      hearingAlerts: true,
      clientChatMessages: true,
      consultationInquiries: true,
    };
  });

  // Section 5: Consultation Preferences (Availability & Fees)
  const [practiceSettings, setPracticeSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(`nyaysetu_adv_practice_prefs_${uid}`);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return {
      acceptingConsultations: true,
      audioConsultationFee: '1500',
      inPersonConsultationFee: '3500',
    };
  });

  // Fetch saved settings from Firebase on mount
  useEffect(() => {
    if (!db || !uid) return;
    let isMounted = true;

    const fetchSettings = async () => {
      try {
        let snap = await getDoc(doc(db, 'users', uid));
        if (!snap.exists() && email) {
          snap = await getDoc(doc(db, 'users', email.toLowerCase()));
        }
        if (snap.exists() && isMounted) {
          const data = snap.data();
          if (data.notificationPrefs) {
            setNotificationPrefs((prev) => ({
              ...prev,
              hearingAlerts: data.notificationPrefs.hearingAlerts ?? data.notificationPrefs.courtHearingReminders ?? prev.hearingAlerts,
              clientChatMessages: data.notificationPrefs.clientChatMessages ?? data.notificationPrefs.clientMessages ?? prev.clientChatMessages,
              consultationInquiries: data.notificationPrefs.consultationInquiries ?? data.notificationPrefs.consultationRequests ?? prev.consultationInquiries,
            }));
            try {
              localStorage.setItem(`nyaysetu_adv_notif_prefs_${uid}`, JSON.stringify(data.notificationPrefs));
            } catch (_) {}
          }
          if (data.practiceSettings) {
            setPracticeSettings((prev) => ({
              ...prev,
              acceptingConsultations: data.practiceSettings.acceptingConsultations ?? prev.acceptingConsultations,
              audioConsultationFee: data.practiceSettings.audioConsultationFee || prev.audioConsultationFee || '1500',
              inPersonConsultationFee: data.practiceSettings.inPersonConsultationFee || prev.inPersonConsultationFee || '3500',
            }));
            try {
              localStorage.setItem(`nyaysetu_adv_practice_prefs_${uid}`, JSON.stringify(data.practiceSettings));
            } catch (_) {}
          }
        }
      } catch (err) {
        console.warn('Firestore settings fetch note:', err.message);
      }
    };

    fetchSettings();
    return () => {
      isMounted = false;
    };
  }, [uid, email]);

  // Handle Notification Toggle
  const handleToggleNotification = async (key) => {
    const updated = {
      ...notificationPrefs,
      [key]: !notificationPrefs[key],
    };
    setNotificationPrefs(updated);

    try {
      localStorage.setItem(`nyaysetu_adv_notif_prefs_${uid}`, JSON.stringify(updated));
    } catch (_) {}

    if (db && uid) {
      try {
        await setDoc(doc(db, 'users', uid), { notificationPrefs: updated }, { merge: true });
        if (email) {
          await setDoc(doc(db, 'users', email.toLowerCase()), { notificationPrefs: updated }, { merge: true });
        }
      } catch (err) {
        console.warn('Firestore save notification note:', err.message);
      }
    }
    showToast('🔔 Notification settings updated!');
  };

  // Handle Practice Settings Toggle / Fee Change
  const handlePracticeChange = async (key, value) => {
    const updated = {
      ...practiceSettings,
      [key]: value !== undefined ? value : !practiceSettings[key],
    };
    setPracticeSettings(updated);

    try {
      localStorage.setItem(`nyaysetu_adv_practice_prefs_${uid}`, JSON.stringify(updated));
    } catch (_) {}

    if (db && uid) {
      try {
        await setDoc(doc(db, 'users', uid), { practiceSettings: updated }, { merge: true });
        if (email) {
          await setDoc(doc(db, 'users', email.toLowerCase()), { practiceSettings: updated }, { merge: true });
        }
      } catch (err) {
        console.warn('Firestore save practice note:', err.message);
      }
    }
    showToast('⚖️ Consultation preferences updated!');
  };

  // Handle Password Change Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword.length < 6) {
      setPasswordError(
        currentLocale === 'mr'
          ? 'पासवर्ड किमान ६ अक्षरांचा असावा.'
          : currentLocale === 'hi'
          ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
          : 'Password must be at least 6 characters long.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        currentLocale === 'mr'
          ? 'नवीन पासवर्ड आणि पुष्टीकरण पासवर्ड जुळत नाहीत.'
          : currentLocale === 'hi'
          ? 'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'
          : 'New password and confirmation do not match.'
      );
      return;
    }

    if (user?.password && currentPassword && user.password !== currentPassword) {
      setPasswordError(
        currentLocale === 'mr'
          ? 'सध्याचा पासवर्ड चुकीचा आहे.'
          : currentLocale === 'hi'
          ? 'वर्तमान पासवर्ड गलत है।'
          : 'Current password is incorrect.'
      );
      return;
    }

    setIsChangingPassword(true);

    try {
      // 1. Save to Firebase
      if (db && uid) {
        await setDoc(doc(db, 'users', uid), { password: newPassword }, { merge: true });
        if (email) {
          await setDoc(doc(db, 'users', email.toLowerCase()), { password: newPassword }, { merge: true });
        }
      }

      // 2. Update AuthContext & localStorage
      if (updateUserProfile) {
        await updateUserProfile({ password: newPassword });
      } else if (changePassword) {
        await changePassword(currentPassword, newPassword);
      }

      setPasswordSuccess(
        currentLocale === 'mr'
          ? 'पासवर्ड यशस्वीरीत्या अद्ययावत केला गेला!'
          : currentLocale === 'hi'
          ? 'पासवर्ड सफलतापूर्वक अपडेट किया गया!'
          : 'Password updated and secured successfully!'
      );
      showToast('🔑 Password updated successfully!');

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="adv-settings-page">
      {/* 1. Subview Header Strip */}
      <div className="adv-settings-header">
        <div className="adv-settings-header-left">
          {onBackToDashboard && (
            <button
              type="button"
              className="adv-settings-back-btn"
              onClick={onBackToDashboard}
              title="Back to Dashboard"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <h1 className="adv-settings-title">
            {currentLocale === 'mr'
              ? 'वकील सेटिंग्ज'
              : currentLocale === 'hi'
              ? 'अधिवक्ता सेटिंग्स'
              : 'Advocate Settings'}
          </h1>
        </div>

        <div className="adv-active-badge">
          <span className="adv-active-dot" />
          <span>
            {currentLocale === 'mr'
              ? 'सक्रिय वकील खाते'
              : currentLocale === 'hi'
              ? 'सक्रिय अधिवक्ता खाता'
              : 'Active Advocate Account'}
          </span>
        </div>
      </div>

      {/* Main Stack: Exactly 5 Essential Sections */}
      <div className="adv-settings-stack">
        {/* ===================================================================== */}
        {/* SECTION 1: ACCOUNT INFORMATION (Read-only verified details)          */}
        {/* ===================================================================== */}
        <div className="adv-settings-card">
          <div className="adv-card-header">
            <div className="adv-card-icon-badge">
              <User size={19} />
            </div>
            <h2 className="adv-card-title">
              {currentLocale === 'mr'
                ? 'खाते माहिती'
                : currentLocale === 'hi'
                ? 'खाता विवरण'
                : 'Account Information'}
            </h2>
          </div>

          <div className="adv-info-grid">
            {/* Full Name */}
            <div className="adv-info-box">
              <div className="adv-info-label-row">
                <span className="adv-info-label">
                  {currentLocale === 'mr' ? 'पूर्ण नाव' : currentLocale === 'hi' ? 'पूरा नाम' : 'Full Name'}
                </span>
                <span className="adv-readonly-pill">
                  <ShieldCheck size={11} />
                  {currentLocale === 'mr' ? 'पडताळणीकृत' : currentLocale === 'hi' ? 'सत्यापित' : 'Verified'}
                </span>
              </div>
              <div className="adv-info-value">
                {user?.name || 'Adv. Rajeshwar Rao'}
              </div>
            </div>

            {/* Bar Enrollment Number */}
            <div className="adv-info-box">
              <div className="adv-info-label-row">
                <span className="adv-info-label">
                  {currentLocale === 'mr' ? 'बार नोंदणी क्रमांक' : currentLocale === 'hi' ? 'बार नामांकन संख्या' : 'Bar Enrollment Number'}
                </span>
                <span className="adv-readonly-pill">
                  <ShieldCheck size={11} />
                  {currentLocale === 'mr' ? 'पडताळणीकृत' : currentLocale === 'hi' ? 'सत्यापित' : 'Verified'}
                </span>
              </div>
              <div className="adv-info-value adv-enrollment-val">
                {user?.barRegistrationNumber || user?.barEnrolment || 'MAH/4829/2012'}
              </div>
            </div>

            {/* Official Email */}
            <div className="adv-info-box">
              <div className="adv-info-label-row">
                <span className="adv-info-label">
                  {currentLocale === 'mr' ? 'नोंदणीकृत ईमेल' : currentLocale === 'hi' ? 'पंजीकृत ईमेल' : 'Email'}
                </span>
                <span className="adv-readonly-pill">
                  <ShieldCheck size={11} />
                  {currentLocale === 'mr' ? 'पडताळणीकृत' : currentLocale === 'hi' ? 'सत्यापित' : 'Verified'}
                </span>
              </div>
              <div className="adv-info-value">
                {user?.email || 'rajeshwar.rao@nyaysetu.in'}
              </div>
            </div>

            {/* District & State */}
            <div className="adv-info-box">
              <div className="adv-info-label-row">
                <span className="adv-info-label">
                  {currentLocale === 'mr' ? 'जिल्हा व राज्य' : currentLocale === 'hi' ? 'जिला एवं राज्य' : 'District & State'}
                </span>
                <span className="adv-readonly-pill">
                  <ShieldCheck size={11} />
                  {currentLocale === 'mr' ? 'पडताळणीकृत' : currentLocale === 'hi' ? 'सत्यापित' : 'Verified'}
                </span>
              </div>
              <div className="adv-info-value">
                {user?.district || 'Mumbai'}, {user?.state || 'Maharashtra'}
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* SECTION 2: ACCOUNT SECURITY (Password Management)                     */}
        {/* ===================================================================== */}
        <div className="adv-settings-card">
          <div className="adv-card-header">
            <div className="adv-card-icon-badge">
              <Lock size={19} />
            </div>
            <h2 className="adv-card-title">
              {currentLocale === 'mr'
                ? 'खाते सुरक्षा'
                : currentLocale === 'hi'
                ? 'खाता सुरक्षा'
                : 'Account Security'}
            </h2>
          </div>

          {passwordError && (
            <div className="adv-alert-banner adv-alert-error">
              <AlertCircle size={17} />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className="adv-alert-banner adv-alert-success">
              <CheckCircle2 size={17} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit}>
            <div className="adv-security-grid">
              {/* Current Password */}
              <div className="adv-field-group">
                <label className="adv-field-label">
                  {currentLocale === 'mr' ? 'सध्याचा पासवर्ड' : currentLocale === 'hi' ? 'वर्तमान पासवर्ड' : 'Current Password'}
                </label>
                <div className="adv-input-wrap">
                  <input
                    type={showCurrentPass ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder={
                      currentLocale === 'mr'
                        ? 'सध्याचा पासवर्ड टाका'
                        : currentLocale === 'hi'
                        ? 'वर्तमान पासवर्ड दर्ज करें'
                        : 'Enter current password'
                    }
                    className="adv-password-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    className="adv-eye-btn"
                    aria-label="Toggle password visibility"
                  >
                    {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="adv-field-group">
                <label className="adv-field-label">
                  {currentLocale === 'mr' ? 'नवीन पासवर्ड' : currentLocale === 'hi' ? 'नया पासवर्ड' : 'New Password'}
                  <span className="req-star">*</span>
                </label>
                <div className="adv-input-wrap">
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={
                      currentLocale === 'mr'
                        ? 'नवीन पासवर्ड टाका (किमान ६ अक्षरे)'
                        : currentLocale === 'hi'
                        ? 'नया पासवर्ड दर्ज करें (कम से कम 6 अक्षर)'
                        : 'Enter new password (min 6 characters)'
                    }
                    className="adv-password-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="adv-eye-btn"
                    aria-label="Toggle password visibility"
                  >
                    {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="adv-field-group">
                <label className="adv-field-label">
                  {currentLocale === 'mr' ? 'नवीन पासवर्ड पुष्टी करा' : currentLocale === 'hi' ? 'नए पासवर्ड की पुष्टि करें' : 'Confirm Password'}
                  <span className="req-star">*</span>
                </label>
                <div className="adv-input-wrap">
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={
                      currentLocale === 'mr'
                        ? 'पुन्हा नवीन पासवर्ड टाका'
                        : currentLocale === 'hi'
                        ? 'नया पासवर्ड फिर से दर्ज करें'
                        : 'Confirm new password'
                    }
                    className="adv-password-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="adv-eye-btn"
                    aria-label="Toggle password visibility"
                  >
                    {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="adv-update-pwd-btn"
            >
              <KeyRound size={16} />
              <span>
                {isChangingPassword
                  ? (currentLocale === 'mr' ? 'अपडेट होत आहे...' : currentLocale === 'hi' ? 'अपडेट हो रहा है...' : 'Updating Password...')
                  : (currentLocale === 'mr' ? 'पासवर्ड अपडेट करा' : currentLocale === 'hi' ? 'पासवर्ड अपडेट करें' : 'Update Password')}
              </span>
            </button>
          </form>
        </div>

        {/* ===================================================================== */}
        {/* SECTION 3: LANGUAGE PREFERENCES (English, Marathi, Hindi)              */}
        {/* ===================================================================== */}
        <div className="adv-settings-card">
          <div className="adv-card-header">
            <div className="adv-card-icon-badge">
              <Globe size={19} />
            </div>
            <h2 className="adv-card-title">
              {currentLocale === 'mr'
                ? 'भाषा प्राधान्ये'
                : currentLocale === 'hi'
                ? 'भाषा प्राथमिकताएं'
                : 'Language Preferences'}
            </h2>
          </div>

          <div className="adv-lang-grid">
            {[
              { code: 'en', title: 'English', char: 'A' },
              { code: 'mr', title: 'मराठी', char: 'म' },
              { code: 'hi', title: 'हिंदी', char: 'अ' },
            ].map((lang) => {
              const isSelected = currentLocale === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code);
                    showToast(`🌐 Language set to ${lang.title}`);
                  }}
                  className={`adv-lang-btn ${isSelected ? 'adv-lang-active' : ''}`}
                >
                  <div className="adv-lang-left">
                    <div className="adv-lang-badge">
                      {lang.char}
                    </div>
                    <span className="adv-lang-name">
                      {lang.title}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="adv-lang-check">
                      <Check size={14} strokeWidth={3} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* SECTION 4: NOTIFICATION SETTINGS (3 essential reminders only)          */}
        {/* ===================================================================== */}
        <div className="adv-settings-card">
          <div className="adv-card-header">
            <div className="adv-card-icon-badge">
              <Bell size={19} />
            </div>
            <h2 className="adv-card-title">
              {currentLocale === 'mr'
                ? 'सूचना सेटिंग्ज'
                : currentLocale === 'hi'
                ? 'अधिसूचना सेटिंग्स'
                : 'Notification Settings'}
            </h2>
          </div>

          <div className="adv-notif-stack">
            {[
              {
                key: 'hearingAlerts',
                title:
                  currentLocale === 'mr'
                    ? 'न्यायालयीन सुनावणी स्मरणपत्रे'
                    : currentLocale === 'hi'
                    ? 'न्यायालय सुनवाई स्मरणपत्र'
                    : 'Court Hearing Reminders',
              },
              {
                key: 'clientChatMessages',
                title:
                  currentLocale === 'mr'
                    ? 'पक्षकार संदेश'
                    : currentLocale === 'hi'
                    ? 'मुवक्किल संदेश'
                    : 'Client Messages',
              },
              {
                key: 'consultationInquiries',
                title:
                  currentLocale === 'mr'
                    ? 'सल्लामसलत विनंत्या'
                    : currentLocale === 'hi'
                    ? 'परामर्श अनुरोध'
                    : 'Consultation Requests',
              },
            ].map((item) => (
              <div key={item.key} className="adv-notif-row">
                <span className="adv-notif-label">
                  {item.title}
                </span>

                <label className="adv-switch-label">
                  <input
                    type="checkbox"
                    className="adv-switch-input"
                    checked={Boolean(notificationPrefs[item.key])}
                    onChange={() => handleToggleNotification(item.key)}
                  />
                  <span className="adv-switch-slider" />
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* ===================================================================== */}
        {/* SECTION 5: CONSULTATION PREFERENCES (Availability & Fees)             */}
        {/* ===================================================================== */}
        <div className="adv-settings-card">
          <div className="adv-card-header">
            <div className="adv-card-icon-badge">
              <Scale size={19} />
            </div>
            <h2 className="adv-card-title">
              {currentLocale === 'mr'
                ? 'सल्लामसलत प्राधान्ये'
                : currentLocale === 'hi'
                ? 'परामर्श प्राथमिकताएं'
                : 'Consultation Preferences'}
            </h2>
          </div>

          {/* Accepting New Consultations ON/OFF */}
          <div className="adv-consult-avail-row">
            <div className="adv-consult-avail-left">
              <span className="adv-consult-avail-title">
                {currentLocale === 'mr'
                  ? 'नवीन सल्लामसलत स्वीकारणे'
                  : currentLocale === 'hi'
                  ? 'नए परामर्श स्वीकार करना'
                  : 'Accepting New Consultations'}
              </span>
              <span
                className={`adv-status-tag ${
                  practiceSettings.acceptingConsultations ? 'tag-on' : 'tag-off'
                }`}
              >
                {practiceSettings.acceptingConsultations ? 'ON' : 'OFF'}
              </span>
            </div>

            <label className="adv-switch-label">
              <input
                type="checkbox"
                className="adv-switch-input"
                checked={Boolean(practiceSettings.acceptingConsultations)}
                onChange={() => handlePracticeChange('acceptingConsultations')}
              />
              <span className="adv-switch-slider slider-green" />
            </label>
          </div>

          {/* Fees Grid: Audio Call Fees & In-Person Consultation Fees */}
          <div className="adv-fees-grid">
            {/* Audio Call Fees */}
            <div className="adv-fee-card">
              <label className="adv-fee-card-label">
                {currentLocale === 'mr'
                  ? 'ऑडिओ कॉल फी'
                  : currentLocale === 'hi'
                  ? 'ऑडियो कॉल शुल्क'
                  : 'Audio Call Fees'}
              </label>
              <div className="adv-fee-input-wrap">
                <span className="adv-fee-currency">₹</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={practiceSettings.audioConsultationFee || ''}
                  onChange={(e) => {
                    const cleanVal = e.target.value.replace(/[^0-9]/g, '');
                    handlePracticeChange('audioConsultationFee', cleanVal);
                  }}
                  placeholder="1,500"
                  className="adv-fee-input"
                />
              </div>
              <span className="adv-fee-helper">
                {currentLocale === 'mr'
                  ? 'ऑनलाइन सल्लामसलत बुक करताना पक्षकारांना दर्शविले जाईल'
                  : currentLocale === 'hi'
                  ? 'ऑनलाइन परामर्श बुकिंग के समय मुवक्किल को दिखाया जाएगा'
                  : 'Displayed to clients during online consultation booking'}
              </span>
            </div>

            {/* In-Person Consultation Fees */}
            <div className="adv-fee-card">
              <label className="adv-fee-card-label">
                {currentLocale === 'mr'
                  ? 'प्रत्यक्ष सल्लामसलत फी'
                  : currentLocale === 'hi'
                  ? 'व्यक्तिगत परामर्श शुल्क'
                  : 'In-Person Consultation Fees'}
              </label>
              <div className="adv-fee-input-wrap">
                <span className="adv-fee-currency">₹</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={practiceSettings.inPersonConsultationFee || ''}
                  onChange={(e) => {
                    const cleanVal = e.target.value.replace(/[^0-9]/g, '');
                    handlePracticeChange('inPersonConsultationFee', cleanVal);
                  }}
                  placeholder="3,500"
                  className="adv-fee-input"
                />
              </div>
              <span className="adv-fee-helper">
                {currentLocale === 'mr'
                  ? 'कार्यालयीन भेटीदरम्यान लागू होणारे मानक शुल्क'
                  : currentLocale === 'hi'
                  ? 'कार्यालयीन भेंट के दौरान लागू होने वाला मानक शुल्क'
                  : 'Standard fee applied for in-office chamber consultations'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
