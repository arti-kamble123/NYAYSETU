import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import NyaySetuEmblem from '../../components/NyaySetuEmblem';
import { useLanguage } from '../../localization/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, Circle } from 'lucide-react';

export default function LanguageSelectionScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isFromSettings = searchParams.get('fromSettings') === 'true';

  const { currentLocale, setLanguage, languages } = useLanguage();
  const { markLanguageSelected } = useAuth();
  const [selectedLang, setSelectedLang] = useState(currentLocale);

  const handleLanguageSelect = (code) => {
    setSelectedLang(code);
    setLanguage(code);
  };

  const handleContinue = () => {
    setLanguage(selectedLang);
    markLanguageSelected();
    if (isFromSettings) {
      navigate(-1);
    } else {
      navigate('/onboarding');
    }
  };

  const getTitle = () => {
    if (selectedLang === 'mr' || selectedLang === 'hi') return 'न्यायसेतू';
    return 'NYAYSETU';
  };

  const getSubtitle = () => {
    if (selectedLang === 'mr') return 'विधी तंत्रज्ञान व्यासपीठ';
    if (selectedLang === 'hi') return 'विधिक प्रौद्योगिकी मंच';
    return 'Legal Technology Platform';
  };

  const getPrompt = () => {
    if (selectedLang === 'mr') return 'आपली पसंतीची भाषा निवडा';
    if (selectedLang === 'hi') return 'अपनी पसंदीदा भाषा चुनें';
    return 'Select Your Preferred Language';
  };

  const getSubPrompt = () => {
    if (selectedLang === 'mr') return 'तुम्ही हे नंतर सेटिंग्जमधून कधीही बदलू शकता';
    if (selectedLang === 'hi') return 'आप इसे बाद में सेटिंग्स से कभी भी बदल सकते हैं';
    return 'You can change this anytime from Settings';
  };

  const getContinueLabel = () => {
    if (selectedLang === 'mr') return 'पुढे चला';
    if (selectedLang === 'hi') return 'आगे बढ़ें';
    return 'Continue';
  };

  const isDevanagari = selectedLang === 'mr' || selectedLang === 'hi';

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--primary-navy)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        color: '#FFFFFF',
      }}
    >
      <div
        className="animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '560px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Emblem & Branding */}
        <NyaySetuEmblem
          size={84}
          primaryColor="#172A45"
          accentColor="#D4AF37"
          showHalo={true}
        />

        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <h1
            className={isDevanagari ? 'font-devanagari' : 'font-brand'}
            style={{
              fontSize: isDevanagari ? '30px' : '26px',
              fontWeight: 800,
              color: isDevanagari ? 'var(--champagne-gold)' : '#FFFFFF',
              letterSpacing: isDevanagari ? '0' : '2px',
              margin: 0,
            }}
          >
            {getTitle()}
          </h1>
          <p
            style={{
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--champagne-gold-light)',
              opacity: 0.85,
              marginTop: '4px',
              letterSpacing: '0.5px',
            }}
          >
            {getSubtitle()}
          </p>
        </div>

        {/* Prompt Header */}
        <div style={{ marginTop: '32px', textAlign: 'center', width: '100%' }}>
          <h2
            style={{
              fontSize: '17px',
              fontWeight: 600,
              color: '#FFFFFF',
              margin: 0,
            }}
          >
            {getPrompt()}
          </h2>
          <p
            style={{
              fontSize: '12.5px',
              color: 'var(--text-muted)',
              marginTop: '4px',
            }}
          >
            {getSubPrompt()}
          </p>
        </div>

        {/* Language Selection List */}
        <div
          style={{
            width: '100%',
            marginTop: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {languages.map((item) => {
            const isSelected = selectedLang === item.code;
            const title = item.title[selectedLang] || item.title.en;
            const sub = item.sub[selectedLang] || item.sub.en;

            return (
              <div
                key={item.code}
                onClick={() => handleLanguageSelect(item.code)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '16px 20px',
                  borderRadius: '16px',
                  backgroundColor: isSelected
                    ? 'rgba(212, 175, 55, 0.16)'
                    : 'rgba(23, 42, 69, 0.65)',
                  border: isSelected
                    ? '1.8px solid var(--champagne-gold)'
                    : '1px solid rgba(212, 175, 55, 0.2)',
                  boxShadow: isSelected
                    ? '0 4px 18px rgba(212, 175, 55, 0.25)'
                    : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  userSelect: 'none',
                }}
              >
                {/* Script Character Square */}
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    backgroundColor: isSelected
                      ? 'rgba(212, 175, 55, 0.25)'
                      : 'rgba(255, 255, 255, 0.06)',
                    border: isSelected
                      ? '1.5px solid var(--champagne-gold)'
                      : '1px solid rgba(212, 175, 55, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    fontWeight: 700,
                    color: isSelected
                      ? 'var(--champagne-gold-light)'
                      : 'var(--champagne-gold)',
                    flexShrink: 0,
                  }}
                >
                  {item.scriptChar}
                </div>

                {/* Details */}
                <div style={{ marginLeft: '16px', flex: 1 }}>
                  <h3
                    style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: isSelected ? 'var(--champagne-gold-light)' : '#FFFFFF',
                      margin: 0,
                      lineHeight: 1.3,
                    }}
                  >
                    {title}
                  </h3>
                  <p
                    style={{
                      fontSize: '12.5px',
                      color: isSelected ? 'rgba(255, 255, 255, 0.85)' : 'var(--text-muted)',
                      margin: '2px 0 0 0',
                    }}
                  >
                    {sub}
                  </p>
                </div>

                {/* Checkbox / Radio indicator */}
                <div>
                  {isSelected ? (
                    <CheckCircle2 size={24} color="var(--champagne-gold)" />
                  ) : (
                    <Circle size={22} color="rgba(255, 255, 255, 0.3)" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Button */}
        <div style={{ width: '100%', marginTop: '32px' }}>
          <button
            type="button"
            onClick={handleContinue}
            className="btn btn-gold"
            style={{
              width: '100%',
              padding: '15px',
              fontSize: '16px',
              borderRadius: '14px',
            }}
          >
            {getContinueLabel()}
          </button>
        </div>
      </div>
    </div>
  );
}
