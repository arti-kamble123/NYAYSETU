import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import NyaySetuEmblem from '../../components/NyaySetuEmblem';
import LuxuryCard from '../../components/LuxuryCard';
import LanguageSelectorPill from '../../components/LanguageSelectorPill';
import { useLanguage } from '../../localization/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, CheckCircle2, RotateCw } from 'lucide-react';
import { blockNonNumericKeys } from '../../utils/validation';

export default function OtpVerificationScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mobileNumber = searchParams.get('mobile') || '9820012345';

  const { t } = useLanguage();
  const { loginWithMobile, isLoading, errorMessage } = useAuth();

  const [otp, setOtp] = useState('123456'); // Pre-filled test OTP as in Flutter
  const [localError, setLocalError] = useState('');
  const [resendNotification, setResendNotification] = useState('');

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    setLocalError('');
    setResendNotification('');

    if (otp.length !== 6) {
      setLocalError('Please enter a valid 6-digit OTP code');
      return;
    }

    const success = await loginWithMobile(mobileNumber, otp);
    if (success) {
      navigate('/role-selection');
    } else {
      setLocalError(errorMessage || 'Invalid OTP code');
    }
  };

  const handleResend = () => {
    setResendNotification('A new 6-digit OTP code has been resent to your mobile number.');
    setTimeout(() => setResendNotification(''), 4000);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--warm-ivory)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Header with Back Button */}
      <header
        style={{
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: '1280px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/login')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'none',
            border: 'none',
            color: 'var(--primary-navy)',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <ArrowLeft size={18} />
          <span>{t('loginTitle')}</span>
        </button>

        <LanguageSelectorPill variant="light" />
      </header>

      {/* Main Verification Card */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
        }}
      >
        <div style={{ width: '100%', maxWidth: '460px' }}>
          <LuxuryCard
            style={{
              padding: '36px 32px',
              boxShadow: 'var(--shadow-lg)',
              backgroundColor: '#FFFFFF',
              textAlign: 'center',
            }}
          >
            {/* Emblem */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
              <NyaySetuEmblem size={64} showHalo={true} />
            </div>

            <h1
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: 'var(--primary-navy)',
                margin: '0 0 8px 0',
              }}
            >
              {t('enterOtp')}
            </h1>

            <p
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: 'var(--champagne-gold-dark)',
                margin: '0 0 24px 0',
                letterSpacing: '0.5px',
              }}
            >
              +91 {mobileNumber}
            </p>

            {/* Notification messages */}
            {resendNotification && (
              <div
                style={{
                  backgroundColor: 'rgba(21, 128, 61, 0.1)',
                  border: '1px solid rgba(21, 128, 61, 0.3)',
                  color: 'var(--status-success)',
                  borderRadius: '10px',
                  padding: '10px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <CheckCircle2 size={16} />
                <span>{resendNotification}</span>
              </div>
            )}

            {localError && (
              <div
                style={{
                  backgroundColor: 'rgba(185, 28, 28, 0.08)',
                  border: '1px solid rgba(185, 28, 28, 0.3)',
                  color: 'var(--status-error)',
                  borderRadius: '10px',
                  padding: '10px',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  marginBottom: '20px',
                }}
              >
                {localError}
              </div>
            )}

            {/* OTP Form */}
            <form onSubmit={handleVerify}>
              <div className="form-group" style={{ alignItems: 'center' }}>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={otp}
                  onKeyDown={blockNonNumericKeys}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  autoFocus
                  style={{
                    width: '100%',
                    maxWidth: '260px',
                    textAlign: 'center',
                    fontSize: 'clamp(22px, 6vw, 28px)',
                    fontWeight: 700,
                    letterSpacing: 'clamp(6px, 2.5vw, 14px)',
                    color: 'var(--primary-navy)',
                    padding: '12px 16px',
                    borderRadius: '14px',
                    border: '2px solid var(--border-gold)',
                    backgroundColor: '#FAF9F6',
                    outline: 'none',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.04)',
                    boxSizing: 'border-box',
                  }}
                />

                <p
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: 'var(--champagne-gold-dark)',
                    marginTop: '10px',
                  }}
                >
                  Demo Default: 123456
                </p>
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '14px',
                  fontSize: '15px',
                  marginTop: '16px',
                }}
              >
                {isLoading ? (
                  <div
                    className="animate-spin"
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      borderTopColor: '#FFFFFF',
                    }}
                  />
                ) : (
                  <span>{t('verifyAndProceed')}</span>
                )}
              </button>
            </form>

            {/* Resend Link */}
            <div style={{ marginTop: '24px' }}>
              <button
                type="button"
                onClick={handleResend}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary-navy)',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '6px 12px',
                }}
              >
                <RotateCw size={14} />
                <span>{t('resendCode')}</span>
              </button>
            </div>
          </LuxuryCard>
        </div>
      </main>
    </div>
  );
}
