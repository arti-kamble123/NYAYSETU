import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import NyaySetuEmblem from '../../components/NyaySetuEmblem';
import GoldenScalesGraphic from '../../components/GoldenScalesGraphic';
import LanguageSelectorPill from '../../components/LanguageSelectorPill';
import { useLanguage } from '../../localization/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { AppConstants } from '../../utils/constants';
import {
  sanitizeMobileInput,
  getMobileValidationError,
  blockNonNumericKeys,
} from '../../utils/validation';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  ArrowRight,
  User,
  Scale,
  Briefcase,
  Users,
  Shield,
  UserPlus,
  LogIn,
} from 'lucide-react';
import '../../styles/LoginScreen.css';

export default function LoginScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, currentLocale } = useLanguage();
  const {
    user,
    isAuthenticated,
    loginWithEmail,
    registerUser,
    selectRole,
    logout,
    resetFlow,
    isLoading,
    errorMessage,
  } = useAuth();

  const initialModeParam = searchParams.get('mode');
  const initialRoleParam = (searchParams.get('role') || '').toUpperCase();
  const validInitialRole = [
    AppConstants.roleAdvocate,
    AppConstants.roleClient,
    AppConstants.roleCitizen,
  ].includes(initialRoleParam)
    ? initialRoleParam
    : AppConstants.roleAdvocate;

  // Mode: 'login' | 'register'
  const [authMode, setAuthMode] = useState(
    initialModeParam === 'register' ? 'register' : 'login'
  );

  // Selected Role (Advocate, Client, Citizen)
  const [selectedRole, setSelectedRole] = useState(validInitialRole);

  // Sign in tabs: 'email' | 'mobile'
  const [activeTab, setActiveTab] = useState('email');
  const [mobileNumber, setMobileNumber] = useState('');
  const [mobileError, setMobileError] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailErrors, setEmailErrors] = useState({});
  const [authError, setAuthError] = useState('');

  // Register Form State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regShowPassword, setRegShowPassword] = useState(false);
  const [regMobile, setRegMobile] = useState('');
  const [regBarEnrolment, setRegBarEnrolment] = useState('');
  const [regCourts, setRegCourts] = useState('Bombay High Court, District Court');
  const [regOrganization, setRegOrganization] = useState('');
  const [regDistrict, setRegDistrict] = useState('Pune');
  const [regErrors, setRegErrors] = useState({});

  const handleMobileSubmit = (e) => {
    e.preventDefault();
    setMobileError('');

    const cleanMobile = sanitizeMobileInput(mobileNumber);
    const validationErr = getMobileValidationError(cleanMobile, currentLocale || 'en', true);
    if (validationErr) {
      setMobileError(validationErr);
      return;
    }

    navigate(`/otp-verification?mobile=${cleanMobile}`);
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!email || !email.includes('@')) {
      errors.email = t('validEmailRequired', 'Please enter a valid email address');
    }
    if (!password) {
      errors.password = t('passwordRequired', 'Please enter your password');
    }

    if (Object.keys(errors).length > 0) {
      setEmailErrors(errors);
      return;
    }

    setEmailErrors({});
    setAuthError('');

    const effectiveRole = email.trim().toLowerCase().includes('admin@nyaysetu')
      ? AppConstants.roleAdmin
      : selectedRole;
    const res = await loginWithEmail(email, password, effectiveRole);
    if (res && res.success) {
      navigate('/dashboard');
    } else {
      setAuthError(res?.error || errorMessage || t('loginFailed', 'Login failed. Please check your credentials.'));
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!regName.trim()) {
      errors.name = t('fullNameRequired', 'Full name is required');
    }
    if (!regEmail || !regEmail.includes('@')) {
      errors.email = t('validEmailRequired', 'Please enter a valid email address');
    }
    if (!regPassword || regPassword.length < 6) {
      errors.password = t('passwordMinLength', 'Password must be at least 6 characters');
    }
    if (regMobile) {
      const mobErr = getMobileValidationError(regMobile, currentLocale || 'en', false);
      if (mobErr) {
        errors.mobile = mobErr;
      }
    }

    if (Object.keys(errors).length > 0) {
      setRegErrors(errors);
      return;
    }

    setRegErrors({});
    setAuthError('');

    const res = await registerUser({
      name: regName,
      email: regEmail,
      password: regPassword,
      role: selectedRole,
      mobile: regMobile,
      barRegistrationNumber: regBarEnrolment,
      practiceCourts: regCourts.split(',').map((c) => c.trim()),
      organization: regOrganization,
      district: regDistrict,
      state: 'Maharashtra',
    });

    if (res && res.success) {
      navigate('/dashboard');
    } else {
      setAuthError(res?.error || errorMessage || t('registrationFailed', 'Registration failed.'));
    }
  };

  const handleGoogleSignIn = async () => {
    const res = await loginWithEmail(
      'advocate.nyaysetu@gmail.com',
      'googleAuth123',
      selectedRole || AppConstants.roleAdvocate
    );
    if (res && res.success) {
      navigate('/dashboard');
    }
  };

  const handleGuestEntry = async () => {
    const res = await loginWithEmail('aarav.deshmukh@gmail.com', 'password123', AppConstants.roleCitizen);
    navigate('/dashboard');
  };

  // Helper for role display name
  const getRoleDisplayName = (role) => {
    switch (role) {
      case AppConstants.roleAdvocate:
        return t('roleAdvocate', 'Advocate');
      case AppConstants.roleClient:
        return t('roleClient', 'Client');
      case AppConstants.roleCitizen:
        return t('roleCitizen', 'Citizen');
      case AppConstants.roleAdmin:
        return t('roleAdmin', 'Admin');
      default:
        return t('roleAdvocate', 'Advocate');
    }
  };

  return (
    <div className="nyaysetu-auth-page">
      {/* Top Header */}
      <header className="nyaysetu-auth-header">
        <Link to="/" className="nyaysetu-auth-brand-link">
          <NyaySetuEmblem size={34} showHalo={false} />
          <span className="nyaysetu-auth-brand-text">{t('appTitle', 'NYAYSETU')}</span>
        </Link>
        <LanguageSelectorPill variant="light" />
      </header>

      {/* Main Split-Card Auth Container */}
      <main className="nyaysetu-auth-main">
        <div className="nyaysetu-split-card">
          {/* ========================================================== */}
          {/* LEFT COLUMN: Deep Royal Navy & Gold Branding               */}
          {/* ========================================================== */}
          <div className="nyaysetu-left-banner">
            {/* Top Emblem & Brand */}
            <div className="nyaysetu-banner-top">
              <div className="nyaysetu-banner-emblem-wrap">
                <NyaySetuEmblem size={74} showHalo={true} />
              </div>
              <h1 className="nyaysetu-banner-title">{t('appTitle', 'NYAYSETU')}</h1>
              <p className="nyaysetu-banner-subtitle">{t('legalTechPlatform', 'Legal Technology Platform')}</p>
            </div>

            {/* Middle Slogan */}
            <div className="nyaysetu-banner-middle">
              <p className="nyaysetu-banner-slogan">
                {t('justiceSlogan', '“Justice Made Simple & Digital”')}
              </p>
            </div>

            {/* Bottom Golden Scales Vector Illustration */}
            <div className="nyaysetu-banner-bottom">
              <GoldenScalesGraphic className="nyaysetu-banner-scale-svg" />
            </div>
          </div>

          {/* ========================================================== */}
          {/* RIGHT COLUMN: Auth Form (Sign In / Create Account)         */}
          {/* ========================================================== */}
          <div className="nyaysetu-right-card">
            {/* Top Mode Toggle (Sign In vs Create Account) */}
            <div className="nyaysetu-mode-toggle">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`nyaysetu-mode-btn ${authMode === 'login' ? 'active' : ''}`}
              >
                <LogIn size={15} />
                <span>{t('signInTab', 'Sign In')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`nyaysetu-mode-btn ${authMode === 'register' ? 'active' : ''}`}
              >
                <UserPlus size={15} />
                <span>{t('createAccountTab', 'Create Account')}</span>
              </button>
            </div>

            {/* Active Session Warning if already signed in */}
            {isAuthenticated && (
              <div
                style={{
                  backgroundColor: 'rgba(212, 175, 55, 0.12)',
                  border: '1.5px solid #D4AF37',
                  borderRadius: '12px',
                  padding: '10px 14px',
                  marginBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12.5px',
                  color: '#0A192F',
                }}
              >
                <span>
                  {t('signedInAs', 'Signed in as')}{' '}
                  <strong>{user?.name || getRoleDisplayName(selectedRole)}</strong> (
                  {getRoleDisplayName(user?.role || selectedRole)})
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    style={{
                      padding: '5px 10px',
                      background: '#0A192F',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {t('dashboardBtn', 'Dashboard →')}
                  </button>
                  <button
                    type="button"
                    onClick={() => logout()}
                    style={{
                      padding: '5px 8px',
                      background: '#FFFFFF',
                      color: '#DC2626',
                      border: '1px solid #FCA5A5',
                      borderRadius: '6px',
                      fontSize: '11.5px',
                      cursor: 'pointer',
                    }}
                  >
                    {t('logoutBtn', 'Logout')}
                  </button>
                </div>
              </div>
            )}

            {/* Error Banner */}
            {(authError || mobileError) && (
              <div
                style={{
                  backgroundColor: 'rgba(185, 28, 28, 0.08)',
                  border: '1px solid rgba(185, 28, 28, 0.3)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  marginBottom: '16px',
                  color: '#DC2626',
                  fontSize: '12.5px',
                  fontWeight: 600,
                }}
              >
                ⚠️ {authError || mobileError}
              </div>
            )}

            {/* Role Selection Section with Divider */}
            <div className="nyaysetu-divider-label">
              <div className="nyaysetu-divider-line" />
              <span className="nyaysetu-divider-text">{t('selectYourRole', 'Select Your Role')}</span>
              <div className="nyaysetu-divider-line" />
            </div>

            <div className="nyaysetu-role-grid">
              {/* Advocate */}
              <button
                type="button"
                onClick={() => {
                  setSelectedRole(AppConstants.roleAdvocate);
                  if (email.includes('patil') || email.includes('deshmukh')) {
                    setEmail('rajeshwar.rao@nyaysetu.in');
                  }
                }}
                className={`nyaysetu-role-card ${selectedRole === AppConstants.roleAdvocate ? 'selected-advocate' : ''}`}
              >
                <Scale size={18} color={selectedRole === AppConstants.roleAdvocate ? '#B45309' : '#64748B'} />
                <span>{t('roleAdvocate', 'Advocate')}</span>
              </button>

              {/* Client */}
              <button
                type="button"
                onClick={() => {
                  setSelectedRole(AppConstants.roleClient);
                  if (email.includes('rao') || email.includes('deshmukh')) {
                    setEmail('sunil.patil@vardhaman.in');
                  }
                }}
                className={`nyaysetu-role-card ${selectedRole === AppConstants.roleClient ? 'selected-client' : ''}`}
              >
                <Users size={18} color={selectedRole === AppConstants.roleClient ? '#0284C7' : '#64748B'} />
                <span>{t('roleClient', 'Client')}</span>
              </button>

              {/* Citizen */}
              <button
                type="button"
                onClick={() => {
                  setSelectedRole(AppConstants.roleCitizen);
                  if (email.includes('rao') || email.includes('patil')) {
                    setEmail('aarav.deshmukh@gmail.com');
                  }
                }}
                className={`nyaysetu-role-card ${selectedRole === AppConstants.roleCitizen ? 'selected-citizen' : ''}`}
              >
                <User size={18} color={selectedRole === AppConstants.roleCitizen ? '#16A34A' : '#64748B'} />
                <span>{t('roleCitizen', 'Citizen')}</span>
              </button>
            </div>

            {/* ======================================================== */}
            {/* MODE 1: SIGN IN FORM                                    */}
            {/* ======================================================== */}
            {authMode === 'login' ? (
              <div>
                {/* Sub-toggle: Email & Password vs Mobile OTP */}
                <div className="nyaysetu-sub-toggle">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('email');
                      setAuthError('');
                    }}
                    className={`nyaysetu-sub-toggle-btn ${activeTab === 'email' ? 'active' : ''}`}
                  >
                    <Mail size={13} />
                    <span>{t('emailPasswordTab', 'Email & Password')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('mobile');
                      setAuthError('');
                    }}
                    className={`nyaysetu-sub-toggle-btn ${activeTab === 'mobile' ? 'active' : ''}`}
                  >
                    <Phone size={13} />
                    <span>{t('mobileOtpTab', 'Mobile OTP')}</span>
                  </button>
                </div>

                {activeTab === 'mobile' ? (
                  <form onSubmit={handleMobileSubmit}>
                    <div className="nyaysetu-input-group">
                      <div className="nyaysetu-input-icon">
                        <Phone size={17} />
                      </div>
                      <input
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={10}
                        value={mobileNumber}
                        onKeyDown={blockNonNumericKeys}
                        onChange={(e) => {
                          const cleaned = sanitizeMobileInput(e.target.value);
                          setMobileNumber(cleaned);
                          if (mobileError) setMobileError('');
                        }}
                        placeholder={t('enterMobilePlaceholder', 'Enter 10-digit Mobile Number (+91)')}
                        className="nyaysetu-input-box"
                        autoFocus
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="nyaysetu-primary-gold-btn"
                    >
                      {isLoading ? (
                        <div
                          className="animate-spin"
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            border: '2px solid rgba(10, 25, 47, 0.3)',
                            borderTopColor: '#0A192F',
                          }}
                        />
                      ) : (
                        <>
                          <span>{t('sendLoginOtpBtn', 'Send Login OTP →')}</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleEmailSubmit}>
                    {/* Email Input */}
                    <div className="nyaysetu-input-group">
                      <div className="nyaysetu-input-icon">
                        <Mail size={17} />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t('emailPlaceholder', 'Email Address *')}
                        className="nyaysetu-input-box"
                        required
                        autoFocus
                      />
                      {emailErrors.email && (
                        <div style={{ color: '#DC2626', fontSize: '11.5px', marginTop: '4px', fontWeight: 600 }}>
                          {emailErrors.email}
                        </div>
                      )}
                    </div>

                    {/* Password Input */}
                    <div className="nyaysetu-input-group">
                      <div className="nyaysetu-input-icon">
                        <Lock size={17} />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t('passwordPlaceholder', 'Password *')}
                        className="nyaysetu-input-box has-suffix"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="nyaysetu-input-suffix"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      {emailErrors.password && (
                        <div style={{ color: '#DC2626', fontSize: '11.5px', marginTop: '4px', fontWeight: 600 }}>
                          {emailErrors.password}
                        </div>
                      )}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="nyaysetu-primary-gold-btn"
                    >
                      {isLoading ? (
                        <div
                          className="animate-spin"
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '50%',
                            border: '2px solid rgba(10, 25, 47, 0.3)',
                            borderTopColor: '#0A192F',
                          }}
                        />
                      ) : (
                        <span>
                          {t('signInAndEnterRole', 'Sign In & Enter {role} Panel →', { role: getRoleDisplayName(selectedRole) })}
                        </span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* ======================================================== */
              /* MODE 2: CREATE ACCOUNT FORM                             */
              /* ======================================================== */
              <form onSubmit={handleRegisterSubmit}>
                {/* Full Name */}
                <div className="nyaysetu-input-group">
                  <div className="nyaysetu-input-icon">
                    <User size={17} />
                  </div>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder={t('fullNamePlaceholder', 'Full Name *')}
                    className="nyaysetu-input-box"
                    required
                    autoFocus
                  />
                  {regErrors.name && (
                    <div style={{ color: '#DC2626', fontSize: '11.5px', marginTop: '4px', fontWeight: 600 }}>
                      {regErrors.name}
                    </div>
                  )}
                </div>

                {/* Email Address */}
                <div className="nyaysetu-input-group">
                  <div className="nyaysetu-input-icon">
                    <Mail size={17} />
                  </div>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={t('emailPlaceholder', 'Email Address *')}
                    className="nyaysetu-input-box"
                    required
                  />
                  {regErrors.email && (
                    <div style={{ color: '#DC2626', fontSize: '11.5px', marginTop: '4px', fontWeight: 600 }}>
                      {regErrors.email}
                    </div>
                  )}
                </div>

                {/* Password */}
                <div className="nyaysetu-input-group">
                  <div className="nyaysetu-input-icon">
                    <Lock size={17} />
                  </div>
                  <input
                    type={regShowPassword ? 'text' : 'password'}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder={t('passwordPlaceholder', 'Password *')}
                    className="nyaysetu-input-box has-suffix"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setRegShowPassword(!regShowPassword)}
                    className="nyaysetu-input-suffix"
                  >
                    {regShowPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  {regErrors.password && (
                    <div style={{ color: '#DC2626', fontSize: '11.5px', marginTop: '4px', fontWeight: 600 }}>
                      {regErrors.password}
                    </div>
                  )}
                </div>

                {/* Role Specific Additional Fields (Optional/Smart) */}
                {selectedRole === AppConstants.roleAdvocate && (
                  <div className="nyaysetu-role-extra-grid">
                    <div>
                      <input
                        type="text"
                        value={regBarEnrolment}
                        onChange={(e) => setRegBarEnrolment(e.target.value)}
                        placeholder={t('barEnrolmentPlaceholder', 'Bar Enrolment No. (e.g. MAH/4829/2012)')}
                        className="nyaysetu-input-box"
                        style={{ paddingLeft: '12px', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={regCourts}
                        onChange={(e) => setRegCourts(e.target.value)}
                        placeholder={t('courtsPlaceholder', 'Courts of Practice (e.g. High Court, District Court)')}
                        className="nyaysetu-input-box"
                        style={{ paddingLeft: '12px', fontSize: '12px' }}
                      />
                    </div>
                  </div>
                )}

                {selectedRole === AppConstants.roleClient && (
                  <div className="nyaysetu-role-extra-grid">
                    <div>
                      <input
                        type="text"
                        value={regOrganization}
                        onChange={(e) => setRegOrganization(e.target.value)}
                        placeholder={t('organizationPlaceholder', 'Organization / Business (Optional)')}
                        className="nyaysetu-input-box"
                        style={{ paddingLeft: '12px', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={regDistrict}
                        onChange={(e) => setRegDistrict(e.target.value)}
                        placeholder={t('cityDistrictPlaceholder', 'City / District')}
                        className="nyaysetu-input-box"
                        style={{ paddingLeft: '12px', fontSize: '12px' }}
                      />
                    </div>
                  </div>
                )}

                {selectedRole === AppConstants.roleCitizen && (
                  <div className="nyaysetu-role-extra-grid">
                    <div>
                      <input
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={10}
                        onKeyDown={blockNonNumericKeys}
                        value={regMobile}
                        onChange={(e) => setRegMobile(sanitizeMobileInput(e.target.value))}
                        placeholder={t('citizenMobilePlaceholder', '10-digit Mobile')}
                        className="nyaysetu-input-box"
                        style={{ paddingLeft: '12px', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={regDistrict}
                        onChange={(e) => setRegDistrict(e.target.value)}
                        placeholder={t('districtCityPlaceholder', 'District / City')}
                        className="nyaysetu-input-box"
                        style={{ paddingLeft: '12px', fontSize: '12px' }}
                      />
                    </div>
                  </div>
                )}

                {/* Submit Register Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="nyaysetu-primary-gold-btn"
                >
                  {isLoading ? (
                    <div
                      className="animate-spin"
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        border: '2px solid rgba(10, 25, 47, 0.3)',
                        borderTopColor: '#0A192F',
                      }}
                    />
                  ) : (
                    <span>
                      {t('registerAndEnterRole', 'Register Account & Enter {role} Panel →', { role: getRoleDisplayName(selectedRole) })}
                    </span>
                  )}
                </button>
              </form>
            )}

            {/* OR CONTINUE WITH Divider */}
            <div className="nyaysetu-divider-label" style={{ margin: '22px 0 16px' }}>
              <div className="nyaysetu-divider-line" />
              <span className="nyaysetu-divider-text">{t('orContinueWith', 'OR CONTINUE WITH').toUpperCase()}</span>
              <div className="nyaysetu-divider-line" />
            </div>

            {/* Google Sign In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="nyaysetu-google-btn"
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>{t('continueWithGoogle', 'Continue with Google')}</span>
            </button>

            {/* Footer Direct Links */}
            <div className="nyaysetu-footer-links">
              <button
                type="button"
                onClick={handleGuestEntry}
                className="nyaysetu-guest-link"
              >
                {t('guestLoginBtn', 'Continue as Guest →')}
              </button>

              <button
                type="button"
                onClick={() => {
                  resetFlow();
                  navigate('/language-selection');
                }}
                className="nyaysetu-reset-link"
              >
                {t('restartWelcomeFlow', '↺ Restart Welcome & Language Flow')}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
