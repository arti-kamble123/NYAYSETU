import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../localization/LanguageContext';
import { Globe, Check } from 'lucide-react';

export default function LanguageSelectorPill({ variant = 'dark' }) {
  const { currentLocale, setLanguage, languages } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLang = languages.find((l) => l.code === currentLocale) || languages[2];
  const isDark = variant === 'dark';

  return (
    <div
      ref={dropdownRef}
      style={{ position: 'relative', display: 'inline-block' }}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '7px 14px',
          borderRadius: '20px',
          border: isDark
            ? '1px solid rgba(212, 175, 55, 0.4)'
            : '1px solid rgba(10, 25, 47, 0.2)',
          backgroundColor: isDark
            ? 'rgba(212, 175, 55, 0.12)'
            : 'rgba(255, 255, 255, 0.9)',
          color: isDark ? 'var(--champagne-gold-light)' : 'var(--primary-navy)',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          outline: 'none',
        }}
      >
        <Globe size={15} color={isDark ? '#D4AF37' : '#0A192F'} />
        <span>{currentLang.title[currentLocale] || currentLang.title.en}</span>
        <span
          style={{
            fontSize: '10px',
            opacity: 0.7,
            marginLeft: '2px',
          }}
        >
          ▼
        </span>
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            marginTop: '8px',
            width: '190px',
            backgroundColor: '#0A192F',
            borderRadius: '12px',
            border: '1px solid var(--champagne-gold)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
            zIndex: 100,
            overflow: 'hidden',
            padding: '6px',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          {languages.map((lang) => {
            const isSelected = currentLocale === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isSelected
                    ? 'rgba(212, 175, 55, 0.2)'
                    : 'transparent',
                  color: isSelected ? 'var(--champagne-gold-light)' : '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background-color 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      width: '24px',
                      height: '24px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(212, 175, 55, 0.15)',
                      color: 'var(--champagne-gold)',
                      fontSize: '13px',
                      fontWeight: 700,
                    }}
                  >
                    {lang.scriptChar}
                  </span>
                  <span>{lang.title[currentLocale] || lang.title.en}</span>
                </div>
                {isSelected && <Check size={16} color="var(--champagne-gold)" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
