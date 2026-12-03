import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NyaySetuEmblem from '../../components/NyaySetuEmblem';
import { useLanguage } from '../../localization/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Landmark, Handshake, FolderArchive, ChevronRight } from 'lucide-react';

export default function OnboardingScreen() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { markOnboardingCompleted } = useAuth();
  const [currentPage, setCurrentPage] = useState(0);

  const pages = [
    {
      title: t('onboarding1Title'),
      desc: t('onboarding1Desc'),
      icon: Landmark,
    },
    {
      title: t('onboarding2Title'),
      desc: t('onboarding2Desc'),
      icon: Handshake,
    },
    {
      title: t('onboarding3Title'),
      desc: t('onboarding3Desc'),
      icon: FolderArchive,
    },
  ];

  const isLastPage = currentPage === pages.length - 1;

  const handleFinish = () => {
    markOnboardingCompleted();
    navigate('/login');
  };

  const handleNext = () => {
    if (isLastPage) {
      handleFinish();
    } else {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const CurrentIcon = pages[currentPage].icon;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--warm-ivory)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: '800px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <NyaySetuEmblem size={34} showHalo={false} />
          <span
            className="font-brand"
            style={{
              fontSize: '17px',
              fontWeight: 700,
              color: 'var(--primary-navy)',
              letterSpacing: '1.5px',
            }}
          >
            {t('appTitle')}
          </span>
        </div>

        {!isLastPage && (
          <button
            type="button"
            onClick={handleFinish}
            className="btn-text"
            style={{ fontSize: '14px', fontWeight: 600 }}
          >
            {t('skip')}
          </button>
        )}
      </header>

      {/* Main Slide Content */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 20px',
          maxWidth: '600px',
          margin: '0 auto',
          width: '100%',
          textAlign: 'center',
        }}
      >
        <div
          key={currentPage}
          className="animate-fade-in"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {/* Big Iconic Circle */}
          <div
            style={{
              width: 'min(140px, 34vw)',
              height: 'min(140px, 34vw)',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-navy)',
              border: '2.5px solid var(--champagne-gold)',
              boxShadow: '0 8px 24px rgba(10, 25, 47, 0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '28px',
            }}
          >
            <CurrentIcon size={64} color="var(--champagne-gold)" />
          </div>

          {/* Slide Title */}
          <h2
            style={{
              fontSize: '22px',
              fontWeight: 700,
              color: 'var(--primary-navy)',
              lineHeight: 1.35,
              margin: '0 0 16px 0',
              maxWidth: '460px',
            }}
          >
            {pages[currentPage].title}
          </h2>

          {/* Slide Description */}
          <p
            style={{
              fontSize: '15px',
              lineHeight: '1.6',
              color: 'var(--text-secondary)',
              margin: 0,
              maxWidth: '480px',
            }}
          >
            {pages[currentPage].desc}
          </p>
        </div>

        {/* Page Dots */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '40px',
            marginBottom: '32px',
          }}
        >
          {pages.map((_, index) => (
            <div
              key={index}
              onClick={() => setCurrentPage(index)}
              style={{
                width: currentPage === index ? '26px' : '8px',
                height: '8px',
                borderRadius: '4px',
                backgroundColor:
                  currentPage === index ? 'var(--champagne-gold)' : '#CBD5E1',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>

        {/* Next / Get Started Action Button */}
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <button
            type="button"
            onClick={handleNext}
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '15px',
              fontSize: '16px',
              borderRadius: '14px',
            }}
          >
            <span>{isLastPage ? t('getStarted') : t('next')}</span>
            <ChevronRight size={18} />
          </button>
        </div>
      </main>
    </div>
  );
}
