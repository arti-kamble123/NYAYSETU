import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../localization/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { AppConstants } from '../utils/constants';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/LandingPage.css';
import supremeCourtLadyJusticeImg from '../assets/supreme-court-lady-justice.jpg';
import nyaysetuLogoImg from '../assets/nyaysetu-logo-gold.jpg';
import heroLegalVideo from '../assets/hero-legal-clean.mp4';
import {
  Scale,
  BookOpen,
  Users,
  PhoneCall,
  ChevronRight,
  CheckCircle2,
  ArrowRight,
  Search,
  Menu,
  X,
  Globe,
  Sparkles,
  Landmark,
  Calendar,
  Award,
  Briefcase,
  LayoutDashboard,
  ShieldCheck,
  ChevronDown,
  ArrowUp,
  FolderOpen,
  CreditCard,
  MessageSquare,
  Compass,
  Check,
  Send,
  Layers,
  UserCheck,
  Clock,
  Shield,
  AlertCircle,
  Loader2,
} from 'lucide-react';

// ============================================================================
// SCROLL-TRIGGERED REVEAL HOOK & WRAPPER
// ============================================================================
const useInView = (threshold = 0.01, triggerOnce = true) => {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= (window.innerHeight || 900) + 140) {
          setIsInView(true);
          if (triggerOnce) {
            observer.unobserve(node);
          }
        } else if (!triggerOnce) {
          setIsInView(false);
        }
      },
      { threshold, rootMargin: '140px 0px 140px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, triggerOnce]);

  return [ref, isInView];
};

const ScrollReveal = ({ children, className = '', delay = 0, direction = 'up' }) => {
  const [ref, inView] = useInView(0.01, true);

  const getTransform = () => {
    if (inView) return 'translate3d(0, 0, 0)';
    switch (direction) {
      case 'left':
        return 'translate3d(-24px, 0, 0)';
      case 'right':
        return 'translate3d(24px, 0, 0)';
      case 'scale':
        return 'scale3d(0.95, 0.95, 1)';
      case 'up':
      default:
        return 'translate3d(0, 24px, 0)';
    }
  };

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: '700ms',
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        opacity: inView ? 1 : 0,
        transform: getTransform(),
        willChange: 'opacity, transform',
      }}
      className={`transition-all ${className}`}
    >
      {children}
    </div>
  );
};

