import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function MainLayout({ children }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--warm-ivory)',
      }}
    >
      <Header />
      <main style={{ flex: 1, padding: '24px 16px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', width: '100%' }}>
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
