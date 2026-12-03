import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NyaySetuEmblem from '../../components/NyaySetuEmblem';
import LuxuryCard from '../../components/LuxuryCard';
import LanguageSelectorPill from '../../components/LanguageSelectorPill';
import { useLanguage } from '../../localization/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { AppConstants } from '../../utils/constants';
import { Scale, Briefcase, Users, CheckCircle, Circle } from 'lucide-react';

export default function RoleSelectionScreen() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, selectRole } = useAuth();

  const [selectedRole, setSelectedRole] = useState(
    user?.role || AppConstants.roleAdvocate
  );

  const roles = [
    {
      id: AppConstants.roleAdvocate,
      title: t('roleAdvocate'),
      desc: t('roleAdvocateDesc'),
      icon: Scale,
    },
    {
      id: AppConstants.roleClient,
      title: t('roleClient'),
      desc: t('roleClientDesc'),
      icon: Briefcase,
    },
    {
      id: AppConstants.roleCitizen,
      title: t('roleCitizen'),
      desc: t('roleCitizenDesc'),
      icon: Users,
    },
  ];

  const handleConfirm = async () => {
    await selectRole(selectedRole);
    navigate('/dashboard');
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
      {/* Top Header */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <NyaySetuEmblem size={34} showHalo={false} />
          <span
            className="font-brand"
            style={{
              fontSize: '17px',
              fontWeight: 700,
              color: 'var(--primary-navy)',
              letterSpacing: '1.2px',
            }}
          >
            NYAYSETU
          </span>
        </div>

        <LanguageSelectorPill variant="light" />
      </header>

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
        }}
      >
        <div style={{ width: '100%', maxWidth: '580px' }}>
          <LuxuryCard
            style={{
              padding: 'clamp(20px, 4vw, 36px) clamp(16px, 4vw, 32px)',
              boxShadow: 'var(--shadow-lg)',
              backgroundColor: '#FFFFFF',
            }}
          >
            {/* Header / Intro */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                marginBottom: '28px',
              }}
            >
              <NyaySetuEmblem size={64} showHalo={true} />
              <h1
                style={{
                  fontSize: '22px',
                  fontWeight: 700,
                  color: 'var(--primary-navy)',
                  margin: '16px 0 6px 0',
                }}
              >
                {t('chooseRole')}
              </h1>
              <p
                style={{
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  margin: 0,
                  maxWidth: '420px',
                }}
              >
                {t('chooseRoleSubtitle')}
              </p>
            </div>

            {/* Role Options */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                marginBottom: '28px',
              }}
            >
              {roles.map((role) => {
                const isSelected = selectedRole === role.id;
                const RoleIcon = role.icon;

                return (
                  <div
                    key={role.id}
                    onClick={() => setSelectedRole(role.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '16px',
                      padding: '18px 20px',
                      borderRadius: '16px',
                      backgroundColor: '#FFFFFF',
                      border: isSelected
                        ? '2px solid var(--champagne-gold)'
                        : '1px solid var(--border-light)',
                      boxShadow: isSelected
                        ? 'var(--shadow-gold)'
                        : '0 2px 8px rgba(10, 25, 47, 0.04)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      userSelect: 'none',
                    }}
                  >
                    {/* Role Icon Box */}
                    <div
                      style={{
                        padding: '12px',
                        borderRadius: '12px',
                        backgroundColor: isSelected
                          ? 'var(--primary-navy)'
                          : 'rgba(212, 175, 55, 0.12)',
                        color: isSelected
                          ? 'var(--champagne-gold)'
                          : 'var(--primary-navy)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        transition: 'all 0.2s',
                      }}
                    >
                      <RoleIcon size={24} />
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1 }}>
                      <h3
                        style={{
                          fontSize: '16px',
                          fontWeight: 700,
                          color: 'var(--primary-navy)',
                          margin: '0 0 4px 0',
                        }}
                      >
                        {role.title}
                      </h3>
                      <p
                        style={{
                          fontSize: '12.5px',
                          lineHeight: '1.45',
                          color: 'var(--text-secondary)',
                          margin: 0,
                        }}
                      >
                        {role.desc}
                      </p>
                    </div>

                    {/* Radio */}
                    <div style={{ paddingTop: '2px' }}>
                      {isSelected ? (
                        <CheckCircle size={22} color="var(--champagne-gold)" />
                      ) : (
                        <Circle size={20} color="#94A3B8" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Confirm Continue Button */}
            <button
              type="button"
              onClick={handleConfirm}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '15px',
                borderRadius: '12px',
              }}
            >
              {t('continueButton')}
            </button>
          </LuxuryCard>
        </div>
      </main>
    </div>
  );
}