// ============================================================================
// HOLOGRAPHIC 3D PORTAL CARD COMPONENT
// ============================================================================
const HoloPersonaCard = ({
  theme = 'gold',
  icon: Icon,
  title,
  subtitle,
  features = [],
  buttonText,
  onButtonClick,
  index = 0,
}) => {
  const [inViewRef, inView] = useInView(0.1, true);
  const cardRef = useRef(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -9;
    const rotateY = ((x - centerX) / centerX) * 9;

    setRotate({ x: rotateX, y: rotateY });
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 1,
    });
  };

  const handleMouseEnter = () => setIsHovered(true);

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const themeConfig = {
    gold: {
      border: 'border-[#F59E0B]/45 hover:border-[#F59E0B]',
      borderGlow: 'rgba(245, 158, 11, 0.45)',
      iconBg: 'bg-[#F59E0B]/20 text-[#FBBF24] border border-[#F59E0B]/30',
      badgeColor: 'text-[#FBBF24]',
      btnBg:
        'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#080A1A] hover:brightness-110 shadow-[0_4px_16px_rgba(245,158,11,0.35)]',
      holoFoil:
        'linear-gradient(125deg, transparent 15%, rgba(255,215,0,0.28) 30%, rgba(56,189,248,0.22) 50%, rgba(245,158,11,0.22) 70%, transparent 85%)',
    },
    blue: {
      border: 'border-sky-500/40 hover:border-sky-400',
      borderGlow: 'rgba(56, 189, 248, 0.4)',
      iconBg: 'bg-sky-500/20 text-sky-400 border border-sky-400/30',
      badgeColor: 'text-sky-400',
      btnBg:
        'bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:brightness-110 shadow-[0_4px_16px_rgba(14,165,233,0.35)]',
      holoFoil:
        'linear-gradient(125deg, transparent 15%, rgba(56,189,248,0.28) 30%, rgba(99,102,241,0.24) 50%, rgba(59,130,246,0.28) 70%, transparent 85%)',
    },
    emerald: {
      border: 'border-emerald-500/40 hover:border-emerald-400',
      borderGlow: 'rgba(16, 185, 129, 0.4)',
      iconBg: 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/30',
      badgeColor: 'text-emerald-400',
      btnBg:
        'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:brightness-110 shadow-[0_4px_16px_rgba(16,185,129,0.35)]',
      holoFoil:
        'linear-gradient(125deg, transparent 15%, rgba(52,211,153,0.28) 30%, rgba(56,189,248,0.22) 50%, rgba(245,158,11,0.22) 70%, transparent 85%)',
    },
  }[theme];

  return (
    <div
      ref={inViewRef}
      style={{
        perspective: '1100px',
        opacity: inView ? 1 : 0,
        transform: inView ? 'translate3d(0, 0, 0)' : 'translate3d(0, 32px, 0)',
        transition: `opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${index * 110}ms, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${index * 110}ms`,
      }}
      className="h-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: isHovered
            ? `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(1.02, 1.02, 1.02)`
            : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          boxShadow: isHovered
            ? `0 25px 60px -12px rgba(0,0,0,0.8), 0 0 32px ${themeConfig.borderGlow}`
            : '0 12px 30px -10px rgba(0,0,0,0.45)',
          transition: isHovered
            ? 'transform 0.08s ease-out, box-shadow 0.2s ease-out'
            : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s ease',
        }}
        className={`landing-touch-card min-w-0 relative isolate h-full p-5 sm:p-6 md:p-5 lg:p-8 rounded-3xl bg-gradient-to-b from-[#0F2142] to-[#08152C] border ${themeConfig.border} flex flex-col justify-between space-y-5 sm:space-y-6 overflow-hidden group transition-colors duration-300`}
      >
        {/* Holographic Foil Sheen */}
        <div
          style={{
            opacity: isHovered ? 0.8 : 0.16,
            backgroundImage: themeConfig.holoFoil,
            backgroundSize: '220% 220%',
            transform: `translate3d(${rotate.y * 2}px, ${rotate.x * 2}px, 0)`,
            transition: 'opacity 0.35s ease',
          }}
          className="absolute inset-0 pointer-events-none mix-blend-screen animate-holoSheen"
        />

        {/* Cursor Glare Spotlight */}
        <div
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle 260px at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.04) 45%, transparent 80%)`,
            transition: 'opacity 0.25s ease',
          }}
          className="absolute inset-0 pointer-events-none mix-blend-overlay"
        />

        {/* Card Content */}
        <div className="relative z-10 space-y-5">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl ${themeConfig.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-md shrink-0`}
            >
              <Icon className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
              <p className={`text-xs ${themeConfig.badgeColor} font-semibold mt-0.5`}>{subtitle}</p>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-2.5 text-xs sm:text-[13px] text-slate-200">
            {features.map((feat, idx) => (
              <li key={idx} className="flex items-center gap-2.5">
                <CheckCircle2 className={`w-4 h-4 ${themeConfig.badgeColor} shrink-0`} />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Button */}
        <div className="relative z-10 pt-2">
          <button
            type="button"
            onClick={onButtonClick}
            className={`w-full min-h-[46px] py-3.5 px-4 md:px-3 lg:px-4 rounded-xl ${themeConfig.btnBg} font-bold text-xs sm:text-sm md:text-xs lg:text-sm transition-all flex items-center justify-center gap-2 group/btn active:scale-95 text-center leading-snug`}
          >
            <span>{buttonText}</span>
            <ChevronRight className="w-4 h-4 shrink-0 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// GOOEY LIQUID NAVIGATION COMPONENT
// ============================================================================
const GooeyNav = ({ items = [] }) => {
  const containerRef = useRef(null);
  const [activeRect, setActiveRect] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [prevLeft, setPrevLeft] = useState(null);
  const [isStretching, setIsStretching] = useState(false);
  const stretchTimerRef = useRef(null);

  const handleMouseEnter = (e, index) => {
    const el = e.currentTarget;
    const currentLeft = el.offsetLeft;

    if (activeRect && activeRect.left !== currentLeft) {
      setIsStretching(true);
      if (stretchTimerRef.current) clearTimeout(stretchTimerRef.current);
      stretchTimerRef.current = setTimeout(() => {
        setIsStretching(false);
      }, 240);
    }

    setPrevLeft(activeRect ? activeRect.left : currentLeft);
    setActiveRect({
      left: el.offsetLeft,
      width: el.offsetWidth,
      height: el.offsetHeight,
      top: el.offsetTop,
    });
    setHoveredIdx(index);
  };

  const handleMouseLeave = () => {
    setHoveredIdx(null);
    setIsStretching(false);
  };

  return (
    <nav
      ref={containerRef}
      onMouseLeave={handleMouseLeave}
      className="relative hidden xl:flex items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md shadow-inner shrink-0"
    >
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="gooey-nav-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
              result="gooey"
            />
            <feComposite in="SourceGraphic" in2="gooey" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div
        className="absolute inset-0 pointer-events-none overflow-visible"
        style={{ filter: 'url(#gooey-nav-filter)' }}
      >
        {activeRect && hoveredIdx !== null && (
          <>
            <div
              style={{
                left: `${activeRect.left}px`,
                width: `${activeRect.width}px`,
                height: `${activeRect.height}px`,
                top: `${activeRect.top}px`,
                transform: isStretching ? 'scaleX(1.16) scaleY(0.92)' : 'scale(1)',
                transition:
                  'left 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.25s ease, transform 0.2s ease, opacity 0.2s ease',
              }}
              className="absolute rounded-full bg-gradient-to-r from-[#F59E0B]/35 via-[#F59E0B]/45 to-[#F59E0B]/35 shadow-[0_0_20px_rgba(245,158,11,0.45)] border border-[#F59E0B]/70"
            />
            {prevLeft !== null && (
              <div
                style={{
                  left: `${(activeRect.left + prevLeft) / 2 + activeRect.width * 0.2}px`,
                  top: `${activeRect.top + activeRect.height * 0.2}px`,
                  width: `${activeRect.width * 0.4}px`,
                  height: `${activeRect.height * 0.6}px`,
                  opacity: isStretching ? 0.75 : 0,
                  transition: 'opacity 0.22s ease',
                }}
                className="absolute rounded-full bg-[#F59E0B]/50"
              />
            )}
          </>
        )}
      </div>

      {items.map((item, idx) => {
        const isHovered = hoveredIdx === idx;
        return (
          <a
            key={item.href}
            href={item.href}
            onMouseEnter={(e) => handleMouseEnter(e, idx)}
            className={`relative z-10 px-3.5 py-2 rounded-full text-[13px] font-medium transition-all duration-200 select-none whitespace-nowrap ${
              isHovered
                ? 'text-[#FEF3C7] font-semibold drop-shadow-[0_0_10px_rgba(245,158,11,0.6)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
};

// ============================================================================
// INTERACTIVE 3D FEATURE CARD COMPONENT
// ============================================================================
const InteractiveFeatureCard = ({
  icon: Icon,
  iconColor = 'text-[#9A6F09]',
  iconBg = 'bg-[#D4AF37]/15',
  title,
  description,
  actionText,
  onClick,
  index = 0,
}) => {
  const [inViewRef, inView] = useInView(0.1, true);
  const cardRef = useRef(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -6;
    const rotateY = ((x - centerX) / centerX) * 6;

    setRotate({ x: rotateX, y: rotateY });
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 1,
    });
  };

  return (
    <div
      ref={inViewRef}
      style={{
        perspective: '1000px',
        opacity: inView ? 1 : 0,
        transform: inView ? 'translate3d(0, 0, 0)' : 'translate3d(0, 28px, 0)',
        transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${index * 80}ms, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${index * 80}ms`,
      }}
      className="h-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setRotate({ x: 0, y: 0 });
          setGlare((prev) => ({ ...prev, opacity: 0 }));
        }}
        style={{
          transform: isHovered
            ? `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(1.015, 1.015, 1.015)`
            : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transition: isHovered
            ? 'transform 0.08s ease-out, box-shadow 0.25s ease-out, border-color 0.25s ease'
            : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s ease, border-color 0.25s ease',
        }}
        className="landing-touch-card min-w-0 relative isolate h-full p-5 sm:p-6 rounded-2xl bg-white border border-[#E2D9C8] hover:border-[#D4AF37] shadow-[0_8px_24px_-6px_rgba(10,25,47,0.08)] hover:shadow-[0_18px_36px_-10px_rgba(10,25,47,0.14)] flex flex-col justify-between space-y-4 overflow-hidden group transition-colors"
      >
        <div
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle 220px at ${glare.x}% ${glare.y}%, rgba(212, 175, 55, 0.14) 0%, transparent 75%)`,
            transition: 'opacity 0.25s ease',
          }}
          className="absolute inset-0 pointer-events-none"
        />

        <div className="relative z-10 space-y-3">
          <div
            className={`w-11 h-11 rounded-xl ${iconBg} ${iconColor} border border-[#D4AF37]/25 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
          >
            <Icon className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#0A192F] group-hover:text-[#9A6F09] transition-colors">
            {title}
          </h3>
          <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">{description}</p>
        </div>

        <button
          type="button"
          onClick={onClick}
          className="relative z-10 text-xs font-bold text-[#9A6F09] flex items-center gap-1.5 group-hover:translate-x-1 transition-transform py-1.5 min-h-[36px] w-fit"
        >
          <span>{actionText}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

const translateText = (locale, en, hi, mr = en) => {
  if (locale === 'hi') return hi;
  if (locale === 'mr') return mr;
  return en;
};

// ============================================================================
// INTERACTIVE STATUTORY REFERENCE STUDIO (VERIFIED STATUTES ONLY)
// ============================================================================
const InteractiveStatutoryReference = ({ locale, navigate }) => {
  const [selectedOffence, setSelectedOffence] = useState(0);
  const tr = (en, hi, mr = en) => translateText(locale, en, hi, mr);

  const offences = [
    {
      id: 'murder',
      name: tr('Murder & Culpable Homicide', 'हत्या एवं सदोष मानव वध', 'खून / हत्या (Murder)'),
      ipc: 'IPC 302',
      bns: 'BNS 103(1)',
      ipcDesc: tr(
        'Punishment for murder under the Indian Penal Code, 1860.',
        'भारतीय दंड संहिता, 1860 के अंतर्गत हत्या के लिए दंड।'
      ),
      bnsDesc: tr(
        'Codified under Bharatiya Nyaya Sanhita, 2023 (Section 103).',
        'भारतीय न्याय संहिता, 2023 (धारा 103) के अंतर्गत संहिताबद्ध।'
      ),
      punishment: tr(
        'Death or Imprisonment for Life + Fine',
        'मृत्युदंड या आजीवन कारावास + जुर्माना'
      ),
      bail: tr('Non-Bailable', 'गैर-जमानती'),
      cognizable: tr('Cognizable', 'संज्ञेय'),
      court: tr('Court of Session', 'सत्र न्यायालय'),
    },
    {
      id: 'cheque',
      name: tr('Dishonour of Cheque', 'चेक अनादरण (चेक बाउंस)', 'चेक बाऊन्स (Cheque Bounce)'),
      ipc: 'Sec 138 NI Act',
      bns: tr('Sec 138 NI Act (Special Law)', 'धारा 138 NI Act (विशेष कानून)'),
      ipcDesc: tr(
        'Demand notice within 30 days of dishonour memo; 15 days cure period.',
        'अनादरण मेमो के 30 दिनों के भीतर मांग नोटिस; भुगतान हेतु 15 दिनों की अवधि।'
      ),
      bnsDesc: tr(
        'Governed by the Negotiable Instruments Act alongside BNSS 2023 procedure.',
        'BNSS 2023 प्रक्रिया के साथ परक्राम्य लिखत अधिनियम (NI Act) द्वारा शासित।'
      ),
      punishment: tr(
        'Up to 2 Years Imprisonment or Fine up to 2x Amount',
        '2 वर्ष तक कारावास या राशि के दोगुने तक जुर्माना'
      ),
      bail: tr('Bailable', 'जमानती'),
      cognizable: tr('Non-Cognizable', 'असंज्ञेय'),
      court: tr('Metropolitan Magistrate / JMFC', 'महानगर मजिस्ट्रेट / प्रथम श्रेणी न्यायिक मजिस्ट्रेट'),
    },
    {
      id: 'cheating',
      name: tr('Cheating & Fraud', 'छल एवं धोखाधड़ी', 'फसवणूक (Cheating / Fraud)'),
      ipc: 'IPC 420',
      bns: 'BNS 318(4)',
      ipcDesc: tr(
        'Cheating and dishonestly inducing delivery of property under IPC 1860.',
        'IPC 1860 के अंतर्गत छल और बेईमानी से संपत्ति सुपुर्द करने के लिए प्रेरित करना।'
      ),
      bnsDesc: tr(
        'Restructured under BNS Section 318 addressing deception and fraud.',
        'छल और धोखाधड़ी से संबंधित BNS धारा 318 के अंतर्गत पुनर्गठित।'
      ),
      punishment: tr('Imprisonment up to 7 Years + Fine', '7 वर्ष तक कारावास + जुर्माना'),
      bail: tr('Non-Bailable', 'गैर-जमानती'),
      cognizable: tr('Cognizable', 'संज्ञेय'),
      court: tr('Magistrate of First Class', 'प्रथम श्रेणी मजिस्ट्रेट'),
    },
    {
      id: 'theft',
      name: tr('Theft & Snatching', 'चोरी एवं झपटमारी', 'चोरी (Theft & Snatching)'),
      ipc: 'IPC 379',
      bns: tr('BNS 303(2) & 304', 'BNS 303(2) और 304'),
      ipcDesc: tr(
        'Punishment for theft of movable property under IPC 1860.',
        'IPC 1860 के अंतर्गत चल संपत्ति की चोरी के लिए दंड।'
      ),
      bnsDesc: tr(
        'BNS 2023 adds explicit snatching provisions under Section 304.',
        'BNS 2023 की धारा 304 में झपटमारी के लिए स्पष्ट प्रावधान जोड़े गए हैं।'
      ),
      punishment: tr(
        'Imprisonment up to 3 Years or Community Service',
        '3 वर्ष तक कारावास या सामुदायिक सेवा'
      ),
      bail: tr('Non-Bailable', 'गैर-जमानती'),
      cognizable: tr('Cognizable', 'संज्ञेय'),
      court: tr('Any Magistrate', 'कोई भी मजिस्ट्रेट'),
    },
  ];

  const curr = offences[selectedOffence];

  return (
    <section className="py-14 sm:py-20 lg:min-h-[calc(100dvh-80px)] lg:flex lg:flex-col lg:justify-center bg-gradient-to-b from-[#0A192F] via-[#0F2547] to-[#081529] relative overflow-hidden border-t border-[#D4AF37]/30">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8 sm:space-y-10">
        <ScrollReveal>
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#FEF3C7] text-xs font-bold tracking-wide">
              <Compass className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>{tr('Statutory Reference Preview', 'विधिक संदर्भ झलक', 'कायदे संदर्भ झलक')}</span>
            </div>
            <h2 className="landing-section-title text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {tr(
                'Quick Statutory Reference: BNS 2023 vs IPC',
                'त्वरित विधिक संदर्भ: BNS 2023 बनाम IPC',
                'BNS २०२३ आणि IPC कलमे तुलना'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl mx-auto">
              {tr(
                'Preview indexed statutory mappings inside the NyaySetu Legal Library across criminal and special enactments.',
                'आपराधिक और विशेष अधिनियमों में न्यायसेतु विधिक पुस्तकालय में सूचीबद्ध धाराओं की तुलना देखें।',
                'न्यायसेतू कायदे ग्रंथालयात सूचीबद्ध भारतीय न्याय संहिता आणि प्रचलित कायद्यांची झलक.'
              )}
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-b from-[#13294B] via-[#0D1E38] to-[#081426] border border-[#D4AF37]/45 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.8)] overflow-hidden">
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#091529] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500/80 shrink-0" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#F59E0B]/80 shrink-0" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500/80 shrink-0" />
                <span className="ml-1.5 sm:ml-2 text-[11px] sm:text-xs font-mono text-slate-400 font-semibold tracking-wider truncate">
                  {tr('NYAYSETU LEGAL LIBRARY', 'न्यायसेतु विधिक पुस्तकालय')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/acts-browser')}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/40 text-[#FEF3C7] text-xs font-bold transition-all min-h-[38px]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                <span>{tr('Open Legal Library', 'संपूर्ण पुस्तकालय खोलें', 'संपूर्ण ग्रंथालय उघडा')}</span>
              </button>
            </div>

            <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
              <div className="space-y-2 sm:space-y-0">
                <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 sm:hidden">
                  <Scale className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span>{tr('Select Offence:', 'अपराध / विषय चुनें:', 'विषय निवडा:')}</span>
                </span>
                <div className="landing-scroll-pills sm:flex-wrap sm:overflow-visible sm:pb-0">
                  <span className="hidden sm:flex text-xs font-semibold text-slate-400 mr-1 items-center gap-1 shrink-0">
                    <Scale className="w-3.5 h-3.5 text-[#FBBF24]" />
                    <span>{tr('Select Offence:', 'अपराध / विषय चुनें:', 'विषय निवडा:')}</span>
                  </span>
                  {offences.map((off, idx) => (
                    <button
                      type="button"
                      key={off.id}
                      onClick={() => setSelectedOffence(idx)}
                      className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all border min-h-[36px] ${
                        selectedOffence === idx
                          ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#FEF3C7]'
                          : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/[0.06]'
                      }`}
                    >
                      {off.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-11 gap-3 sm:gap-4 items-center">
                <div className="lg:col-span-5 p-4 sm:p-6 rounded-2xl bg-[#0E1132]/90 border border-white/10 space-y-2.5 sm:space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-white/10 text-slate-300 text-[10px] sm:text-[11px] font-mono font-bold">
                      {tr('PRIOR REFERENCE', 'पूर्व संदर्भ')}
                    </span>
                    <span className="text-[11px] sm:text-xs text-slate-400 font-semibold">
                      {tr('IPC 1860 / Special Act', 'IPC 1860 / विशेष अधिनियम')}
                    </span>
                  </div>
                  <h4 className="text-lg sm:text-2xl font-black text-slate-200 tracking-tight break-words">
                    {curr.ipc}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{curr.ipcDesc}</p>
                </div>

                <div className="lg:col-span-1 flex items-center justify-center py-0.5 lg:py-1">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/50 flex items-center justify-center text-[#FBBF24]">
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 rotate-90 lg:rotate-0 transition-transform" />
                  </div>
                </div>

                <div className="lg:col-span-5 p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-[#121647] to-[#0D102E] border border-[#F59E0B]/60 space-y-2.5 sm:space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-[#F59E0B]/20 text-[#FBBF24] text-[10px] sm:text-[11px] font-mono font-bold">
                      {tr('BNS 2023 ENACTED', 'BNS 2023 लागू')}
                    </span>
                    <span className="text-[11px] sm:text-xs text-[#FEF3C7] font-semibold">
                      {tr('Current Statute', 'वर्तमान अधिनियम')}
                    </span>
                  </div>
                  <h4 className="text-lg sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#FEF3C7] via-[#F59E0B] to-[#E5C058] break-words">
                    {curr.bns}
                  </h4>
                  <p className="text-xs text-slate-200 leading-relaxed">{curr.bnsDesc}</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-start sm:items-center gap-3.5 sm:gap-5 w-full lg:w-auto">
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      {tr('Penalty', 'दंड')}
                    </span>
                    <span className="font-bold text-white leading-snug">{curr.punishment}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      {tr('Bail Status', 'जमानत स्थिति')}
                    </span>
                    <span className="font-bold text-amber-300">{curr.bail}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      {tr('Classification', 'वर्गीकरण')}
                    </span>
                    <span className="font-bold text-emerald-300">{curr.cognizable}</span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-mono">
                      {tr('Triable By', 'सुनवाई न्यायालय')}
                    </span>
                    <span className="font-bold text-sky-300">{curr.court}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/acts-browser')}
                  className="w-full lg:w-auto min-h-[42px] px-4 py-2.5 rounded-xl bg-[#F59E0B] text-[#080A1A] font-bold text-xs hover:brightness-110 transition-all flex items-center justify-center gap-1.5 shrink-0"
                >
                  <span>{tr('Browse Indian Acts', 'भारतीय अधिनियम पढ़ें', 'कायदे वाचा')}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

// ============================================================================
// MAIN LANDING PAGE COMPONENT
// ============================================================================
export const LandingPage = () => {
  const navigate = useNavigate();
  const { currentLocale: locale, setLanguage: setLocale } = useLanguage();
  const { isAuthenticated, selectRole } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [demoQuery, setDemoQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [heroMousePos, setHeroMousePos] = useState({ x: 50, y: 50 });

  // Contact Inquiry Form + Validation + Submission + Success Modal State
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    portalInterest: '',
    subject: '',
    message: '',
  });
  const [contactErrors, setContactErrors] = useState({});
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactSubmitError, setContactSubmitError] = useState('');
  const [showContactSuccessModal, setShowContactSuccessModal] = useState(false);
  const [lastSubmittedInquiry, setLastSubmittedInquiry] = useState(null);

  // Legal Policy Modal State ('privacy' | 'terms' | null)
  const [activePolicyModal, setActivePolicyModal] = useState(null);

  // Mobile Collapsible Footer Groups ('portals' | 'capabilities' | 'explore' | null)
  const [openFooterGroup, setOpenFooterGroup] = useState(null);

  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      if (
        videoRef.current.readyState >= 1 &&
        videoRef.current.duration > 4.2 &&
        videoRef.current.currentTime < 0.5
      ) {
        videoRef.current.currentTime = 4.15;
      }
      videoRef.current.play().catch((err) => {
        console.warn('Autoplay prevented or video loading:', err);
      });
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
      setShowBackToTop(window.scrollY > 350);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setHeroMousePos({ x, y });
  };

  const tr = (en, hi, mr = en) => translateText(locale, en, hi, mr);

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  ];

  const navItems = [
    { href: '#about', label: tr('About', 'हमारे बारे में', 'आमच्याबद्दल') },
    { href: '#portals', label: tr('Portals', 'पोर्टल', 'पोर्टल्स') },
    { href: '#features', label: tr('Features', 'विशेषताएँ', 'वैशिष्ट्ये') },
    { href: '#how-it-works', label: tr('How It Works', 'कार्यप्रणाली', 'कार्यपद्धती') },
    { href: '#plans', label: tr('Plans', 'योजनाएँ', 'योजना') },
    { href: '#contact', label: tr('Contact', 'संपर्क', 'संपर्क') },
  ];

  const mobileNavItems = [
    { href: '#portals', label: tr('Portals & Services', 'पोर्टल और सेवाएँ', 'पोर्टल्स व सेवा') },
    { href: '#features', label: tr('Core Features', 'मुख्य विशेषताएँ', 'प्रमुख वैशिष्ट्ये') },
    { href: '#about', label: tr('About', 'न्यायसेतु के बारे में', 'न्यायसेतू बद्दल') },
    { href: '#how-it-works', label: tr('How It Works', 'कार्यप्रणाली', 'कार्यपद्धती') },
    { href: '#plans', label: tr('Subscription Plans', 'सदस्यता योजनाएँ', 'सदस्यत्व योजना') },
    { href: '#contact', label: tr('Help & Support', 'सहायता और संपर्क', 'मदत व संपर्क') },
  ];

  const handlePortalEntry = async (role = AppConstants.roleAdvocate, mode = 'login') => {
    if (isAuthenticated) {
      await selectRole(role);
      navigate('/dashboard');
    } else {
      navigate(`/login?role=${encodeURIComponent(role)}&mode=${mode}`);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (demoQuery.trim()) {
      navigate(`/acts-browser?q=${encodeURIComponent(demoQuery.trim())}`);
    } else {
      navigate('/acts-browser');
    }
  };

  const validateContactForm = () => {
    const errors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedName = contactForm.name.trim();
    const trimmedEmail = contactForm.email.trim();
    const trimmedSubject = contactForm.subject.trim();
    const trimmedMessage = contactForm.message.trim();

    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 120) {
      errors.name = tr(
        'Please enter your full name (2 to 120 characters).',
        'कृपया अपना पूरा नाम दर्ज करें (2 से 120 अक्षर)।'
      );
    }
    if (!trimmedEmail || !emailPattern.test(trimmedEmail) || trimmedEmail.length > 160) {
      errors.email = tr('Please enter a valid email address.', 'कृपया एक मान्य ईमेल पता दर्ज करें।');
    }
    if (!['Advocate', 'Client', 'Citizen'].includes(contactForm.portalInterest)) {
      errors.portalInterest = tr(
        'Please select your portal interest (Advocate, Client, or Citizen).',
        'कृपया अपना संबंधित पोर्टल चुनें (अधिवक्ता, मुवक्किल या नागरिक)।'
      );
    }
    if (!trimmedSubject || trimmedSubject.length < 3 || trimmedSubject.length > 200) {
      errors.subject = tr(
        'Please enter a subject (3 to 200 characters).',
        'कृपया विषय दर्ज करें (3 से 200 अक्षर)।'
      );
    }
    if (!trimmedMessage || trimmedMessage.length < 10 || trimmedMessage.length > 3000) {
      errors.message = tr(
        'Please enter a message (10 to 3000 characters).',
        'कृपया संदेश दर्ज करें (10 से 3000 अक्षर)।'
      );
    }

    return errors;
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingContact) return;

    setContactSubmitError('');
    const errors = validateContactForm();
    if (Object.keys(errors).length > 0) {
      setContactErrors(errors);
      return;
    }

    setContactErrors({});
    setIsSubmittingContact(true);

    const inquiryData = {
      name: contactForm.name.trim(),
      email: contactForm.email.trim(),
      portalInterest: contactForm.portalInterest,
      subject: contactForm.subject.trim(),
      message: contactForm.message.trim(),
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'contactInquiries'), inquiryData);
      setLastSubmittedInquiry({
        name: inquiryData.name,
        portalInterest: inquiryData.portalInterest,
        subject: inquiryData.subject,
      });
      setShowContactSuccessModal(true);
      setContactForm({
        name: '',
        email: '',
        portalInterest: '',
        subject: '',
        message: '',
      });
    } catch (err) {
      console.error('Contact inquiry submission failed:', err);
      const code = err?.code || '';
      if (code === 'permission-denied') {
        setContactSubmitError(
          tr(
            'Unable to submit your inquiry right now. Please verify your details and try again.',
            'अभी आपकी पूछताछ सबमिट नहीं हो पा रही है। कृपया अपने विवरण की जाँच करें और पुनः प्रयास करें।'
          )
        );
      } else if (code === 'unavailable' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        setContactSubmitError(
          tr(
            'You appear to be offline or the service is temporarily unreachable. Please check your internet connection and try again.',
            'आप ऑफ़लाइन प्रतीत होते हैं या सेवा अस्थायी रूप से उपलब्ध नहीं है। कृपया अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।'
          )
        );
      } else {
        setContactSubmitError(
          tr(
            'Failed to submit your inquiry. Please try again in a moment.',
            'आपकी पूछताछ सबमिट करने में विफल। कृपया थोड़ी देर बाद पुनः प्रयास करें।'
          )
        );
      }
    } finally {
      setIsSubmittingContact(false);
    }
  };

  const clearContactError = (field) => {
    if (contactErrors[field]) {
      setContactErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const howItWorksSteps = [
    {
      step: '01',
      icon: UserCheck,
      title: tr('Choose Your Portal', 'अपना पोर्टल चुनें', 'तुमचे पोर्टल निवडा'),
      desc: tr(
        'Register or log in as Advocate, Client or Citizen.',
        'अधिवक्ता (Advocate), मुवक्किल (Client) या नागरिक (Citizen) के रूप में पंजीकरण या लॉगिन करें।',
        'वकील (Advocate), अशील (Client) किंवा नागरिक (Citizen) म्हणून नोंदणी किंवा लॉगिन करा.'
      ),
    },
    {
      step: '02',
      icon: Users,
      title: tr('Find & Connect', 'खोजें और जुड़ें', 'वकील शोधा व जोडा'),
      desc: tr(
        'Citizens can find advocates and submit consultation requests to their selected advocate.',
        'नागरिक अधिवक्ता खोज सकते हैं और अपने चुने हुए अधिवक्ता को परामर्श अनुरोध भेज सकते हैं।',
        'नागरिक वकील शोधू शकतात आणि त्यांच्या निवडलेल्या वकिलाला सल्लामसलत विनंती पाठवू शकतात.'
      ),
    },
    {
      step: '03',
      icon: Briefcase,
      title: tr('Consultation & Case Creation', 'परामर्श एवं केस निर्माण', 'सल्लामसलत व केस निर्मिती'),
      desc: tr(
        'Advocates review consultation requests, approve them and create legal cases when appropriate.',
        'अधिवक्ता परामर्श अनुरोधों की समीक्षा करते हैं, उन्हें स्वीकृत करते हैं और आवश्यकता अनुसार कानूनी मामले बनाते हैं।',
        'वकील सल्लामसलत विनंत्या तपासतात, त्या मंजूर करतात आणि योग्य असल्यास कायदेशीर केस तयार करतात.'
      ),
    },
    {
      step: '04',
      icon: Layers,
      title: tr('Manage & Track', 'प्रबंधन एवं ट्रैकिंग', 'व्यवस्थापन व मागोवा'),
      desc: tr(
        'Clients can view their cases, track case status, check hearing dates, upload documents and communicate with their advocates.',
        'मुवक्किल अपने मामले देख सकते हैं, केस की स्थिति ट्रैक कर सकते हैं, सुनवाई तिथियाँ जांच सकते हैं, दस्तावेज़ अपलोड कर सकते हैं और अपने अधिवक्ता से संवाद कर सकते हैं।',
        'अशील त्यांची प्रकरणे पाहू शकतात, केस स्थिती, सुनावणी तारखा तपासू शकतात, कागदपत्रे अपलोड करून वकिलांशी संवाद साधू शकतात.'
      ),
    },
  ];

  const subscriptionPlans = [
    {
      name: tr('Citizen & Client', 'नागरिक और मुवक्किल', 'नागरिक आणि क्लायंट'),
      tier: tr('Free Access', 'निःशुल्क प्रवेश'),
      priceLabel: tr('Free Access', 'निःशुल्क प्रवेश', 'मोफत प्रवेश'),
      subLabel: tr('Standard Portal Access', 'मानक पोर्टल प्रवेश', 'सध्याच्या पोर्टल मॉडेलनुसार'),
      desc: tr(
        'Access Citizen Portal legal awareness & consultation requests or track represented cases inside Client Portal.',
        'नागरिक पोर्टल पर विधिक जानकारी व परामर्श अनुरोध और मुवक्किल पोर्टल पर केस ट्रैकिंग के लिए निःशुल्क प्रवेश।',
        'नागरिकांसाठी वकील शोधणे, सल्ला बुक करणे व अशील केस ट्रॅकिंगसाठी मोफत पोर्टल प्रवेश.'
      ),
      features: [
        tr('Find Advocate & Book Consultation', 'अधिवक्ता खोजें और परामर्श बुक करें'),
        tr('Legal Information & Request Status', 'विधिक जानकारी और अनुरोध स्थिति'),
        tr('My Cases & Case Tracking', 'मेरे मामले और केस ट्रैकिंग'),
        tr('Hearing Dates, Document Upload & Messaging', 'सुनवाई तिथियाँ, दस्तावेज़ अपलोड और संदेश'),
      ],
      cta: tr('Get Started Free', 'निःशुल्क शुरू करें', 'मोफत सुरू करा'),
      role: AppConstants.roleCitizen,
      featured: false,
    },
    {
      name: tr('Advocate Starter', 'अधिवक्ता स्टार्टर', 'वकील स्टार्टर'),
      tier: tr('Subscription Plan', 'सदस्यता योजना'),
      priceLabel: tr('Coming Soon', 'जल्द आ रहा है', 'लवकरच येत आहे'),
      subLabel: tr('Pricing to be announced', 'मूल्य शीघ्र घोषित किया जाएगा', 'किंमत अद्याप अंतिम नाही'),
      desc: tr(
        'Essential chamber plan for individual advocates organizing cases, appointments, and documents.',
        'व्यक्तिगत अधिवक्ताओं के लिए केस, अपॉइंटमेंट्स और दस्तावेज़ व्यवस्थित करने की आवश्यक चैंबर योजना।',
        'स्वतंत्र वकिलांसाठी केस, क्लायंट व कोर्ट कॅलेंडर व्यवस्थापनाची आवश्यक योजना.'
      ),
      features: [
        tr('Case Management & Client Management', 'केस प्रबंधन और मुवक्किल प्रबंधन'),
        tr('Court Calendar & Appointments', 'कोर्ट कैलेंडर और अपॉइंटमेंट्स'),
        tr('Consultation Request Review', 'परामर्श अनुरोध समीक्षा'),
        tr('Document Management Workspace', 'दस्तावेज़ प्रबंधन कार्यक्षेत्र'),
      ],
      cta: tr('Continue to Advocate Portal', 'अधिवक्ता पोर्टल पर जाएँ', 'वकील पोर्टलमध्ये जा'),
      role: AppConstants.roleAdvocate,
      featured: false,
    },
    {
      name: tr('Advocate Pro', 'अधिवक्ता प्रो', 'वकील प्रो'),
      tier: tr('Subscription Plan', 'सदस्यता योजना'),
      priceLabel: tr('Coming Soon', 'जल्द आ रहा है', 'लवकरच येत आहे'),
      subLabel: tr('Pricing to be announced', 'मूल्य शीघ्र घोषित किया जाएगा', 'किंमत अद्याप अंतिम नाही'),
      desc: tr(
        'Comprehensive practice plan combining full case tracking, legal research, billing, and notifications.',
        'अधिवक्ताओं के लिए पूर्ण केस ट्रैकिंग, विधिक शोध, बिलिंग और सूचनाओं सहित व्यापक प्रैक्टिस योजना।',
        'वकिलांसाठी संपूर्ण केस व्यवस्थापन, कायदे संशोधन, शुल्क नोंदी व सूचना सुविधांसह योजना.'
      ),
      features: [
        tr('Everything in Advocate Starter', 'अधिवक्ता स्टार्टर की सभी सुविधाएँ'),
        tr('Full Consultation & Client Workflow', 'पूर्ण परामर्श और मुवक्किल कार्यप्रवाह'),
        tr('Legal Research (Acts & Judgments)', 'विधिक शोध (अधिनियम व निर्णय)'),
        tr('Fees & Payments + Notifications', 'शुल्क और भुगतान + सूचनाएँ'),
      ],
      cta: tr('Explore Advocate Portal', 'अधिवक्ता प्रो चुनें', 'वकील प्रो निवडा'),
      role: AppConstants.roleAdvocate,
      featured: true,
    },
  ];

  const faqItems = [
    {
      q: tr('What portals are included in NyaySetu?', 'न्यायसेतु में कौन-कौन से पोर्टल शामिल हैं?'),
      a: tr(
        'NyaySetu includes three dedicated portals: the Advocate Portal for legal practitioners, the Client Portal for clients tracking ongoing cases, and the Citizen Portal for citizens looking for advocates, consultations, and legal information.',
        'न्यायसेतु में तीन समर्पित पोर्टल शामिल हैं: विधिक पेशेवरों के लिए अधिवक्ता पोर्टल, चल रहे मामलों को ट्रैक करने वाले मुवक्किलों के लिए मुवक्किल पोर्टल, और अधिवक्ताओं, परामर्श व विधिक जानकारी की खोज करने वाले नागरिकों के लिए नागरिक पोर्टल।'
      ),
    },
    {
      q: tr(
        'How can Citizens find an Advocate and book a consultation?',
        'नागरिक अधिवक्ता कैसे खोज सकते हैं और परामर्श कैसे बुक कर सकते हैं?'
      ),
      a: tr(
        'Inside the Citizen Portal, use Find Advocate to browse listed advocates and open Book Consultation to choose an available date, time slot, and mode. Once submitted, you can monitor progress under Consultation Requests and Request Status.',
        'नागरिक पोर्टल के अंदर सूचीबद्ध अधिवक्ताओं को देखने के लिए "अधिवक्ता खोजें" का उपयोग करें और उपलब्ध तिथि, समय स्लॉट व माध्यम चुनने के लिए "परामर्श बुक करें" खोलें। सबमिट करने के बाद, आप "परामर्श अनुरोध" और "अनुरोध स्थिति" में प्रगति देख सकते हैं।'
      ),
    },
    {
      q: tr(
        'What can Clients track inside the Client Portal?',
        'मुवक्किल पोर्टल के अंदर मुवक्किल क्या-क्या ट्रैक कर सकते हैं?'
      ),
      a: tr(
        'Clients can access My Cases, track Case Tracking status updates, check upcoming Hearing Dates, use Advocate Messaging for direct communication, upload files via Document Upload, and review Consultation Details and Payment Records.',
        'मुवक्किल "मेरे मामले" देख सकते हैं, केस ट्रैकिंग अपडेट पा सकते हैं, आगामी सुनवाई तिथियाँ जांच सकते हैं, सीधे संवाद के लिए अधिवक्ता संदेश सेवा का उपयोग कर सकते हैं, दस्तावेज़ अपलोड कर सकते हैं तथा परामर्श विवरण और भुगतान रिकॉर्ड देख सकते हैं।'
      ),
    },
    {
      q: tr(
        'What features are available in the Advocate Portal?',
        'अधिवक्ता पोर्टल में कौन-सी सुविधाएँ उपलब्ध हैं?'
      ),
      a: tr(
        'The Advocate Portal provides Case Management, Client Management, Court Calendar, Appointments, Consultation request review and approval, Legal Research (indexed Indian Acts and Judgments), Documents, Fees & Payments, and Notifications.',
        'अधिवक्ता पोर्टल में केस प्रबंधन, मुवक्किल प्रबंधन, कोर्ट कैलेंडर, अपॉइंटमेंट्स, परामर्श अनुरोध समीक्षा व स्वीकृति, विधिक शोध (सूचीबद्ध भारतीय अधिनियम और निर्णय), दस्तावेज़, शुल्क और भुगतान तथा सूचनाएँ उपलब्ध हैं।'
      ),
    },
    {
      q: tr(
        'How are user accounts and personal data managed?',
        'उपयोगकर्ता खातों और व्यक्तिगत डेटा का प्रबंधन कैसे किया जाता है?'
      ),
      a: tr(
        'NyaySetu provides secure account access with role-based dashboards (Advocate, Client, or Citizen). Your case management records, consultation requests, documents, and payment details remain organized inside your protected, personalized workspace.',
        'न्यायसेतु भूमिका-आधारित डैशबोर्ड (अधिवक्ता, मुवक्किल या नागरिक) के साथ सुरक्षित खाता प्रवेश प्रदान करता है। आपके केस प्रबंधन रिकॉर्ड, परामर्श अनुरोध, दस्तावेज़ और भुगतान विवरण आपके सुरक्षित व्यक्तिगत कार्यक्षेत्र में व्यवस्थित रहते हैं।'
      ),
    },
  ];

  return (
    <div className="landing-page-root min-h-screen bg-[#061427] text-white selection:bg-[#F59E0B] selection:text-[#080A1A] overflow-x-hidden font-sans">
      {/* 0. TOP SCROLL PROGRESS BAR */}
      <div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#F59E0B] via-[#FFFBEB] to-[#FBBF24] z-[100] transition-all duration-75 origin-left pointer-events-none"
        style={{ transform: `scaleX(${scrollProgress / 100})`, transformOrigin: '0% 50%' }}
      />

      {/* ===================================================================== */}
      {/* 1. STICKY TOP NAVIGATION BAR                                          */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-50 bg-[#061427]/95 backdrop-blur-md border-b border-[#D4AF37]/25 transition-all">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & Title */}
          <div
            onClick={() => {
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group shrink-0 min-w-0"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full p-0.5 bg-gradient-to-tr from-[#F59E0B] via-[#FFFBEB] to-[#8C6810] shadow-[0_0_15px_rgba(245,158,11,0.35)] group-hover:scale-105 transition-transform duration-300 shrink-0">
              <img
                src={nyaysetuLogoImg}
                alt="NyaySetu Emblem"
                className="w-full h-full object-cover rounded-full bg-[#0D102E]"
              />
            </div>
            <div className="whitespace-nowrap min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base sm:text-xl tracking-[0.1em] sm:tracking-[0.12em] text-transparent bg-clip-text bg-gradient-to-r from-[#FEF3C7] via-[#F59E0B] to-[#E5C058]">
                  NYAYSETU
                </span>
                <span className="text-xs font-semibold text-slate-300 hidden sm:inline">
                  न्यायसेतू
                </span>
              </div>
              <p className="text-[9.5px] sm:text-[10px] tracking-wider text-slate-400 font-medium -mt-0.5 truncate">
                {tr('Digital Legal Ecosystem', 'डिजिटल विधिक इकोसिस्टम', 'डिजिटल विधी व्यासपीठ')}
              </p>
            </div>
          </div>

          {/* Center Nav Links (Desktop) */}
          <GooeyNav items={navItems} />

          {/* Right Actions (Tablet/Desktop) */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-medium text-slate-200 transition-all whitespace-nowrap min-h-[38px]"
                title={tr('Change Language', 'भाषा बदलें')}
              >
                <Globe className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span className="uppercase font-bold tracking-wider">{locale}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-[#0D1E38] border border-[#F59E0B]/40 rounded-xl shadow-2xl py-1 z-50 animate-fadeIn">
                  {languages.map((l) => (
                    <button
                      type="button"
                      key={l.code}
                      onClick={() => {
                        setLocale(l.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors ${
                        locale === l.code
                          ? 'bg-[#F59E0B]/20 text-[#FEF3C7] font-bold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span>{l.name}</span>
                      <span className="text-[11px]">{l.flag}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#C99E2A] hover:brightness-110 text-[#080A1A] font-bold text-xs shadow-[0_2px_12px_rgba(245,158,11,0.3)] transition-all active:scale-95 whitespace-nowrap"
              >
                <LayoutDashboard className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{tr('Launch Dashboard', 'डैशबोर्ड खोलें', 'डॅशबोर्ड उघडा')}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="px-4 py-2 rounded-xl border border-white/20 hover:border-[#F59E0B]/70 text-slate-100 hover:text-white text-xs font-semibold hover:bg-white/5 transition-all whitespace-nowrap"
                >
                  {tr('Sign In', 'साइन इन', 'साइन इन')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/login?mode=register')}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#C99E2A] hover:brightness-110 text-[#080A1A] font-bold text-xs shadow-[0_2px_12px_rgba(245,158,11,0.3)] transition-all active:scale-95 whitespace-nowrap"
                >
                  <span>{tr('Get Started', 'शुरू करें', 'सुरू करा')}</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger (Accessible 44x44 touch target) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="xl:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white/5 text-[#FBBF24] border border-white/15 hover:bg-white/10 active:scale-95 transition-all shrink-0"
            title="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="landing-mobile-drawer xl:hidden bg-[#08172E]/98 backdrop-blur-lg border-b border-[#D4AF37]/30 px-4 pt-3 pb-6 space-y-4 animate-fadeIn shadow-2xl">
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1 text-sm font-medium text-slate-200">
              {mobileNavItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3.5 min-h-[44px] rounded-xl hover:bg-white/5 active:bg-white/10 hover:text-[#FBBF24] flex items-center justify-between transition-colors"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#D4AF37]/70" />
                </a>
              ))}
            </nav>

            <div className="pt-3 border-t border-white/10 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <span className="text-xs font-medium text-slate-400">Language / भाषा:</span>
                <div className="flex flex-wrap gap-1.5">
                  {languages.map((l) => (
                    <button
                      type="button"
                      key={l.code}
                      onClick={() => setLocale(l.code)}
                      className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold transition-colors ${
                        locale === l.code
                          ? 'bg-[#F59E0B] text-[#080A1A]'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {l.name}
                    </button>
                  ))}
                </div>
              </div>

              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/dashboard');
                  }}
                  className="w-full min-h-[44px] py-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-center font-bold text-xs text-[#080A1A] shadow-md flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{tr('Launch Dashboard', 'डैशबोर्ड खोलें', 'डॅशबोर्ड उघडा')}</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/login');
                    }}
                    className="min-h-[44px] py-3 rounded-xl border border-white/25 text-center font-bold text-xs text-white hover:bg-white/5 active:scale-95 transition-all"
                  >
                    {tr('Sign In', 'साइन इन', 'साइन इन')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/login?mode=register');
                    }}
                    className="min-h-[44px] py-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-center font-bold text-xs text-[#080A1A] shadow-md active:scale-95 transition-all"
                  >
                    {tr('Get Started', 'शुरू करें', 'सुरू करा')}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ===================================================================== */}
      {/* 2. HERO SECTION (VIDEO BACKGROUND + 3 PORTAL FLOWS)                   */}
      {/* ===================================================================== */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative min-h-[calc(100dvh-64px)] sm:min-h-[calc(100dvh-80px)] flex items-center justify-center pt-8 pb-8 sm:pt-10 sm:pb-10 overflow-hidden"
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          <video
            ref={videoRef}
            src={heroLegalVideo}
            poster={supremeCourtLadyJusticeImg}
            preload="auto"
            onLoadedMetadata={(e) => {
              if (e.currentTarget.duration > 4.2 && e.currentTarget.currentTime < 0.5) {
                e.currentTarget.currentTime = 4.15;
              }
            }}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover object-center scale-105 opacity-95 filter brightness-[0.82] contrast-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061427] via-[#061427]/55 sm:via-[#061427]/35 to-[#061427]/75 sm:to-[#061427]/65" />
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle 500px at ${heroMousePos.x}% ${heroMousePos.y}%, rgba(245, 158, 11, 0.1) 0%, transparent 70%)`,
            }}
          />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center">
          <div className="flex flex-col items-center space-y-5 sm:space-y-6">
            {/* Platform Identity Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#0A192F]/85 border border-[#F59E0B]/50 shadow-lg backdrop-blur-md animate-fadeIn animate-pulse-gold max-w-full">
              <Scale className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
              <span className="text-[11px] sm:text-[13px] font-semibold text-[#FEF3C7] tracking-wide">
                {tr(
                  'Unified Legal Platform for Advocates, Clients & Citizens',
                  'अधिवक्ताओं, मुवक्किलों और नागरिकों के लिए एकीकृत विधिक मंच',
                  'वकील, क्लायंट आणि नागरिकांसाठी एकात्मिक विधी पोर्टल'
                )}
              </span>
            </div>

            {/* Required Headline */}
            <h1 className="landing-hero-title text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-white max-w-4xl">
              {locale === 'hi' ? (
                <>
                  न्याय सबके लिए, <br className="hidden min-[360px]:inline" />
                  <span className="animate-shimmer-text">सशक्त भारत।</span>
                </>
              ) : locale === 'mr' ? (
                <>
                  न्याय सर्वांसाठी, <br className="hidden min-[360px]:inline" />
                  <span className="animate-shimmer-text">तंत्रज्ञानाने सक्षम.</span>
                </>
              ) : (
                <>
                  Democratizing Justice. <br className="hidden min-[360px]:inline" />
                  <span className="animate-shimmer-text">Empowering India.</span>
                </>
              )}
            </h1>

            {/* Subtitle */}
            <p className="landing-hero-subtitle text-sm sm:text-base lg:text-lg text-slate-100 font-normal leading-relaxed max-w-2xl mx-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {tr(
                'NyaySetu connects Advocates, Clients, and Citizens through structured case management, consultation booking, hearing date tracking, document sharing, and indexed Indian statutory research.',
                'न्यायसेतु अधिवक्ताओं, मुवक्किलों और नागरिकों को जोड़ता है — व्यवस्थित केस प्रबंधन, परामर्श बुकिंग, सुनवाई तिथियों की ट्रैकिंग, दस्तावेज़ साझाकरण और भारतीय कानून शोध के साथ।',
                'न्यायसेतू वकील, क्लायंट आणि नागरिकांना एकत्र आणते — केस व्यवस्थापन, सुनावणी तारखा, सल्लामसलत विनंत्या, दस्तऐवज अपलोड आणि भारतीय कायदे संशोधनासह.'
              )}
            </p>

            {/* Bare Acts Quick Search */}
            <form
              onSubmit={handleSearchSubmit}
              className="landing-hero-search-form w-full max-w-2xl flex items-center gap-1.5 sm:gap-2 bg-[#09172E]/90 backdrop-blur-md border border-[#F59E0B]/55 rounded-2xl p-1.5 sm:p-2 shadow-[0_12px_40px_rgba(0,0,0,0.55)] focus-within:ring-2 focus-within:ring-[#F59E0B]/60 transition-all duration-300"
            >
              <div className="pl-2.5 sm:pl-3.5 pr-1 text-slate-400 shrink-0">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#FBBF24]" />
              </div>
              <input
                type="text"
                value={demoQuery}
                onChange={(e) => setDemoQuery(e.target.value)}
                placeholder={tr(
                  'Search Bare Acts (e.g., BNS 103, Sec 138)...',
                  'बेयर एक्ट खोजें (जैसे BNS 103, Sec 138)...',
                  'कायदा किंवा कलम शोधा (उदा. BNS 103, Sec 138)...'
                )}
                className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-300 outline-none font-medium py-2"
              />
              <button
                type="submit"
                className="landing-hero-search-btn min-h-[40px] sm:min-h-[44px] px-4 py-2 sm:px-6 sm:py-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#080A1A] font-bold text-xs sm:text-sm transition-all hover:brightness-105 active:scale-95 shrink-0 shadow-md whitespace-nowrap"
              >
                {tr('Search Act', 'खोजें', 'शोधा')}
              </button>
            </form>

            {/* Quick Statute Tags */}
            <div className="w-full flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-300 font-medium flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span className="text-[11px] text-[#FBBF24] font-semibold">
                  {tr('Quick Search:', 'त्वरित खोज:', 'द्रुत शोध:')}
                </span>
              </span>
              {[
                { label: tr('BNS 103', 'BNS 103 (हत्या)', 'BNS १०३ (खून)'), query: 'BNS 103' },
                { label: tr('Sec 138 NI Act', 'धारा 138 (चेक बाउंस)', 'कलम १३८ (चेक बाऊन्स)'), query: 'Sec 138' },
                { label: tr('BNSS 173 (FIR)', 'BNSS 173 (FIR)', 'BNSS १७३ (FIR)'), query: 'BNSS 173' },
                { label: tr('Consumer Protection Act', 'उपभोक्ता संरक्षण अधिनियम', 'ग्राहक हक्क कायदा'), query: 'Consumer' },
              ].map((pill, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setDemoQuery(pill.query);
                    navigate(`/acts-browser?q=${encodeURIComponent(pill.query)}`);
                  }}
                  className="px-3 py-1.5 min-h-[34px] rounded-full bg-white/[0.06] hover:bg-[#F59E0B]/20 border border-white/15 hover:border-[#F59E0B]/60 text-slate-200 hover:text-[#FEF3C7] text-[11px] font-medium transition-all active:scale-95"
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Three Clear Portal Buttons */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 pt-2">
              <button
                type="button"
                onClick={() => handlePortalEntry(AppConstants.roleAdvocate, 'login')}
                className="w-full sm:w-auto min-h-[46px] px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#080A1A] font-bold text-sm shadow-lg hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] hover:brightness-105 hover:scale-[1.03] transition-all active:scale-95 flex items-center justify-center gap-2 group whitespace-nowrap"
              >
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>{tr('Advocate Portal', 'अधिवक्ता पोर्टल', 'वकील पोर्टल')}</span>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => handlePortalEntry(AppConstants.roleClient, 'login')}
                className="w-full sm:w-auto min-h-[46px] px-6 py-3.5 rounded-xl bg-[#0D1E38]/90 hover:bg-[#13294B] text-white font-bold text-sm border border-sky-400/40 hover:border-sky-300 shadow-lg backdrop-blur-sm hover:scale-[1.03] transition-all active:scale-95 flex items-center justify-center gap-2 group whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{tr('Client Portal', 'मुवक्किल पोर्टल', 'क्लायंट पोर्टल')}</span>
                <ArrowRight className="w-4 h-4 text-sky-300 shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => handlePortalEntry(AppConstants.roleCitizen, 'login')}
                className="w-full sm:w-auto min-h-[46px] px-6 py-3.5 rounded-xl bg-[#0D1E38]/90 hover:bg-[#13294B] text-white font-bold text-sm border border-emerald-400/40 hover:border-emerald-300 shadow-lg backdrop-blur-sm hover:scale-[1.03] transition-all active:scale-95 flex items-center justify-center gap-2 group whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{tr('Citizen Portal', 'नागरिक पोर्टल', 'नागरिक पोर्टल')}</span>
                <ArrowRight className="w-4 h-4 text-emerald-300 shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Verified Capability Badges */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-slate-200 font-medium">
              <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#09172E]/80 border border-white/15 backdrop-blur-sm">
                <Scale className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FBBF24] shrink-0" />
                <span>{tr('3 Dedicated Portals', '3 समर्पित पोर्टल', '३ समर्पित पोर्टल्स')}</span>
              </span>
              <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#09172E]/80 border border-white/15 backdrop-blur-sm">
                <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FBBF24] shrink-0" />
                <span>{tr('BNS, BNSS & BSA 2023', 'BNS, BNSS और BSA 2023', 'BNS, BNSS व BSA २०२३')}</span>
              </span>
              <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#09172E]/80 border border-white/15 backdrop-blur-sm">
                <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400 shrink-0" />
                <span>{tr('English, हिन्दी & मराठी', 'English, हिन्दी और मराठी', 'इंग्रजी, हिन्दी व मराठी')}</span>
              </span>
              <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#09172E]/80 border border-white/15 backdrop-blur-sm">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
                <span>{tr('Secure Portal Access', 'सुरक्षित पोर्टल प्रवेश', 'सुरक्षित पोर्टल प्रवेश')}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. FACTUAL PLATFORM OVERVIEW STRIP                                    */}
      {/* ===================================================================== */}
      <section className="py-10 sm:py-12 bg-gradient-to-b from-[#FAF6EE] to-[#F3ECE0] border-y border-[#D4AF37]/30 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 text-center items-stretch">
            <ScrollReveal delay={0} className="h-full">
              <div className="h-full min-w-0 p-4 sm:p-6 rounded-2xl bg-white border border-[#E2D9C8] hover:border-[#D4AF37] shadow-[0_6px_20px_-6px_rgba(10,25,47,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-center">
                <div className="w-10 h-10 mx-auto mb-2.5 sm:mb-3 rounded-xl bg-[#D4AF37]/15 flex items-center justify-center text-[#9A6F09] border border-[#D4AF37]/30">
                  <Users className="w-5 h-5" />
                </div>
                <p className="landing-stat-value text-xl sm:text-3xl font-extrabold text-[#0A192F]">
                  {tr('3 Portals', '3 पोर्टल')}
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#9A6F09] mt-1">
                  {tr('Advocate • Client • Citizen', 'अधिवक्ता • मुवक्किल • नागरिक', 'भूमिकेनुसार कार्यप्रवाह')}
                </p>
                <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">
                  {tr(
                    'Role-tailored registration & workspace',
                    'भूमिका-आधारित पंजीकरण और कार्यक्षेत्र',
                    'प्रत्येक वापरकर्त्यासाठी स्वतंत्र व्यवस्था'
                  )}
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={80} className="h-full">
              <div className="h-full min-w-0 p-4 sm:p-6 rounded-2xl bg-white border border-[#E2D9C8] hover:border-[#D4AF37] shadow-[0_6px_20px_-6px_rgba(10,25,47,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-center">
                <div className="w-10 h-10 mx-auto mb-2.5 sm:mb-3 rounded-xl bg-[#D4AF37]/15 flex items-center justify-center text-[#9A6F09] border border-[#D4AF37]/30">
                  <BookOpen className="w-5 h-5" />
                </div>
                <p className="landing-stat-value text-xl sm:text-3xl font-extrabold text-[#0A192F]">
                  {tr('20 Statutes', '20 अधिनियम')}
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#9A6F09] mt-1">
                  {tr('Indexed Legal Library', 'सूचीबद्ध विधिक पुस्तकालय', 'सूचीबद्ध कायदे ग्रंथालय')}
                </p>
                <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">
                  {tr(
                    'Constitution, BNS, BNSS, BSA & more',
                    'संविधान, BNS, BNSS, BSA और अन्य',
                    'संविधान, BNS, BNSS, BSA व विविध कायदे'
                  )}
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={160} className="h-full">
              <div className="h-full min-w-0 p-4 sm:p-6 rounded-2xl bg-white border border-[#D4AF37] shadow-[0_10px_28px_-6px_rgba(212,175,55,0.2)] sm:-translate-y-1 transition-all duration-300 flex flex-col justify-center">
                <div className="w-10 h-10 mx-auto mb-2.5 sm:mb-3 rounded-xl bg-blue-600/10 flex items-center justify-center text-[#1B3B6F] border border-blue-600/20">
                  <Globe className="w-5 h-5" />
                </div>
                <p className="landing-stat-value text-xl sm:text-3xl font-extrabold text-[#0A192F]">
                  {tr('3 Languages', '3 भाषाएँ')}
                </p>
                <p className="text-xs sm:text-sm font-bold text-[#1B3B6F] mt-1">
                  {tr('English, हिन्दी & मराठी', 'English, हिन्दी और मराठी', 'त्रिभाषिक इंटरफेस')}
                </p>
                <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">
                  {tr(
                    'Accessible interface across regions',
                    'सभी क्षेत्रों के लिए सुलभ इंटरफ़ेस',
                    'नागरिक व वकिलांसाठी सहज वापर'
                  )}
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={240} className="h-full">
              <div className="h-full min-w-0 p-4 sm:p-6 rounded-2xl bg-white border border-[#E2D9C8] hover:border-emerald-600 shadow-[0_6px_20px_-6px_rgba(10,25,47,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-center">
                <div className="w-10 h-10 mx-auto mb-2.5 sm:mb-3 rounded-xl bg-emerald-600/10 flex items-center justify-center text-emerald-700 border border-emerald-600/25">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <p className="landing-stat-value text-xl sm:text-3xl font-extrabold text-[#0A192F]">
                  {tr('Secure Access', 'सुरक्षित प्रवेश', 'सुरक्षित प्रवेश')}
                </p>
                <p className="text-xs sm:text-sm font-bold text-emerald-700 mt-1">
                  {tr('Role-Based Permissions', 'भूमिका-आधारित अनुमतियाँ', 'भूमिकेनुसार परवानग्या')}
                </p>
                <p className="text-[11px] text-[#475569] mt-0.5 leading-snug">
                  {tr(
                    'Protected accounts and personalized workspaces.',
                    'सुरक्षित खाते और व्यक्तिगत कार्यक्षेत्र।',
                    'संरक्षित खाती आणि वैयक्तिक कार्यस्थळे.'
                  )}
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. DEDICATED PORTALS SECTION (#portals)                               */}
      {/* ===================================================================== */}
      <section id="portals" className="py-16 sm:py-20 lg:py-20 lg:min-h-[calc(100dvh-80px)] lg:flex lg:flex-col lg:justify-center bg-[#EEF2F8] border-b border-slate-200 relative">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <ScrollReveal>
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A6F09]">
                {tr('Role-Based Legal Portals', 'भूमिका-आधारित विधिक पोर्टल', 'एकात्मिक विधी पोर्टल्स')}
              </span>
              <h2 className="landing-section-title text-2xl sm:text-4xl font-bold tracking-tight text-[#0A192F]">
                {tr(
                  'Three Purpose-Built Portals for One Legal Ecosystem',
                  'एक विधिक तंत्र के लिए तीन समर्पित पोर्टल',
                  'प्रत्येक वापरकर्त्यासाठी स्वतंत्र व सुटसुटीत पोर्टल'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {tr(
                  'Dedicated workflows engineered specifically for Advocates, Clients, and Citizens.',
                  'अधिवक्ताओं, मुवक्किलों और नागरिकों के लिए विशेष रूप से तैयार कार्यप्रवाह।',
                  'वकील, क्लायंट आणि नागरिकांसाठी आवश्यक सर्व साधने थेट त्यांच्या पोर्टलमध्ये उपलब्ध आहेत.'
                )}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-4 lg:gap-8">
            <HoloPersonaCard
              index={0}
              theme="gold"
              icon={Briefcase}
              title={tr('Advocate Portal', 'अधिवक्ता पोर्टल', 'वकील पोर्टल (Advocate Portal)')}
              subtitle={tr('For Practicing Advocates', 'प्रैक्टिस करने वाले अधिवक्ताओं के लिए', 'सराव करणाऱ्या वकिलांसाठी')}
              features={[
                tr('Case Management', 'केस प्रबंधन'),
                tr('Client Management', 'मुवक्किल प्रबंधन'),
                tr('Court Calendar', 'कोर्ट कैलेंडर'),
                tr('Appointments', 'अपॉइंटमेंट्स'),
                tr('Consultation', 'परामर्श अनुरोध'),
                tr('Legal Research', 'विधिक शोध'),
                tr('Documents', 'दस्तावेज़ प्रबंधन'),
                tr('Fees & Payments', 'शुल्क और भुगतान'),
                tr('Notifications', 'सूचनाएँ'),
              ]}
              buttonText={
                isAuthenticated
                  ? tr('Open Advocate Portal', 'अधिवक्ता पोर्टल खोलें', 'वकील पोर्टल उघडा')
                  : tr('Advocate Login / Register', 'अधिवक्ता लॉगिन / पंजीकरण', 'वकील लॉगिन / नोंदणी')
              }
              onButtonClick={() => handlePortalEntry(AppConstants.roleAdvocate, 'login')}
            />

            <HoloPersonaCard
              index={1}
              theme="blue"
              icon={ShieldCheck}
              title={tr('Client Portal', 'मुवक्किल पोर्टल', 'क्लायंट पोर्टल (Client Portal)')}
              subtitle={tr('For Active Legal Clients', 'सक्रिय मुवक्किलों और पक्षकारों के लिए', 'सक्रिय अशील व पक्षकारांसाठी')}
              features={[
                tr('My Cases', 'मेरे मामले (My Cases)'),
                tr('Case Tracking', 'केस ट्रैकिंग'),
                tr('Hearing Dates', 'सुनवाई तिथियाँ'),
                tr('Advocate Messaging', 'अधिवक्ता संदेश सेवा'),
                tr('Document Upload', 'दस्तावेज़ अपलोड'),
                tr('Consultation Details', 'परामर्श विवरण'),
                tr('Payment Records', 'भुगतान रिकॉर्ड'),
              ]}
              buttonText={
                isAuthenticated
                  ? tr('Open Client Portal', 'मुवक्किल पोर्टल खोलें', 'क्लायंट पोर्टल उघडा')
                  : tr('Client Login / Register', 'मुवक्किल लॉगिन / पंजीकरण', 'क्लायंट लॉगिन / नोंदणी')
              }
              onButtonClick={() => handlePortalEntry(AppConstants.roleClient, 'login')}
            />

            <HoloPersonaCard
              index={2}
              theme="emerald"
              icon={Users}
              title={tr('Citizen Portal', 'नागरिक पोर्टल', 'नागरिक पोर्टल (Citizen Portal)')}
              subtitle={tr('For Citizens & Public Access', 'नागरिकों और जन-सुलभता के लिए', 'नागरिक व कायदेशीर मदतीसाठी')}
              features={[
                tr('Find Advocate', 'अधिवक्ता खोजें'),
                tr('Book Consultation', 'परामर्श बुक करें'),
                tr('Legal Information', 'विधिक जानकारी'),
                tr('Consultation Requests', 'परामर्श अनुरोध'),
                tr('Request Status', 'अनुरोध स्थिति'),
              ]}
              buttonText={
                isAuthenticated
                  ? tr('Open Citizen Portal', 'नागरिक पोर्टल खोलें', 'नागरिक पोर्टल उघडा')
                  : tr('Citizen Login / Register', 'नागरिक लॉगिन / पंजीकरण', 'नागरिक लॉगिन / नोंदणी')
              }
              onButtonClick={() => handlePortalEntry(AppConstants.roleCitizen, 'login')}
            />
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. ABOUT NYAYSETU SECTION (#about)                                    */}
      {/* ===================================================================== */}
      <section
        id="about"
        className="relative overflow-hidden py-16 sm:py-24 lg:py-20 lg:min-h-[calc(100dvh-80px)] lg:flex lg:flex-col lg:justify-center bg-gradient-to-b from-[#FAF9F6] via-[#FDFBF7] to-[#F5EFE3] border-b border-[#E2D9C8]"
      >
        {/* Subtle Decorative Background Accents */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#D4AF37]/10 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#0A192F]/[0.04] blur-[100px]" />
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37]/45 to-transparent" />

        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column: Narrative + Feature Cards */}
              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-3.5">
                  <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-[#D4AF37]/40 shadow-[0_2px_10px_rgba(212,175,55,0.12)]">
                    <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A6F09]">
                      {tr('About NyaySetu', 'न्यायसेतु के बारे में', 'न्यायसेतू बद्दल')}
                    </span>
                  </div>

                  <h2 className="landing-section-title text-[22px] min-[380px]:text-2xl sm:text-4xl lg:text-[2.5rem] font-extrabold tracking-tight text-[#0A192F] leading-[1.2] break-words">
                    {locale === 'hi' ? (
                      <>
                        संविधान के अनुच्छेद 39A से प्रेरित{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9A6F09] via-[#C99E2A] to-[#8C6207]">
                          एक डिजिटल विधिक सेतु
                        </span>
                      </>
                    ) : locale === 'mr' ? (
                      'संविधानाच्या कलम ३९-अ ने प्रेरित आधुनिक विधी सेतू'
                    ) : (
                      <>
                        Bridging Citizens, Clients &amp; Counsel{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#9A6F09] via-[#C99E2A] to-[#8C6207]">
                          Under One Digital Roof
                        </span>
                      </>
                    )}
                  </h2>

                  <div className="h-[3px] w-20 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-transparent" />
                </div>

                <p className="text-sm sm:text-[15px] text-[#475569] leading-[1.75]">
                  {tr(
                    'Inspired by Article 39A of the Constitution of India on equal access to justice, NyaySetu streamlines how legal services are discovered, coordinated, and tracked. Advocates manage cases and billing, Clients monitor hearing dates and documents, and Citizens connect with counsel and legal information.',
                    'भारतीय संविधान के अनुच्छेद 39A के समान न्याय के सिद्धांत से प्रेरित, न्यायसेतु विधिक सेवाओं को खोजने, समन्वय करने और ट्रैक करने की प्रक्रिया को सरल बनाता है। अधिवक्ता केस और बिलिंग प्रबंधित करते हैं, मुवक्किल सुनवाई तिथियाँ और दस्तावेज़ देखते हैं, तथा नागरिक अधिवक्ताओं व विधिक जानकारी से जुड़ते हैं।',
                    'भारतीय संविधानाच्या कलम ३९-अ च्या समान न्याय व विधी सुलभतेच्या तत्त्वावर आधारित न्यायसेतू तयार केले आहे. यामुळे नागरिक सोप्या भाषेत कायदे समजू शकतात, क्लायंट केसची स्थिती पाहू शकतात आणि वकील आपले संपूर्ण कामकाज एकाच ठिकाणी व्यवस्थित ठेवू शकतात.'
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="relative p-5 rounded-2xl bg-white border border-[#E5DEC9] hover:border-[#D4AF37] shadow-[0_8px_24px_-10px_rgba(10,25,47,0.08)] hover:shadow-[0_16px_32px_-12px_rgba(212,175,55,0.25)] hover:-translate-y-0.5 transition-all duration-300 space-y-2.5 group overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#D4AF37]/80 via-[#F59E0B]/40 to-transparent" />
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37]/20 to-[#F59E0B]/10 border border-[#D4AF37]/35 flex items-center justify-center text-[#9A6F09] shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <Landmark className="w-5 h-5" />
                      </div>
                      <p className="text-[13px] font-bold text-[#0A192F] group-hover:text-[#9A6F09] transition-colors">
                        {tr('Constitutional Awareness', 'संवैधानिक जागरूकता')}
                      </p>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {tr(
                        'Accessible statutory information covering the Constitution of India, BNS, BNSS, and BSA 2023.',
                        'भारत के संविधान, BNS, BNSS और BSA 2023 से जुड़ी सुलभ विधिक जानकारी।'
                      )}
                    </p>
                  </div>

                  <div className="relative p-5 rounded-2xl bg-white border border-[#E5DEC9] hover:border-[#0A192F]/60 shadow-[0_8px_24px_-10px_rgba(10,25,47,0.08)] hover:shadow-[0_16px_32px_-12px_rgba(10,25,47,0.16)] hover:-translate-y-0.5 transition-all duration-300 space-y-2.5 group overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#0A192F]/75 via-[#1E3A6D]/40 to-transparent" />
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0A192F]/[0.06] border border-[#0A192F]/15 flex items-center justify-center text-[#0A192F] shrink-0 group-hover:scale-105 transition-transform duration-300">
                        <Layers className="w-5 h-5 text-[#9A6F09]" />
                      </div>
                      <p className="text-[13px] font-bold text-[#0A192F] group-hover:text-[#9A6F09] transition-colors">
                        {tr('Structured Case Workflow', 'व्यवस्थित केस कार्यप्रवाह')}
                      </p>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {tr(
                        'Unified tracking for consultation requests, case stages, documents, and payment records.',
                        'परामर्श अनुरोधों, केस चरणों, दस्तावेज़ों और भुगतान रिकॉर्ड की एकीकृत ट्रैकिंग।'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Premium Guiding Principles Card */}
              <div className="lg:col-span-6">
                <div className="relative p-5 sm:p-8 lg:p-9 rounded-3xl bg-gradient-to-br from-[#07152B] via-[#0C2142] to-[#132E57] border border-[#D4AF37]/50 hover:border-[#F59E0B]/80 shadow-[0_24px_60px_-15px_rgba(6,20,39,0.55)] hover:shadow-[0_28px_70px_-14px_rgba(6,20,39,0.7),0_0_30px_rgba(212,175,55,0.18)] hover:-translate-y-1 transition-all duration-300 space-y-5 sm:space-y-6 overflow-hidden group">
                  <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F59E0B]/80 to-transparent" />
                  <div className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-[#F59E0B]/10 blur-3xl" />

                  <div className="relative z-10 flex items-center gap-4">
                    <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#F59E0B]/25 to-[#D4AF37]/10 border border-[#F59E0B]/45 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                      <Award className="w-6 h-6 text-[#FBBF24]" />
                    </div>
                    <div className="space-y-0.5">
                      <h3 className="font-bold text-lg sm:text-xl text-white tracking-tight">
                        {tr('NyaySetu Guiding Principles', 'न्यायसेतु के मार्गदर्शक सिद्धांत')}
                      </h3>
                      <p className="text-xs font-semibold tracking-wide text-[#FBBF24]">
                        {tr(
                          'Clarity • Accessibility • Accountability',
                          'स्पष्टता • सुलभता • जवाबदेही'
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 space-y-3.5 text-xs sm:text-[13.5px] text-slate-100 leading-relaxed">
                    <div className="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white/[0.045] hover:bg-white/[0.08] border border-white/10 hover:border-[#D4AF37]/45 transition-all duration-200">
                      <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/35 flex items-center justify-center text-[#FBBF24] shrink-0 mt-0.5">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <span>
                        {tr(
                          'Dedicated interfaces tailored separately for Advocates, Clients, and Citizens.',
                          'अधिवक्ताओं, मुवक्किलों और नागरिकों के लिए अलग-अलग समर्पित इंटरफ़ेस।'
                        )}
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white/[0.045] hover:bg-white/[0.08] border border-white/10 hover:border-[#D4AF37]/45 transition-all duration-200">
                      <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/35 flex items-center justify-center text-[#FBBF24] shrink-0 mt-0.5">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <span>
                        {tr(
                          'Indexed Indian statutory acts and landmark judgment summaries for clear legal reference.',
                          'स्पष्ट विधिक संदर्भ के लिए सूचीबद्ध भारतीय अधिनियम और प्रमुख निर्णयों का सारांश।'
                        )}
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white/[0.045] hover:bg-white/[0.08] border border-white/10 hover:border-[#D4AF37]/45 transition-all duration-200">
                      <div className="w-8 h-8 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/35 flex items-center justify-center text-[#FBBF24] shrink-0 mt-0.5">
                        <Globe className="w-4 h-4" />
                      </div>
                      <span>
                        {tr(
                          'Multilingual experience supporting English, Hindi (हिन्दी), and Marathi (मराठी).',
                          'English, हिन्दी और मराठी में बहुभाषी अनुभव।'
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-300">
                      <Scale className="w-3.5 h-3.5 text-[#FBBF24]" />
                      <span>NYAYSETU • न्यायसेतू</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/login?mode=register')}
                      className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#E5C058] text-[#080A1A] font-bold text-xs shadow-[0_6px_18px_rgba(245,158,11,0.3)] hover:brightness-110 hover:shadow-[0_8px_24px_rgba(245,158,11,0.45)] active:scale-95 transition-all group/cta"
                    >
                      <span>{tr('Create Your Account', 'अपना खाता बनाएँ', 'खाते तयार करा')}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover/cta:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. CORE FEATURES SECTION (#features)                                  */}
      {/* ===================================================================== */}
      <section id="features" className="py-16 sm:py-20 lg:min-h-[calc(100dvh-80px)] lg:flex lg:flex-col lg:justify-center bg-[#F7F3EA] relative">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <ScrollReveal>
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A6F09]">
                {tr('Core Features', 'मुख्य विशेषताएँ', 'प्रमुख वैशिष्ट्ये')}
              </span>
              <h2 className="landing-section-title text-2xl sm:text-4xl font-bold tracking-tight text-[#0A192F]">
                {tr(
                  'Practical Tools Built for Everyday Legal Workflows',
                  'दैनिक विधिक कार्यों के लिए व्यावहारिक डिजिटल उपकरण',
                  'प्रभावी विधी व्यवस्थापनासाठी संपूर्ण डिजिटल साधने'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {tr(
                  'Implemented capabilities across NyaySetu — connecting matter tracking, consultations, document sharing, and statutory research.',
                  'न्यायसेतु की वास्तविक क्षमताएँ — केस ट्रैकिंग, परामर्श, दस्तावेज़ साझाकरण और विधिक शोध एक साथ।',
                  'केस नोंदी, कोर्ट कॅलेंडर, सल्लामसलत, दस्तऐवज आणि कायदेशीर संशोधन एकाच व्यासपीठावर.'
                )}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <InteractiveFeatureCard
              index={0}
              icon={Briefcase}
              iconColor="text-[#9A6F09]"
              iconBg="bg-[#D4AF37]/15"
              title={tr('Case & Client Management', 'केस और मुवक्किल प्रबंधन', 'केस आणि क्लायंट व्यवस्थापन')}
              description={tr(
                'Create legal cases, manage client profiles, and track ongoing case status from one central workspace.',
                'एक केंद्रीय कार्यक्षेत्र से कानूनी मामले बनाएँ, मुवक्किल प्रोफ़ाइल प्रबंधित करें और केस स्थिति ट्रैक करें।',
                'सर्व सक्रिय प्रकरणे, केस स्थिती, पक्षांची माहिती आणि क्लायंट नोंदी व्यवस्थित ठेवा.'
              )}
              actionText={tr('Open Cases', 'मामले खोलें', 'केस पहा')}
              onClick={() => navigate('/cases')}
            />

            <InteractiveFeatureCard
              index={1}
              icon={Calendar}
              iconColor="text-[#1B3B6F]"
              iconBg="bg-blue-600/10"
              title={tr('Court Calendar & Consultations', 'कोर्ट कैलेंडर और परामर्श', 'कोर्ट कॅलेंडर व सल्लामसलत')}
              description={tr(
                'Schedule appointments, approve citizen consultation requests, and monitor upcoming court hearing dates.',
                'अपॉइंटमेंट शेड्यूल करें, नागरिकों के परामर्श अनुरोध स्वीकृत करें और आगामी सुनवाई तिथियाँ देखें।',
                'सुनावणी तारखा, अपॉइंटमेंट्स आणि सल्लामसलत विनंत्या वेळोवेळी तपासा व मंजूर करा.'
              )}
              actionText={tr('View Calendar', 'कैलेंडर देखें', 'कॅलेंडर उघडा')}
              onClick={() => navigate('/calendar')}
            />

            <InteractiveFeatureCard
              index={2}
              icon={BookOpen}
              iconColor="text-[#9A6F09]"
              iconBg="bg-[#D4AF37]/15"
              title={tr('Legal Research (Acts & Judgments)', 'विधिक शोध (अधिनियम व निर्णय)', 'कायदे संशोधन व निकाल')}
              description={tr(
                'Browse indexed Indian statutes including BNS, BNSS, BSA 2023, the Constitution, NI Act, and landmark judgments.',
                'BNS, BNSS, BSA 2023, संविधान, NI Act सहित सूचीबद्ध भारतीय अधिनियम और प्रमुख निर्णय खोजें।',
                'भारताचे संविधान, BNS, BNSS, BSA २०२३, CPC, NI Act व न्यायनिवाडे सहज शोधा.'
              )}
              actionText={tr('Browse Statutes', 'अधिनियम देखें', 'ग्रंथालय उघडा')}
              onClick={() => navigate('/acts-browser')}
            />

            <InteractiveFeatureCard
              index={3}
              icon={FolderOpen}
              iconColor="text-emerald-700"
              iconBg="bg-emerald-600/10"
              title={tr('Document Management', 'दस्तावेज़ प्रबंधन', 'दस्तऐवज व्यवस्थापन')}
              description={tr(
                'Upload, organize, and access case documents and supporting records across Advocate and Client portals.',
                'अधिवक्ता और मुवक्किल पोर्टल पर केस दस्तावेज़ और सहायक रिकॉर्ड अपलोड, व्यवस्थित और एक्सेस करें।',
                'केस कागदपत्रे अपलोड करा, वर्गीकृत करा आणि संबंधित वकील किंवा क्लायंटसह व्यवस्थापित करा.'
              )}
              actionText={tr('Open Documents', 'दस्तावेज़ खोलें', 'दस्तऐवज उघडा')}
              onClick={() => navigate('/documents')}
            />

            <InteractiveFeatureCard
              index={4}
              icon={MessageSquare}
              iconColor="text-[#1B3B6F]"
              iconBg="bg-blue-600/10"
              title={tr('Advocate Messaging & Notifications', 'अधिवक्ता संदेश और सूचनाएँ', 'थेट संवाद व सूचना')}
              description={tr(
                'Communicate directly between advocates and clients while receiving updates on requests and hearings.',
                'अधिवक्ताओं और मुवक्किलों के बीच सीधा संवाद करें तथा अनुरोधों और सुनवाई के अपडेट प्राप्त करें।',
                'वकील व क्लायंट यांच्यात थेट संदेशवहन आणि सल्ला व सुनावणी सूचना.'
              )}
              actionText={tr('Open Messages', 'संदेश खोलें', 'संदेश पहा')}
              onClick={() => navigate('/messages')}
            />

            <InteractiveFeatureCard
              index={5}
              icon={CreditCard}
              iconColor="text-rose-700"
              iconBg="bg-rose-600/10"
              title={tr('Fees & Payment Records', 'शुल्क और भुगतान रिकॉर्ड', 'शुल्क व पेमेंट नोंदी')}
              description={tr(
                'Track consultation fees, billing entries, and payment records across Advocate and Client dashboards.',
                'अधिवक्ता और मुवक्किल डैशबोर्ड पर परामर्श शुल्क, बिलिंग प्रविष्टियाँ और भुगतान रिकॉर्ड पारदर्शी रूप से ट्रैक करें।',
                'सल्ला शुल्क नोंदी व पेमेंट तपशील पारदर्शकपणे व्यवस्थापित करा आणि पहा.'
              )}
              actionText={tr('View Payments', 'भुगतान देखें', 'नोंदी पहा')}
              onClick={() => navigate('/payments')}
            />
          </div>
        </div>
      </section>

      {/* Interactive Statutory Reference Preview */}
      <InteractiveStatutoryReference locale={locale} navigate={navigate} />

      {/* ===================================================================== */}
      {/* 7. HOW IT WORKS SECTION (#how-it-works)                               */}
      {/* ===================================================================== */}
      <section id="how-it-works" className="py-16 sm:py-20 lg:min-h-[calc(100dvh-80px)] lg:flex lg:flex-col lg:justify-center bg-[#07152B] border-t border-[#D4AF37]/25 relative">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
          <ScrollReveal>
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FBBF24]">
                {tr('How It Works', 'कार्यप्रणाली', 'कार्यपद्धती')}
              </span>
              <h2 className="landing-section-title text-2xl sm:text-4xl font-bold tracking-tight text-white">
                {tr(
                  'How NyaySetu Works in Four Steps',
                  'चार सरल चरणों में न्यायसेतु की कार्यप्रणाली',
                  'चार सोप्या टप्प्यांत न्यायसेतूचा वापर सुरू करा'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {tr(
                  'A transparent workflow connecting Citizens, Advocates, and Clients from consultation request to case tracking.',
                  'परामर्श अनुरोध से लेकर केस ट्रैकिंग तक नागरिकों, अधिवक्ताओं और मुवक्किलों को जोड़ने वाला पारदर्शी कार्यप्रवाह।',
                  'पोर्टल निवडण्यापासून ते सल्लामसलत, केस निर्मिती आणि केस ट्रॅकिंगपर्यंत स्पष्ट प्रक्रिया.'
                )}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {howItWorksSteps.map((item, idx) => {
              const StepIcon = item.icon;
              return (
                <ScrollReveal key={item.step} delay={idx * 90}>
                  <div className="landing-touch-card min-w-0 h-full p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-[#0E2242] to-[#09172E] border border-[#D4AF37]/30 hover:border-[#F59E0B]/70 shadow-lg hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 flex items-center justify-center text-[#FBBF24]">
                          <StepIcon className="w-5 h-5" />
                        </div>
                        <span className="text-2xl font-black text-[#D4AF37]/40 font-mono">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-white">{item.title}</h3>
                      <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                    <div className="h-[2px] w-12 bg-gradient-to-r from-[#F59E0B] to-transparent rounded-full" />
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 8. SUBSCRIPTION PLANS SECTION (#plans)                                */}
      {/* ===================================================================== */}
      <section id="plans" className="py-16 sm:py-20 lg:min-h-[calc(100dvh-80px)] lg:flex lg:flex-col lg:justify-center bg-[#FAF6EE] border-t border-[#D4AF37]/30">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <ScrollReveal>
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A6F09]">
                {tr('Subscription Plans', 'सदस्यता योजनाएँ', 'सदस्यत्व योजना')}
              </span>
              <h2 className="landing-section-title text-2xl sm:text-4xl font-bold tracking-tight text-[#0A192F]">
                {tr(
                  'Structured Plans Aligned With Your Portal',
                  'आपके पोर्टल के अनुरूप संरचित योजनाएँ',
                  'भूमिकेनुसार स्पष्ट व पारदर्शक प्रवेश योजना'
                )}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {tr(
                  'Free portal access for Citizens & Clients, with dedicated Advocate subscription tiers preparing for release.',
                  'नागरिकों और मुवक्किलों के लिए निःशुल्क पोर्टल प्रवेश, तथा अधिवक्ताओं के लिए समर्पित सदस्यता योजनाएँ शीघ्र आ रही हैं।',
                  'नागरिक व क्लायंट पोर्टलसाठी मोफत प्रवेश आणि वकिलांच्या सदस्यत्व योजना लवकरच जाहीर केल्या जातील.'
                )}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 max-w-xl lg:max-w-6xl mx-auto">
            {subscriptionPlans.map((plan, idx) => (
              <ScrollReveal key={plan.name} delay={idx * 90}>
                <div
                  className={`landing-touch-card min-w-0 h-full p-5 sm:p-7 rounded-3xl flex flex-col justify-between space-y-6 transition-all duration-300 hover:-translate-y-1.5 ${
                    plan.featured
                      ? 'bg-gradient-to-b from-[#0A192F] to-[#11294E] text-white border-2 border-[#D4AF37] shadow-[0_20px_50px_-12px_rgba(10,25,47,0.45)]'
                      : 'bg-white text-[#0A192F] border border-[#E2D9C8] hover:border-[#D4AF37] shadow-[0_8px_24px_-6px_rgba(10,25,47,0.08)]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          plan.featured
                            ? 'bg-[#D4AF37] text-[#080A1A]'
                            : 'bg-[#0A192F]/5 text-[#9A6F09] border border-[#D4AF37]/30'
                        }`}
                      >
                        {plan.tier}
                      </span>
                      {plan.featured && (
                        <span className="text-[11px] font-bold text-[#FBBF24]">
                          {tr('Recommended', 'अनुशंसित', 'शिफारस केलेले')}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-bold">{plan.name}</h3>
                      <div className="mt-3">
                        <span
                          className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                            plan.featured ? 'text-[#FBBF24]' : 'text-[#0A192F]'
                          }`}
                        >
                          {plan.priceLabel}
                        </span>
                        <p
                          className={`text-xs font-medium mt-1 ${
                            plan.featured ? 'text-slate-300' : 'text-[#64748B]'
                          }`}
                        >
                          {plan.subLabel}
                        </p>
                      </div>
                      <p
                        className={`text-xs mt-3 leading-relaxed ${
                          plan.featured ? 'text-slate-300' : 'text-[#475569]'
                        }`}
                      >
                        {plan.desc}
                      </p>
                    </div>

                    <ul className="space-y-2.5 pt-3 border-t border-current/10 text-xs sm:text-[13px]">
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              plan.featured ? 'text-[#FBBF24]' : 'text-emerald-600'
                            }`}
                          />
                          <span className={plan.featured ? 'text-slate-200' : 'text-[#334155]'}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePortalEntry(plan.role, 'register')}
                    className={`w-full min-h-[46px] py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all active:scale-95 flex items-center justify-center gap-1.5 ${
                      plan.featured
                        ? 'bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#080A1A] hover:brightness-110 shadow-lg'
                        : 'bg-[#0A192F] text-white hover:bg-[#13294B]'
                    }`}
                  >
                    <span>{plan.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 9. FAQ SECTION (#faq)                                                 */}
      {/* ===================================================================== */}
      <section id="faq" className="py-16 sm:py-20 lg:min-h-[calc(100dvh-80px)] lg:flex lg:flex-col lg:justify-center bg-[#0B1B34] border-t border-[#D4AF37]/30 relative">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <ScrollReveal>
            <div className="text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FBBF24]">
                {tr('Frequently Asked Questions', 'अक्सर पूछे जाने वाले प्रश्न', 'नेहमी विचारले जाणारे प्रश्न')}
              </span>
              <h2 className="landing-section-title text-2xl sm:text-4xl font-bold tracking-tight text-white">
                {tr('Frequently Asked Questions', 'अक्सर पूछे जाने वाले प्रश्न', 'न्यायसेतू विषयी महत्त्वाचे प्रश्न')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                {tr(
                  'Answers grounded strictly in NyaySetu portal capabilities.',
                  'न्यायसेतु पोर्टल की वास्तविक क्षमताओं पर आधारित स्पष्ट उत्तर।',
                  'नागरिक, क्लायंट व वकिलांसाठी उपयुक्त माहिती.'
                )}
              </p>
            </div>
          </ScrollReveal>

          <div className="space-y-3">
            {faqItems.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <ScrollReveal key={index} delay={index * 70}>
                  <div
                    className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                      isOpen
                        ? 'bg-[#12274A] border-[#D4AF37]/60 shadow-[0_4px_24px_rgba(212,175,55,0.18)]'
                        : 'bg-[#0F213E]/90 hover:bg-[#142B50] border-white/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="w-full p-4 sm:p-6 min-h-[54px] text-left flex items-center justify-between gap-3 sm:gap-4 font-semibold text-sm sm:text-base text-white group"
                    >
                      <span className="group-hover:text-[#FEF3C7] transition-colors leading-snug">{faq.q}</span>
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-transform duration-300 ${
                          isOpen
                            ? 'rotate-180 bg-[#F59E0B]/20 border-[#F59E0B] text-[#FBBF24]'
                            : 'border-white/15 text-slate-400'
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3 animate-fadeIn">
                        {faq.a}
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 10. CONTACT US SECTION (#contact)                                     */}
      {/* ===================================================================== */}
      <section id="contact" className="py-16 sm:py-20 lg:min-h-[calc(100dvh-80px)] lg:flex lg:flex-col lg:justify-center bg-[#EEF2F8] border-t border-slate-200 relative overflow-hidden">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12 relative z-10">
          <ScrollReveal>
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A6F09]">
                {tr('Contact Us', 'संपर्क करें', 'संपर्क साधा')}
              </span>
              <h2 className="landing-section-title text-2xl sm:text-4xl font-bold tracking-tight text-[#0A192F]">
                {tr('Get in Touch With NyaySetu', 'न्यायसेतु से संपर्क करें', 'मदत किंवा चौकशीसाठी संपर्क करा')}
              </h2>
              <p className="text-xs sm:text-sm text-[#475569]">
                {tr(
                  'Questions about Advocate, Client, or Citizen portals? Submit your inquiry below.',
                  'अधिवक्ता, मुवक्किल या नागरिक पोर्टल से जुड़े प्रश्न हैं? नीचे अपनी पूछताछ सबमिट करें।',
                  'वकील, क्लायंट किंवा नागरिक पोर्टलबाबत प्रश्नांसाठी खालील फॉर्म भरा.'
                )}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Info Card + Verified External Statutory Helplines */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-6 sm:p-7 rounded-2xl bg-white border border-[#E2D9C8] shadow-sm space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-[#D4AF37]/15 text-[#9A6F09] border border-[#D4AF37]/30 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0A192F]">
                      {tr('Self-Service Portal Onboarding', 'स्व-सेवा पोर्टल ऑनबोर्डिंग')}
                    </h3>
                    <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                      {tr(
                        'Register directly via Advocate, Client, or Citizen Portal',
                        'अधिवक्ता, मुवक्किल या नागरिक पोर्टल के माध्यम से सीधे पंजीकरण करें'
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-4 border-t border-slate-100">
                  <div className="p-2.5 rounded-xl bg-blue-600/10 text-[#1B3B6F] border border-blue-600/20 shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0A192F]">
                      {tr('Supported Languages', 'समर्थित भाषाएँ')}
                    </h3>
                    <p className="text-xs text-[#475569] mt-0.5">English • हिन्दी (Hindi) • मराठी (Marathi)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-4 border-t border-slate-100">
                  <div className="p-2.5 rounded-xl bg-emerald-600/10 text-emerald-700 border border-emerald-600/20 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0A192F]">
                      {tr('Direct Platform Help', 'प्रत्यक्ष प्लेटफ़ॉर्म सहायता')}
                    </h3>
                    <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                      {tr(
                        'Signed-in users can also access Account Settings & Notifications inside their portal.',
                        'लॉगिन किए हुए उपयोगकर्ता अपने पोर्टल के भीतर खाता सेटिंग्स और सूचनाएँ भी देख सकते हैं।'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Verified Public Statutory Helplines (Clearly Labeled Official External Government Services) */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0A192F] to-[#102648] text-white border border-[#D4AF37]/45 shadow-md space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                      {tr('Official Government Helplines (India)', 'आधिकारिक सरकारी हेल्पलाइन (भारत)')}
                    </p>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold text-slate-200">
                      {tr('External Gov Services', 'बाहरी सरकारी सेवाएँ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {tr(
                      'Official public helplines operated by Government of India authorities — independent external services, not NyaySetu support.',
                      'भारत सरकार के प्राधिकरणों द्वारा संचालित आधिकारिक सार्वजनिक हेल्पलाइन — ये स्वतंत्र बाहरी सेवाएँ हैं, न्यायसेतु सहायता नहीं।'
                    )}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href="tel:15100"
                    className="p-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 hover:border-emerald-400/40 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <p className="text-lg font-extrabold text-emerald-400">15100</p>
                      <p className="text-[11px] text-slate-300">
                        {tr('NALSA Free Legal Aid (Gov)', 'नालसा निःशुल्क विधिक सहायता (सरकारी)')}
                      </p>
                    </div>
                    <PhoneCall className="w-4 h-4 text-emerald-400 animate-phone-ring shrink-0" />
                  </a>
                  <a
                    href="tel:1930"
                    className="p-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 hover:border-sky-400/40 transition-all flex items-center justify-between group"
                  >
                    <div>
                      <p className="text-lg font-extrabold text-sky-400">1930</p>
                      <p className="text-[11px] text-slate-300">
                        {tr('Cyber Crime Helpline (Gov)', 'साइबर अपराध हेल्पलाइन (सरकारी)')}
                      </p>
                    </div>
                    <PhoneCall className="w-4 h-4 text-sky-400 animate-phone-ring shrink-0" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Interactive Inquiry Form */}
            <div className="lg:col-span-7 p-5 sm:p-8 lg:p-9 rounded-2xl sm:rounded-3xl bg-white border border-[#E2D9C8] shadow-[0_14px_38px_-12px_rgba(10,25,47,0.1)]">
              <form noValidate onSubmit={handleContactSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-xs font-bold text-[#0A192F] block">
                      {tr('Full Name', 'पूर्ण नाम', 'पूर्ण नाव')} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      disabled={isSubmittingContact}
                      value={contactForm.name}
                      onChange={(e) => {
                        setContactForm((prev) => ({ ...prev, name: e.target.value }));
                        clearContactError('name');
                        if (contactSubmitError) setContactSubmitError('');
                      }}
                      placeholder={tr('Enter your full name', 'अपना पूरा नाम दर्ज करें')}
                      className={`w-full px-4 py-3 rounded-xl border bg-[#FAF9F6] text-xs sm:text-sm text-[#0A192F] placeholder:text-slate-400 transition-all focus:outline-none focus:bg-white focus:ring-2 disabled:opacity-60 ${
                        contactErrors.name
                          ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                          : 'border-slate-300 hover:border-slate-400 focus:border-[#D4AF37] focus:ring-[#D4AF37]/25'
                      }`}
                    />
                    {contactErrors.name && (
                      <p className="text-[11px] text-red-600 font-medium flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{contactErrors.name}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="text-xs font-bold text-[#0A192F] block">
                      {tr('Email Address', 'ईमेल पता', 'ईमेल पत्ता')} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      disabled={isSubmittingContact}
                      value={contactForm.email}
                      onChange={(e) => {
                        setContactForm((prev) => ({ ...prev, email: e.target.value }));
                        clearContactError('email');
                        if (contactSubmitError) setContactSubmitError('');
                      }}
                      placeholder="you@example.com"
                      className={`w-full px-4 py-3 rounded-xl border bg-[#FAF9F6] text-xs sm:text-sm text-[#0A192F] placeholder:text-slate-400 transition-all focus:outline-none focus:bg-white focus:ring-2 disabled:opacity-60 ${
                        contactErrors.email
                          ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                          : 'border-slate-300 hover:border-slate-400 focus:border-[#D4AF37] focus:ring-[#D4AF37]/25'
                      }`}
                    />
                    {contactErrors.email && (
                      <p className="text-[11px] text-red-600 font-medium flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{contactErrors.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-portal" className="text-xs font-bold text-[#0A192F] block">
                      {tr('Portal Interest', 'संबंधित पोर्टल', 'पोर्टल आवड')} <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="contact-portal"
                      required
                      disabled={isSubmittingContact}
                      value={contactForm.portalInterest}
                      onChange={(e) => {
                        setContactForm((prev) => ({ ...prev, portalInterest: e.target.value }));
                        clearContactError('portalInterest');
                        if (contactSubmitError) setContactSubmitError('');
                      }}
                      className={`w-full px-4 py-3 rounded-xl border bg-[#FAF9F6] text-xs sm:text-sm transition-all focus:outline-none focus:bg-white focus:ring-2 disabled:opacity-60 ${
                        contactForm.portalInterest ? 'text-[#0A192F]' : 'text-slate-400'
                      } ${
                        contactErrors.portalInterest
                          ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                          : 'border-slate-300 hover:border-slate-400 focus:border-[#D4AF37] focus:ring-[#D4AF37]/25'
                      }`}
                    >
                      <option value="">
                        {tr('Select your portal interest...', 'अपना पोर्टल चुनें...', 'तुमचे पोर्टल निवडा...')}
                      </option>
                      <option value="Advocate">{tr('Advocate', 'अधिवक्ता (Advocate)')}</option>
                      <option value="Client">{tr('Client', 'मुवक्किल (Client)')}</option>
                      <option value="Citizen">{tr('Citizen', 'नागरिक (Citizen)')}</option>
                    </select>
                    {contactErrors.portalInterest && (
                      <p className="text-[11px] text-red-600 font-medium flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{contactErrors.portalInterest}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-subject" className="text-xs font-bold text-[#0A192F] block">
                      {tr('Subject', 'विषय', 'विषय')} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      disabled={isSubmittingContact}
                      value={contactForm.subject}
                      onChange={(e) => {
                        setContactForm((prev) => ({ ...prev, subject: e.target.value }));
                        clearContactError('subject');
                        if (contactSubmitError) setContactSubmitError('');
                      }}
                      placeholder={tr('Enter inquiry subject', 'पूछताछ का विषय दर्ज करें')}
                      className={`w-full px-4 py-3 rounded-xl border bg-[#FAF9F6] text-xs sm:text-sm text-[#0A192F] placeholder:text-slate-400 transition-all focus:outline-none focus:bg-white focus:ring-2 disabled:opacity-60 ${
                        contactErrors.subject
                          ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                          : 'border-slate-300 hover:border-slate-400 focus:border-[#D4AF37] focus:ring-[#D4AF37]/25'
                      }`}
                    />
                    {contactErrors.subject && (
                      <p className="text-[11px] text-red-600 font-medium flex items-center gap-1 pt-0.5">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{contactErrors.subject}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="text-xs font-bold text-[#0A192F] block">
                    {tr('Message', 'संदेश', 'संदेश')} <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    disabled={isSubmittingContact}
                    value={contactForm.message}
                    onChange={(e) => {
                      setContactForm((prev) => ({ ...prev, message: e.target.value }));
                      clearContactError('message');
                      if (contactSubmitError) setContactSubmitError('');
                    }}
                    placeholder={tr('Write your question or inquiry...', 'अपना प्रश्न या संदेश लिखें...')}
                    className={`w-full px-4 py-3 rounded-xl border bg-[#FAF9F6] text-xs sm:text-sm text-[#0A192F] placeholder:text-slate-400 transition-all focus:outline-none focus:bg-white focus:ring-2 resize-none disabled:opacity-60 ${
                      contactErrors.message
                        ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
                        : 'border-slate-300 hover:border-slate-400 focus:border-[#D4AF37] focus:ring-[#D4AF37]/25'
                    }`}
                  />
                  {contactErrors.message && (
                    <p className="text-[11px] text-red-600 font-medium flex items-center gap-1 pt-0.5">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{contactErrors.message}</span>
                    </p>
                  )}
                </div>

                {contactSubmitError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{contactSubmitError}</span>
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={isSubmittingContact}
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#0A192F] to-[#163461] hover:from-[#13294B] hover:to-[#1E4785] border border-[#D4AF37]/40 hover:border-[#FBBF24]/70 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-[0_8px_20px_-6px_rgba(10,25,47,0.35)] hover:shadow-[0_12px_28px_-6px_rgba(10,25,47,0.45)] hover:-translate-y-0.5 transition-all duration-200 active:scale-95 disabled:opacity-65 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    {isSubmittingContact ? (
                      <>
                        <Loader2 className="w-4 h-4 text-[#FBBF24] animate-spin" />
                        <span>{tr('Sending Inquiry...', 'संदेश भेजा जा रहा है...', 'पाठवत आहे...')}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-[#FBBF24]" />
                        <span>{tr('Send Message', 'संदेश भेजें', 'संदेश पाठवा')}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 10.5. PREMIUM PRE-FOOTER CTA SECTION                                  */}
      {/* ===================================================================== */}
      <section className="relative py-14 sm:py-20 bg-gradient-to-b from-[#EEF2F8] via-[#0B1C38] to-[#050D1A] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <ScrollReveal>
            <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#0F2547] via-[#0A192F] to-[#071224] border border-[#D4AF37]/45 shadow-[0_30px_80px_-15px_rgba(3,10,24,0.85)] px-5 py-10 sm:px-12 sm:py-16 lg:px-16 overflow-hidden">
              {/* Subtle Architectural Dot Pattern & Luminous Ambient Orbs */}
              <div className="absolute inset-0 cta-grid-pattern opacity-40 pointer-events-none" />
              <div className="panel-light-sweep" />
              <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#F59E0B]/15 blur-[110px] pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#2E5984]/25 blur-[120px] pointer-events-none" />
              <div className="absolute top-0 inset-x-10 h-[2px] bg-gradient-to-r from-transparent via-[#FBBF24]/75 to-transparent" />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 text-center lg:text-left">
                <div className="max-w-2xl mx-auto lg:mx-0 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 text-[#FEF3C7] text-xs font-bold tracking-wider uppercase">
                    <Scale className="w-3.5 h-3.5 text-[#FBBF24]" />
                    <span>
                      {tr('Unified Legal Ecosystem', 'एकीकृत विधिक इकोसिस्टम', 'न्यायसेतू सह सुरुवात करा')}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-4xl lg:text-[2.5rem] font-extrabold tracking-tight text-white leading-tight">
                    {locale === 'hi' ? (
                      <>
                        आपकी विधिक यात्रा{' '}
                        <span className="animate-shimmer-text">न्यायसेतु</span> के साथ शुरू होती है
                      </>
                    ) : locale === 'mr' ? (
                      <>
                        तुमचा कायदेशीर प्रवास{' '}
                        <span className="animate-shimmer-text">न्यायसेतू</span> सोबत सुरू होतो
                      </>
                    ) : (
                      <>
                        Your Legal Journey Starts with{' '}
                        <span className="animate-shimmer-text">NyaySetu</span>
                      </>
                    )}
                  </h2>

                  <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                    {tr(
                      'Connect with legal professionals, manage consultations and stay informed about your legal matters through one unified platform.',
                      'एक ही एकीकृत मंच के माध्यम से विधिक विशेषज्ञों से जुड़ें, परामर्श प्रबंधित करें और अपने कानूनी मामलों की जानकारी रखें।',
                      'एकाच एकात्मिक प्लॅटफॉर्मद्वारे वकिलांशी संपर्क साधा, सल्लामसलत व्यवस्थापित करा आणि आपल्या कायदेशीर प्रकरणांची माहिती अद्ययावत ठेवा.'
                    )}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-3.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      isAuthenticated ? navigate('/dashboard') : navigate('/login?mode=register')
                    }
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#E5B53A] text-[#080A1A] font-bold text-sm shadow-[0_8px_24px_rgba(245,158,11,0.35)] hover:shadow-[0_12px_32px_rgba(251,191,36,0.5)] hover:brightness-105 hover:-translate-y-0.5 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 group whitespace-nowrap"
                  >
                    <span>
                      {isAuthenticated
                        ? tr('Launch Dashboard', 'डैशबोर्ड खोलें', 'डॅशबोर्ड उघडा')
                        : tr('Get Started', 'शुरू करें', 'सुरू करा')}
                    </span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5] group-hover:translate-x-1 transition-transform" />
                  </button>

                  <a
                    href="#portals"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/[0.06] hover:bg-[#F59E0B]/15 text-white hover:text-[#FEF3C7] font-bold text-sm border border-[#D4AF37]/45 hover:border-[#FBBF24] backdrop-blur-sm hover:-translate-y-0.5 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4 text-[#FBBF24]" />
                    <span>{tr('Explore Portals', 'पोर्टल देखें', 'पोर्टल्स पहा')}</span>
                  </a>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 11. LUXURY 4-COLUMN LEGAL SAAS FOOTER                                 */}
      {/* ===================================================================== */}
      <footer className="relative bg-[#050D1A] footer-ambient-gradient border-t border-[#D4AF37]/40 pt-16 pb-10 text-slate-300 overflow-hidden">
        {/* Background Pattern, Glowing Hairline & Ambient Light Orbs */}
        <div className="absolute inset-0 footer-grid-pattern opacity-45 pointer-events-none" />
        <div className="absolute -bottom-32 -left-24 w-96 h-96 bg-[#F59E0B]/10 rounded-full blur-[140px] pointer-events-none footer-orb-1" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#1A4580]/25 rounded-full blur-[140px] pointer-events-none footer-orb-2" />
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#FBBF24]/75 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* 4-Column Main Footer Grid: 1 col mobile, 2 cols tablet, 12-track asymmetric luxury desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12">
            {/* COLUMN 1 – BRAND IDENTITY */}
            <div className="lg:col-span-4 space-y-5">
              <div
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="flex items-center gap-4 cursor-pointer group w-fit"
              >
                <div className="w-14 h-14 rounded-2xl p-0.5 bg-gradient-to-tr from-[#F59E0B] via-[#FFFBEB] to-[#8C6810] footer-logo-glow flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(245,158,11,0.35)]">
                  <img
                    src={nyaysetuLogoImg}
                    alt="NyaySetu Logo"
                    className="w-full h-full object-cover rounded-[14px] bg-[#0D102E]"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-xl sm:text-2xl tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-r from-[#FEF3C7] via-[#F59E0B] to-[#E5C058]">
                      NYAYSETU
                    </span>
                    <span className="text-xs font-semibold text-slate-300">न्यायसेतू</span>
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FBBF24] mt-0.5">
                    {tr('NyaySetu Legal Operating System', 'न्यायसेतु विधिक ऑपरेटिंग सिस्टम')}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                {tr(
                  'Democratizing Justice. Empowering India. A unified legal platform connecting Advocates, Clients and Citizens through transparent case and consultation workflows.',
                  'न्याय सबके लिए। सशक्त भारत। पारदर्शी केस और परामर्श कार्यप्रवाह के माध्यम से अधिवक्ताओं, मुवक्किलों और नागरिकों को जोड़ने वाला एकीकृत विधिक मंच।'
                )}
              </p>

              {/* Verified Internal Platform Action Icons (Zero Invented Social Profiles) */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#portals"
                  aria-label={tr('Explore Portals', 'पोर्टल देखें')}
                  title={tr('Explore Portals', 'पोर्टल देखें')}
                  className="social-icon-btn"
                >
                  <Scale className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/acts-browser')}
                  aria-label={tr('Legal Research', 'विधिक शोध')}
                  title={tr('Legal Research', 'विधिक शोध')}
                  className="social-icon-btn"
                >
                  <BookOpen className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/consultations')}
                  aria-label={tr('Consultations', 'परामर्श')}
                  title={tr('Consultations', 'परामर्श')}
                  className="social-icon-btn"
                >
                  <Calendar className="w-4 h-4" />
                </button>
                <a
                  href="#contact"
                  aria-label={tr('Contact Us', 'संपर्क करें')}
                  title={tr('Contact Us', 'संपर्क करें')}
                  className="social-icon-btn"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[11px] font-medium text-slate-300">
                  <Globe className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span>EN • हिन्दी • मराठी</span>
                </span>
              </div>
            </div>

            {/* COLUMN 2 – PORTALS */}
            <div className="lg:col-span-2 lg:pl-2 border-b border-white/10 pb-4 md:border-b-0 md:pb-0 space-y-3 md:space-y-4">
              <button
                type="button"
                onClick={() => setOpenFooterGroup(openFooterGroup === 'portals' ? null : 'portals')}
                aria-expanded={openFooterGroup === 'portals'}
                className="w-full flex md:hidden items-center justify-between py-1 text-left"
              >
                <span className="font-bold uppercase text-xs tracking-[0.16em] text-[#FBBF24] flex items-center gap-2">
                  <Users className="w-3.5 h-3.5" />
                  <span>{tr('Portals', 'पोर्टल')}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#FBBF24] transition-transform duration-200 ${
                    openFooterGroup === 'portals' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div className="hidden md:block space-y-2">
                <p className="font-bold uppercase text-xs tracking-[0.16em] text-[#FBBF24] flex items-center gap-2">
                  <Users className="w-3.5 h-3.5" />
                  <span>{tr('Portals', 'पोर्टल')}</span>
                </p>
                <div className="w-10 h-[2px] bg-gradient-to-r from-[#D4AF37] to-transparent rounded-full" />
              </div>

              <ul className={`space-y-2 text-sm ${openFooterGroup === 'portals' ? 'block pt-1 animate-fadeIn' : 'hidden md:block'}`}>
                <li>
                  <button
                    type="button"
                    onClick={() => handlePortalEntry(AppConstants.roleAdvocate, 'login')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Advocate Portal', 'अधिवक्ता पोर्टल', 'वकील पोर्टल')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handlePortalEntry(AppConstants.roleClient, 'login')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Client Portal', 'मुवक्किल पोर्टल', 'क्लायंट पोर्टल')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handlePortalEntry(AppConstants.roleCitizen, 'login')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Citizen Portal', 'नागरिक पोर्टल', 'नागरिक पोर्टल')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Sign In', 'साइन इन', 'साइन इन')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/login?mode=register')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Get Started', 'शुरू करें', 'सुरू करा')}</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* COLUMN 3 – CAPABILITIES */}
            <div className="lg:col-span-3 border-b border-white/10 pb-4 md:border-b-0 md:pb-0 space-y-3 md:space-y-4">
              <button
                type="button"
                onClick={() => setOpenFooterGroup(openFooterGroup === 'capabilities' ? null : 'capabilities')}
                aria-expanded={openFooterGroup === 'capabilities'}
                className="w-full flex md:hidden items-center justify-between py-1 text-left"
              >
                <span className="font-bold uppercase text-xs tracking-[0.16em] text-[#FBBF24] flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{tr('Capabilities', 'क्षमताएँ')}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#FBBF24] transition-transform duration-200 ${
                    openFooterGroup === 'capabilities' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div className="hidden md:block space-y-2">
                <p className="font-bold uppercase text-xs tracking-[0.16em] text-[#FBBF24] flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{tr('Capabilities', 'क्षमताएँ')}</span>
                </p>
                <div className="w-10 h-[2px] bg-gradient-to-r from-[#D4AF37] to-transparent rounded-full" />
              </div>

              <ul className={`space-y-2 text-sm ${openFooterGroup === 'capabilities' ? 'block pt-1 animate-fadeIn' : 'hidden md:block'}`}>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/cases')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Case Management', 'केस प्रबंधन')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/messages')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Client Management', 'मुवक्किल प्रबंधन')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/consultations')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Consultation & Appointments', 'परामर्श और अपॉइंटमेंट्स')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/documents')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Document Management', 'दस्तावेज़ प्रबंधन')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/cases')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Case Tracking', 'केस ट्रैकिंग')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/calendar')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Court Calendar', 'कोर्ट कैलेंडर')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/acts-browser')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Legal Research', 'विधिक शोध')}</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/payments')}
                    className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Fees & Payments', 'शुल्क और भुगतान')}</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* COLUMN 4 – EXPLORE */}
            <div className="lg:col-span-3 space-y-3 md:space-y-4">
              <button
                type="button"
                onClick={() => setOpenFooterGroup(openFooterGroup === 'explore' ? null : 'explore')}
                aria-expanded={openFooterGroup === 'explore'}
                className="w-full flex md:hidden items-center justify-between py-1 text-left"
              >
                <span className="font-bold uppercase text-xs tracking-[0.16em] text-[#FBBF24] flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{tr('Explore', 'अन्वेषण करें')}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#FBBF24] transition-transform duration-200 ${
                    openFooterGroup === 'explore' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div className="hidden md:block space-y-2">
                <p className="font-bold uppercase text-xs tracking-[0.16em] text-[#FBBF24] flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{tr('Explore', 'अन्वेषण करें')}</span>
                </p>
                <div className="w-10 h-[2px] bg-gradient-to-r from-[#D4AF37] to-transparent rounded-full" />
              </div>

              <ul className={`space-y-2 text-sm ${openFooterGroup === 'explore' ? 'block pt-1 animate-fadeIn' : 'hidden md:block'}`}>
                <li>
                  <a href="#about" className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group">
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('About NyaySetu', 'न्यायसेतु के बारे में')}</span>
                  </a>
                </li>
                <li>
                  <a href="#features" className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group">
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Core Features', 'मुख्य विशेषताएँ')}</span>
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group">
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('How It Works', 'कार्यप्रणाली')}</span>
                  </a>
                </li>
                <li>
                  <a href="#plans" className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group">
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Subscription Plans', 'सदस्यता योजनाएँ')}</span>
                  </a>
                </li>
                <li>
                  <a href="#faq" className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group">
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('FAQ', 'अक्सर पूछे जाने वाले प्रश्न')}</span>
                  </a>
                </li>
                <li>
                  <a href="#contact" className="footer-link-animated text-slate-300 py-1.5 min-h-[38px] gap-2 group">
                    <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/70 group-hover:text-[#FBBF24] transition-colors shrink-0" />
                    <span>{tr('Contact Us', 'संपर्क करें')}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Subtle Thin Gold Gradient Divider */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />

          {/* Bottom Copyright Bar */}
          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-slate-400">
            <p className="text-center sm:text-left font-medium text-slate-300">
              {tr('© 2026 NyaySetu. All Rights Reserved.', '© 2026 न्यायसेतु (NyaySetu)। सर्वाधिकार सुरक्षित।')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => setActivePolicyModal('privacy')}
                className="footer-link-animated text-slate-300 py-1"
              >
                {tr('Privacy Policy', 'गोपनीयता नीति')}
              </button>
              <span className="text-[#D4AF37]/50">•</span>
              <button
                type="button"
                onClick={() => setActivePolicyModal('terms')}
                className="footer-link-animated text-slate-300 py-1"
              >
                {tr('Terms & Conditions', 'नियम एवं शर्तें')}
              </button>
              <span className="text-[#D4AF37]/50">•</span>
              <a href="#contact" className="footer-link-animated text-slate-300 py-1">
                {tr('Help & Support', 'सहायता और संपर्क')}
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* ===================================================================== */}
      {/* SUCCESSFUL CONTACT SUBMISSION POPUP MODAL                             */}
      {/* ===================================================================== */}
      {showContactSuccessModal && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setShowContactSuccessModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white text-[#0A192F] border-2 border-[#D4AF37] shadow-2xl p-6 sm:p-8 space-y-5 text-center"
          >
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-[#0A192F]">
                {tr(
                  'Your inquiry has been submitted successfully!',
                  'आपकी पूछताछ सफलतापूर्वक दर्ज हो गई है!',
                  'तुमची चौकशी यशस्वीरित्या नोंदवली गेली आहे!'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {locale === 'hi' ? (
                  <>
                    धन्यवाद{lastSubmittedInquiry?.name ? `, ${lastSubmittedInquiry.name}` : ''}।{' '}
                    <strong className="text-[#0A192F]">{lastSubmittedInquiry?.portalInterest} पोर्टल</strong>{' '}
                    (&ldquo;{lastSubmittedInquiry?.subject}&rdquo;) के बारे में आपकी पूछताछ सहेज ली गई है।
                  </>
                ) : (
                  <>
                    Thank you{lastSubmittedInquiry?.name ? `, ${lastSubmittedInquiry.name}` : ''}. Your inquiry regarding the{' '}
                    <strong className="text-[#0A192F]">{lastSubmittedInquiry?.portalInterest} Portal</strong>{' '}
                    (&ldquo;{lastSubmittedInquiry?.subject}&rdquo;) has been saved.
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowContactSuccessModal(false)}
              className="w-full py-3 rounded-xl bg-[#0A192F] hover:bg-[#13294B] text-white font-bold text-xs sm:text-sm transition-colors"
            >
              {tr('Close', 'बंद करें')}
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* PRIVACY POLICY / TERMS & CONDITIONS MODAL                             */}
      {/* ===================================================================== */}
      {activePolicyModal && (
        <div
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setActivePolicyModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white text-[#0A192F] border-2 border-[#D4AF37] shadow-2xl p-6 sm:p-8 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-[#9A6F09]" />
                <h3 className="text-lg font-bold text-[#0A192F]">
                  {activePolicyModal === 'privacy'
                    ? tr('Privacy Policy', 'गोपनीयता नीति')
                    : tr('Terms & Conditions', 'नियम एवं शर्तें')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicyModal(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-[#0A192F] hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-[#475569] leading-relaxed space-y-3">
              {activePolicyModal === 'privacy' ? (
                <>
                  <p>
                    {tr(
                      'NyaySetu provides secure account access with role-based permissions across the Advocate, Client, and Citizen portals to protect your consultation requests, case records, and uploaded documents.',
                      'न्यायसेतु आपके परामर्श अनुरोधों, केस रिकॉर्ड और अपलोड किए गए दस्तावेज़ों की सुरक्षा के लिए अधिवक्ता, मुवक्किल और नागरिक पोर्टल में भूमिका-आधारित अनुमतियों के साथ सुरक्षित खाता प्रवेश प्रदान करता है।'
                    )}
                  </p>
                  <p>
                    {tr(
                      'Each portal workspace is scoped to your signed-in role so users only view their authorized case tracking, document management, communication, and payment records.',
                      'प्रत्येक पोर्टल कार्यक्षेत्र आपकी लॉगिन भूमिका के अनुरूप सीमित होता है ताकि उपयोगकर्ता केवल अपने अधिकृत केस ट्रैकिंग, दस्तावेज़ प्रबंधन, संवाद और भुगतान रिकॉर्ड ही देख सकें।'
                    )}
                  </p>
                </>
              ) : (
                <>
                  <p>{AppConstants.legalDisclaimerText}</p>
                  <p>
                    {tr(
                      'Access to Advocate, Client, and Citizen portals requires valid registration or sign-in within the selected role workflow.',
                      'अधिवक्ता, मुवक्किल और नागरिक पोर्टल का उपयोग करने के लिए चुनी गई भूमिका के अंतर्गत मान्य पंजीकरण या साइन-इन आवश्यक है।'
                    )}
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActivePolicyModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#0A192F] hover:bg-[#13294B] text-white font-bold text-xs sm:text-sm transition-colors"
            >
              {tr('Close', 'बंद करें')}
            </button>
          </div>
        </div>
      )}

      {/* Floating Back-to-Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-40 p-3.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#080A1A] shadow-[0_4px_24px_rgba(245,158,11,0.45)] hover:scale-110 active:scale-95 transition-all duration-300 group border border-white/20 animate-fadeIn"
          title={tr('Scroll to Top', 'ऊपर जाएँ')}
          aria-label="Back to top"
        >
          <ArrowUp className="w-5 h-5 stroke-[2.5] group-hover:-translate-y-1 transition-transform duration-200" />
        </button>
      )}
    </div>
  );
};

export default LandingPage;
