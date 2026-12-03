import React from 'react';
import { useLanguage } from '../../localization/LanguageContext';
import {
  LayoutGrid,
  Gavel,
  Folder,
  Calendar,
  User
} from 'lucide-react';

export default function BottomNav({ activeTab = 'dashboard', onSelectTab }) {
  const { t } = useLanguage();
  const tabs = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      translationKey: 'dashboard',
      icon: LayoutGrid,
    },
    {
      id: 'cases',
      label: 'Cases',
      translationKey: 'cases',
      icon: Gavel,
    },
    {
      id: 'documents',
      label: 'Documents',
      translationKey: 'documents',
      icon: Folder,
    },
    {
      id: 'calendar',
      label: 'Calendar',
      translationKey: 'calendar',
      icon: Calendar,
    },
    {
      id: 'profile',
      label: 'Profile',
      translationKey: 'profile',
      icon: User,
    },
  ];

  // Helper to check if active
  const isTabActive = (tabId) => {
    if (tabId === 'dashboard') {
      return activeTab === 'dashboard';
    }
    if (tabId === 'cases') {
      return activeTab.startsWith('cases');
    }
    if (tabId === 'documents') {
      return activeTab.startsWith('docs');
    }
    if (tabId === 'calendar') {
      return activeTab.startsWith('calendar');
    }
    if (tabId === 'profile') {
      return activeTab.startsWith('profile');
    }
    return activeTab === tabId;
  };

  return (
    <nav className="nyaysetu-mobile-bottom-nav" aria-label="Mobile Navigation">
      {tabs.map((tab) => {
        const IconComponent = tab.icon;
        const active = isTabActive(tab.id);

        return (
          <button
            key={tab.id}
            type="button"
            className={`bottom-nav-item ${active ? 'active' : ''}`}
            onClick={() => onSelectTab(tab.id === 'cases' ? 'cases-my' : tab.id === 'documents' ? 'docs-all' : tab.id === 'calendar' ? 'calendar-appointments' : tab.id === 'profile' ? 'profile-advocate' : tab.id)}
            aria-current={active ? 'page' : undefined}
          >
            <div className="bottom-nav-icon-container">
              <IconComponent size={20} />
            </div>
            <span className="bottom-nav-label">{tab.translationKey ? t(tab.translationKey, tab.label) : tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
