import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function AuthLayout({ children, showHeader = true, showFooter = true }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--warm-ivory)',
      }}
    >
      {showHeader && <Header />}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
        }}
      >
        <div style={{ width: '100%', maxWidth: '580px' }}>{children}</div>
      </main>
      {showFooter && <Footer />}
    </div>
  );
}
