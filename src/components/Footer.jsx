import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../localization/LanguageContext';
import { AppConstants } from '../utils/constants';
import { Shield, ExternalLink, Award, BookOpen, Scale, FileText } from 'lucide-react';

export default function Footer() {
  const { t, currentLocale } = useLanguage();

  return (
    <footer
      style={{
        backgroundColor: 'var(--primary-navy-dark)',
        color: '#FFFFFF',
        borderTop: '1px solid var(--border-gold)',
        padding: '36px 24px 24px',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: '1360px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}
      >
        {/* Portal Quick Links Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            paddingBottom: '20px',
            borderBottom: '1px solid rgba(212, 175, 55, 0.15)',
            fontSize: '12.5px',
          }}
        >
          <div>
            <h5 style={{ color: 'var(--champagne-gold)', margin: '0 0 8px 0', fontSize: '13px', fontWeight: 700 }}>
              {currentLocale === 'mr' ? 'कायदेशीर व्यासपीठ' : currentLocale === 'hi' ? 'कानूनी मंच' : 'Legal Platform'}
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Link to="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'डॅशबोर्ड' : currentLocale === 'hi' ? 'डैशबोर्ड' : 'Dashboard'}
              </Link>
              <Link to="/cases" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'केस व्यवस्थापन' : currentLocale === 'hi' ? 'केस प्रबंधन' : 'Case Management'}
              </Link>
              <Link to="/lawyer-directory" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'वकील डिरेक्टरी' : currentLocale === 'hi' ? 'वकील डायरेक्टरी' : 'Lawyer Directory'}
              </Link>
              <Link to="/consultations" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'व्हिडिओ सल्लामसलत' : currentLocale === 'hi' ? 'वीडियो परामर्श' : 'Consultations'}
              </Link>
              <Link to="/documents" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'दस्तऐवज व्हॉल्ट' : currentLocale === 'hi' ? 'दस्तावेज़ वॉल्ट' : 'Document Vault'}
              </Link>
            </div>
          </div>

          <div>
            <h5 style={{ color: 'var(--champagne-gold)', margin: '0 0 8px 0', fontSize: '13px', fontWeight: 700 }}>
              {currentLocale === 'mr' ? 'कायदे आणि संविधान' : currentLocale === 'hi' ? 'कानून व संविधान' : 'Laws & Constitution'}
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Link to="/constitution" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'भारताचे संविधान' : currentLocale === 'hi' ? 'भारत का संविधान' : 'Constitution of India'}
              </Link>
              <Link to="/acts-browser" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'केंद्रीय कायदे ब्राउझर' : currentLocale === 'hi' ? 'केंद्रीय कानून ब्राउज़र' : 'Central Acts'}
              </Link>
              <Link to="/state-laws" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'राज्यस्तरीय कायदे' : currentLocale === 'hi' ? 'राज्य कानून' : 'State Laws'}
              </Link>
              <Link to="/temporal-law-finder" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'कालानुरूप कायदे शोधक' : currentLocale === 'hi' ? 'कालानुरूप कानून' : 'Temporal Law Finder'}
              </Link>
              <Link to="/legal-forms" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'कायदेशीर अर्ज नमुने' : currentLocale === 'hi' ? 'कानूनी प्रारूप' : 'Legal Forms'}
              </Link>
            </div>
          </div>

          <div>
            <h5 style={{ color: 'var(--champagne-gold)', margin: '0 0 8px 0', fontSize: '13px', fontWeight: 700 }}>
              {currentLocale === 'mr' ? 'डिजिटल साधने' : currentLocale === 'hi' ? 'डिजिटल उपकरण' : 'Digital Tools'}
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Link to="/ai-assistant" style={{ color: 'var(--champagne-gold-light)', textDecoration: 'none', fontWeight: 600 }}>
                {currentLocale === 'mr' ? '🤖 AI कायदेशीर मदतनीस' : currentLocale === 'hi' ? '🤖 एआई कानूनी सहायक' : '🤖 AI Legal Assistant'}
              </Link>
              <Link to="/ecourts-search" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'ई-कोर्ट्स केस शोध' : currentLocale === 'hi' ? 'ई-कोर्ट्स केस खोज' : 'eCourts Case Search'}
              </Link>
              <Link to="/notice-generator" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'कायदेशीर नोटीस जनरेटर' : currentLocale === 'hi' ? 'नोटिस जनरेटर' : 'Legal Notice Generator'}
              </Link>
              <Link to="/judgments" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'न्यायालयीन निकाल' : currentLocale === 'hi' ? 'अदालती फैसले' : 'Judgments Library'}
              </Link>
              <Link to="/admin-cms" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'ॲडमिन CMS व व्यवस्थापन' : currentLocale === 'hi' ? 'एडमिन CMS' : 'Admin CMS Portal'}
              </Link>
            </div>
          </div>

          <div>
            <h5 style={{ color: 'var(--champagne-gold)', margin: '0 0 8px 0', fontSize: '13px', fontWeight: 700 }}>
              {currentLocale === 'mr' ? 'खाते आणि सुरक्षा' : currentLocale === 'hi' ? 'खाता व सुरक्षा' : 'Account & Support'}
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <Link to="/profile" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'माझे प्रोफाईल' : currentLocale === 'hi' ? 'मेरी प्रोफ़ाइल' : 'My Profile'}
              </Link>
              <Link to="/settings" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'सेटिंग्ज' : currentLocale === 'hi' ? 'सेटिंग्स' : 'Settings'}
              </Link>
              <Link to="/notifications" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'सूचना प्राधान्ये' : currentLocale === 'hi' ? 'सूचनाएं' : 'Notifications'}
              </Link>
              <Link to="/legal-disclaimer" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                {currentLocale === 'mr' ? 'कायदेशीर अस्वीकरण (Disclaimer)' : currentLocale === 'hi' ? 'अस्वीकरण' : 'Legal Disclaimer'}
              </Link>
            </div>
          </div>
        </div>

        {/* Official Sources Strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            paddingBottom: '16px',
            borderBottom: '1px solid rgba(212, 175, 55, 0.15)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} color="var(--champagne-gold)" />
            <span
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--champagne-gold-light)',
              }}
            >
              {t('verifiedSource') || 'Official Sources'}:
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              fontSize: '12px',
            }}
          >
            <a
              href={AppConstants.indiaCodeUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                color: 'var(--text-muted)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              India Code Digital Repository <ExternalLink size={12} />
            </a>
            <a
              href={AppConstants.supremeCourtUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                color: 'var(--text-muted)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              Supreme Court of India <ExternalLink size={12} />
            </a>
            <a
              href={AppConstants.ecourtsServicesUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                color: 'var(--text-muted)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              eCourts National Portal <ExternalLink size={12} />
            </a>
            <a
              href={AppConstants.nalsaLegalAidUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                color: 'var(--text-muted)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              NALSA Legal Aid (15100) <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {/* Statutory Disclaimer */}
        <div
          style={{
            backgroundColor: 'rgba(10, 25, 47, 0.7)',
            borderRadius: '12px',
            border: '1px solid rgba(212, 175, 55, 0.25)',
            padding: '16px 20px',
            display: 'flex',
            gap: '12px',
          }}
        >
          <Shield
            size={22}
            color="var(--champagne-gold)"
            style={{ flexShrink: 0, marginTop: '2px' }}
          />
          <div>
            <h4
              style={{
                fontSize: '12.5px',
                fontWeight: 700,
                color: 'var(--champagne-gold-light)',
                marginBottom: '4px',
              }}
            >
              {t('disclaimerTitle') || 'Bar Council of India Statutory Compliance'}
            </h4>
            <p
              style={{
                fontSize: '11.5px',
                lineHeight: '1.6',
                color: 'var(--text-muted)',
                margin: 0,
              }}
            >
              {AppConstants.legalDisclaimerText}
            </p>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: 'var(--text-muted)',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <span>
            © {new Date().getFullYear()} NYAYSETU Legal Technology Platform. All rights reserved. (v{AppConstants.appVersion})
          </span>
          <div style={{ display: 'flex', gap: '16px' }}>
            <Link to="/legal-disclaimer" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
              Privacy & Data Protection
            </Link>
            <Link to="/legal-disclaimer" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
              Terms of Legal Service
            </Link>
            <Link to="/legal-disclaimer" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
              BCI Rules Compliance
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
