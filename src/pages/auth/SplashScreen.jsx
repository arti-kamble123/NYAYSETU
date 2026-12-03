import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NyaySetuEmblem from '../../components/NyaySetuEmblem';
import { useAuth } from '../../context/AuthContext';
import { AppConstants } from '../../utils/constants';

export default function SplashScreen() {
  const navigate = useNavigate();
  const { isFirstLaunch, isOnboardingCompleted, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    const timer = setTimeout(() => {
      routeNext();
    }, 1800);

    return () => clearTimeout(timer);
  }, [isLoading, isFirstLaunch, isOnboardingCompleted, isAuthenticated]);

  const routeNext = () => {
    if (isFirstLaunch) {
      navigate('/language-selection');
    } else if (!isOnboardingCompleted) {
      navigate('/onboarding');
    } else if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div
      onClick={routeNext}
      title="Click to proceed"
      style={{
        width: '100%',
        minHeight: '100dvh',
        backgroundColor: 'var(--primary-navy)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background radial gold glow */}
      <div
        style={{
          position: 'absolute',
          width: 'min(500px, 90vw)',
          height: 'min(500px, 90vw)',
          background:
            'radial-gradient(circle, rgba(212, 175, 55, 0.08) 0%, rgba(10, 25, 47, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        className="animate-fade-in"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '20px',
        }}
      >
        <NyaySetuEmblem
          size={110}
          primaryColor="#172A45"
          accentColor="#D4AF37"
          showHalo={true}
        />

        <div style={{ marginTop: '28px' }}>
          <h1
            className="font-devanagari"
            style={{
              fontSize: '36px',
              fontWeight: 800,
              color: 'var(--champagne-gold)',
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            न्यायसेतू
          </h1>
          <h2
            className="font-brand"
            style={{
              fontSize: '24px',
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '4px',
              margin: '4px 0 0 0',
            }}
          >
            NYAYSETU
          </h2>
        </div>

        <div
          style={{
            marginTop: '16px',
            padding: '6px 18px',
            borderRadius: '20px',
            backgroundColor: 'rgba(212, 175, 55, 0.12)',
            border: '1px solid rgba(212, 175, 55, 0.4)',
          }}
        >
          <p
            style={{
              fontSize: '12.5px',
              fontWeight: 500,
              color: 'var(--champagne-gold-light)',
              letterSpacing: '0.8px',
              margin: 0,
            }}
          >
            {AppConstants.appTagline}
          </p>
        </div>

        <div style={{ marginTop: '48px' }}>
          <div
            className="animate-spin"
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              border: '2px solid rgba(212, 175, 55, 0.2)',
              borderTopColor: 'var(--champagne-gold)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
