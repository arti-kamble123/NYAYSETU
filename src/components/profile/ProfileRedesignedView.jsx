import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Camera,
  Briefcase,
  Award,
  Clock,
  Star,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Edit,
  Globe,
  Bell,
  Gavel,
  ChevronRight,
  User,
  Scale,
  Building,
  Copy,
  Check,
  X,
  IdCard,
  KeyRound,
  Lock,
  UserCheck,
  Shield,
  FileText,
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../localization/LanguageContext';
import {
  sanitizeMobileInput,
  isValidMobileNumber,
  blockNonNumericKeys,
} from '../../utils/validation';
import nyaySetuDataService from '../../services/nyaySetuDataService';

export default function ProfileRedesignedView({
  user: propUser,
  role: propRole,
  updateUserProfile: propUpdateUserProfile,
  onBackToDashboard,
  onRoleSwitch,
  onOpenLanguageModal,
  onOpenNotificationModal,
  onOpenTermsModal,
  showToast = () => {},
}) {
  const { currentLocale } = useLanguage();
  const auth = useAuth() || {};
  const activeUser = propUser || auth.user;
  const updateUserProfile = propUpdateUserProfile || auth.updateUserProfile;

  // Normalize role: 'advocate' | 'client' | 'citizen' | 'admin'
  const activeRole = (propRole || activeUser?.role || 'advocate').toLowerCase();

  // Local state for photo upload
  const fileInputRef = useRef(null);
  const [avatarUrl, setAvatarUrl] = useState(() => {
    try {
      const uid = activeUser?.id || activeUser?.uid;
      return (
        activeUser?.avatar ||
        localStorage.getItem(`nyaysetu_profile_avatar_${uid}`) ||
        localStorage.getItem('nyaysetu_profile_avatar') ||
        null
      );
    } catch (_) {
      return null;
    }
  });

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Default initial values according to role
  const getRoleDefaults = () => {
    if (activeRole === 'client') {
      return {
        name: activeUser?.name || 'Sunil Patil',
        email: activeUser?.email || 'sunil.patil@vardhaman.in',
        mobile: activeUser?.mobile || '+91 98200 12345',
        address: activeUser?.address || 'Flat 402, Shivneri CHS, Kothrud, Pune 411038',
        district: activeUser?.district || 'Pune',
        state: activeUser?.state || 'Maharashtra',
        assignedAdvocate:
          activeUser?.linkedAdvocate ||
          activeUser?.assignedAdvocate ||
          'Adv. Rajeshwar Rao (Bar: MAH/4829/2012)',
        matterType: 'Commercial & Civil Dispute',
        status: activeUser?.status || 'Active Corporate Litigant',
      };
    }
    if (activeRole === 'citizen') {
      return {
        name: activeUser?.name || 'Aarav Deshmukh',
        email: activeUser?.email || 'aarav.deshmukh@gmail.com',
        mobile: activeUser?.mobile || '+91 98207 89012',
        address: activeUser?.address || 'House No. 12, Ramdas Nagar, Gangapur Road',
        district: activeUser?.district || 'Nashik',
        state: activeUser?.state || 'Maharashtra',
        status: activeUser?.status || 'Active & Registered Citizen Litigant',
      };
    }
    if (activeRole === 'admin') {
      return {
        name: activeUser?.name || 'System Administrator',
        email: activeUser?.email || 'admin@nyaysetu.in',
        mobile: activeUser?.mobile || '+91 98200 00000',
        adminRole: activeUser?.adminRole || 'Central Registry Super Admin',
        district: activeUser?.district || 'Central Registry, Mumbai',
        state: activeUser?.state || 'Maharashtra',
        status: activeUser?.status || 'Active (Full System Authority)',
      };
    }
    // Default Advocate
    return {
      name: activeUser?.name || 'Adv. Rajeshwar Rao',
      enrolmentNumber:
        activeUser?.barRegistrationNumber ||
        activeUser?.barEnrolment ||
        activeUser?.enrolmentNumber ||
        'MAH/4829/2012',
      mobile: activeUser?.mobile || '+91 98200 12345',
      email: activeUser?.email || 'rajeshwar.rao@nyaysetu.in',
      district: activeUser?.district || 'Mumbai',
      state: activeUser?.state || 'Maharashtra',
      experience: activeUser?.experience || '14 Years',
      practiceAreas: activeUser?.practiceArea || 'Commercial Litigation & Criminal Defense',
      courts:
        activeUser?.courts ||
        (Array.isArray(activeUser?.practiceCourts)
          ? activeUser.practiceCourts.join(', ')
          : 'High Court of Bombay, NCLT Mumbai, City Civil Court'),
      bio:
        activeUser?.bio ||
        'Senior Advocate with 14+ years of specialized litigation practice across the Bombay High Court and City Civil & Sessions Courts, handling complex commercial disputes, constitutional writs, and white-collar criminal defense.',
      status: activeUser?.status || 'Active (Bar Council Verified)',
    };
  };

  const [formData, setFormData] = useState(getRoleDefaults);

  // Sync avatar if user prop updates
  useEffect(() => {
    if (activeUser?.avatar) {
      setAvatarUrl(activeUser.avatar);
    }
  }, [activeUser?.avatar]);

  // Sync form data when activeUser changes
  useEffect(() => {
    if (activeUser) {
      setFormData(getRoleDefaults());
    }
  }, [activeUser, activeRole]);

  // Dynamic fetch each user's information from Firebase using their own UID or email
  useEffect(() => {
    const uid = activeUser?.id || activeUser?.uid;
    const email = activeUser?.email;
    if (!db || (!uid && !email)) return;
    let isMounted = true;

    const fetchUserFromFirestore = async () => {
      try {
        let remoteData = null;
        if (uid) {
          const userSnap = await getDoc(doc(db, 'users', uid));
          if (userSnap.exists()) {
            remoteData = userSnap.data();
          } else if (activeRole === 'advocate') {
            const advSnap = await getDoc(doc(db, 'advocates', uid));
            if (advSnap.exists()) {
              remoteData = advSnap.data();
            }
          }
        }
        if (!remoteData && email) {
          const emailSnap = await getDoc(doc(db, 'users', email.toLowerCase()));
          if (emailSnap.exists()) {
            remoteData = emailSnap.data();
          } else if (activeRole === 'advocate') {
            const advEmailSnap = await getDoc(doc(db, 'advocates', email.toLowerCase()));
            if (advEmailSnap.exists()) {
              remoteData = advEmailSnap.data();
            }
          }
        }

        if (remoteData && isMounted) {
          setFormData((prev) => ({
            ...prev,
            ...remoteData,
            name: remoteData.name || prev.name,
            email: remoteData.email || prev.email,
            mobile: remoteData.mobile || prev.mobile,
            address: remoteData.address || prev.address,
            district: remoteData.district || prev.district,
            state: remoteData.state || prev.state,
            adminRole: remoteData.adminRole || prev.adminRole,
            enrolmentNumber:
              remoteData.barRegistrationNumber ||
              remoteData.barEnrolment ||
              remoteData.enrolmentNumber ||
              prev.enrolmentNumber,
            experience: remoteData.experience || prev.experience,
            practiceAreas: remoteData.practiceArea || remoteData.practiceAreas || prev.practiceAreas,
            courts: remoteData.courts || prev.courts,
            assignedAdvocate:
              remoteData.assignedAdvocate || remoteData.linkedAdvocate || prev.assignedAdvocate,
            status: remoteData.status || prev.status,
            bio: remoteData.bio || prev.bio,
          }));
          if (remoteData.avatar && isMounted) {
            setAvatarUrl(remoteData.avatar);
          }
        }
      } catch (err) {
        console.warn('Firestore user profile fetch note:', err.message);
      }
    };

    fetchUserFromFirestore();
    return () => {
      isMounted = false;
    };
  }, [activeUser?.id, activeUser?.uid, activeUser?.email, activeRole]);

  // Handle Photo Upload via Camera Icon
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('⚠️ Please upload a valid image file (PNG, JPG, JPEG)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('⚠️ Image file size must be less than 5 MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      setAvatarUrl(dataUrl);

      const uid = activeUser?.id || activeUser?.uid;
      try {
        if (uid) {
          localStorage.setItem(`nyaysetu_profile_avatar_${uid}`, dataUrl);
        }
        localStorage.setItem('nyaysetu_profile_avatar', dataUrl);
      } catch (_) {}

      // Save to Firebase using UID and collections
      if (db) {
        try {
          if (uid) {
            await setDoc(doc(db, 'users', uid), { avatar: dataUrl }, { merge: true });
            if (activeRole === 'advocate') {
              await setDoc(doc(db, 'advocates', uid), { avatar: dataUrl }, { merge: true });
            }
          }
          if (activeUser?.email) {
            await setDoc(doc(db, 'users', activeUser.email.toLowerCase()), { avatar: dataUrl }, { merge: true });
            if (activeRole === 'advocate') {
              await setDoc(doc(db, 'advocates', activeUser.email.toLowerCase()), { avatar: dataUrl }, { merge: true });
            }
          }
        } catch (err) {
          console.warn('Firestore avatar save note:', err.message);
        }
      }

      if (updateUserProfile) {
        await updateUserProfile({ avatar: dataUrl });
      }

      showToast('📷 Profile photo updated successfully!');
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = async (e) => {
    e.stopPropagation();
    setAvatarUrl(null);
    const uid = activeUser?.id || activeUser?.uid;
    try {
      if (uid) localStorage.removeItem(`nyaysetu_profile_avatar_${uid}`);
      localStorage.removeItem('nyaysetu_profile_avatar');
    } catch (_) {}

    if (db && uid) {
      try {
        await setDoc(doc(db, 'users', uid), { avatar: null }, { merge: true });
      } catch (_) {}
    }

    if (updateUserProfile) {
      await updateUserProfile({ avatar: null });
    }
    showToast('Profile photo removed');
  };

  // Handle Copy to clipboard
  const handleCopy = (text, fieldName) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      showToast(`Copied ${fieldName} to clipboard!`);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  // Handle Form Submission from Edit Modal
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (formData.mobile && !isValidMobileNumber(formData.mobile)) {
      showToast('⚠️ कृपया वैध १० अंकी मोबाईल नंबर प्रविष्ट करा (उदा. 9820012345)');
      return;
    }

    const uid = activeUser?.id || activeUser?.uid;
    const email = activeUser?.email;
    const updatedData = {
      ...formData,
      barRegistrationNumber: formData.enrolmentNumber,
      barEnrolment: formData.enrolmentNumber,
      practiceArea: formData.practiceAreas,
    };

    // 1. Save dynamically to Firebase using user's UID and collections
    if (db) {
      try {
        if (uid) {
          await setDoc(doc(db, 'users', uid), updatedData, { merge: true });
          if (activeRole === 'advocate') {
            await setDoc(doc(db, 'advocates', uid), updatedData, { merge: true });
          }
        }
        if (email) {
          await setDoc(doc(db, 'users', email.toLowerCase()), updatedData, { merge: true });
          if (activeRole === 'advocate') {
            await setDoc(doc(db, 'advocates', email.toLowerCase()), updatedData, { merge: true });
          }
        }
      } catch (err) {
        console.warn('Firestore profile save note:', err.message);
      }
    }

    // 2. Update local state and AuthContext
    if (updateUserProfile) {
      await updateUserProfile(updatedData);
    }

    setIsEditModalOpen(false);
    showToast('✅ Profile information updated and saved successfully!');
  };

  // Handle Password Change Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    const uid = activeUser?.id || activeUser?.uid;

    // Check current password if configured
    if (activeUser?.password && currentPassword && activeUser.password !== currentPassword) {
      setPasswordError('Current password is incorrect.');
      return;
    }

    try {
      // 1. Save to Firebase
      if (db && uid) {
        await setDoc(doc(db, 'users', uid), { password: newPassword }, { merge: true });
      }

      // 2. Update AuthContext
      if (updateUserProfile) {
        await updateUserProfile({ password: newPassword });
      }

      setIsPasswordModalOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordError('');
      showToast('🔑 Password changed and secured successfully!');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password');
    }
  };

  // Role-specific titles, badges and sub-headers
  const getHeaderInfo = () => {
    if (activeRole === 'client') {
      return {
        title: 'Client Legal Profile',
        subtitle: `${formData.name} • NyaySetu Client Litigation Console`,
        badgeText: 'Verified Client Account',
        roleBadge: 'CLIENT',
        subBadgeIcon: <Briefcase size={14} color="#1D4ED8" />,
        subBadgeText: `Assigned: ${formData.assignedAdvocate?.split('(')[0]?.trim() || 'Adv. Rajeshwar Rao'}`,
        statusPill: '✓ Verified Corporate Litigant',
        icon: <Building size={32} color="#D4AF37" strokeWidth={1.8} />,
      };
    }
    if (activeRole === 'citizen') {
      return {
        title: 'Citizen Legal Profile',
        subtitle: `${formData.name} • Free Legal Access & Public Rights Console`,
        badgeText: 'Registered Citizen Account',
        roleBadge: 'CITIZEN',
        subBadgeIcon: <MapPin size={14} color="#1D4ED8" />,
        subBadgeText: `District: ${formData.district}, ${formData.state}`,
        statusPill: '✓ Registered Citizen Litigant',
        icon: <UserCheck size={32} color="#D4AF37" strokeWidth={1.8} />,
      };
    }
    if (activeRole === 'admin') {
      return {
        title: 'Super Admin Profile',
        subtitle: `${formData.name} • Central Legal Administration & Governance`,
        badgeText: 'Super Admin Active',
        roleBadge: 'SUPER ADMIN',
        subBadgeIcon: <Shield size={14} color="#1D4ED8" />,
        subBadgeText: `Role: ${formData.adminRole}`,
        statusPill: '✓ Central Registry Authority',
        icon: <ShieldCheck size={32} color="#D4AF37" strokeWidth={1.8} />,
      };
    }
    // Advocate
    return {
      title: 'Advocate Profile',
      subtitle: `${formData.enrolmentNumber} • NyaySetu Advocate Console`,
      badgeText: 'Verified Advocate Profile',
      roleBadge: 'ADVOCATE',
      subBadgeIcon: <IdCard size={15} color="#1D4ED8" strokeWidth={2.2} />,
      subBadgeText: `Enrolment No: ${formData.enrolmentNumber}`,
      statusPill: '✓ Bar Council Verified',
      icon: <Scale size={34} color="#D4AF37" strokeWidth={1.8} />,
    };
  };

  const headerInfo = getHeaderInfo();

  return (
    <div
      className="profile-subview-page"
      style={{
        width: '100%',
        maxWidth: '100%',
        padding: '0 8px 88px',
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
    >
      {/* Hidden File Input for Native Photo Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {/* 1. Subview Header Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '16px 18px',
          background: '#FFFFFF',
          borderBottom: '1.5px solid #F1E9DB',
          borderRadius: '16px',
          marginBottom: '20px',
          boxShadow: '0 2px 8px rgba(10, 25, 47, 0.03)',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: '1 1 220px' }}>
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: '1.5px solid #E2E8F0',
                background: '#F8FAFC',
                cursor: 'pointer',
                color: '#0A192F',
                transition: 'all 0.15s ease',
                flexShrink: 0,
              }}
              title="Back to Dashboard"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 'clamp(17px, 4vw, 20px)',
                fontWeight: 800,
                color: '#0A192F',
                letterSpacing: '-0.2px',
                lineHeight: 1.25,
              }}
            >
              {headerInfo.title}
            </h1>
            <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: 500, display: 'block', marginTop: '2px' }}>
              {headerInfo.subtitle}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            background: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: '9999px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#166534',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#22C55E',
              boxShadow: '0 0 0 2px rgba(34, 197, 94, 0.25)',
              flexShrink: 0,
            }}
          />
          <span>{headerInfo.badgeText}</span>
        </div>
      </div>

      {/* Main Full-Width Stacked Content */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* ===================================================================== */}
        {/* SECTION 1: IDENTITY CARD (2-Tone Executive Split Card)               */}
        {/* ===================================================================== */}
        <div className="profile-executive-split-card">
          {/* Left Dark Navy Column */}
          <div className="profile-executive-left-navy">
            {/* Avatar circle with camera upload button */}
            <div style={{ position: 'relative', width: '74px', height: '74px' }}>
              <div
                style={{
                  width: '74px',
                  height: '74px',
                  borderRadius: '50%',
                  background: '#0B1B33',
                  border: '2px solid #D4AF37',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                  overflow: 'hidden',
                }}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={formData.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <span style={{ fontSize: '24px', fontWeight: 700, color: '#D4AF37' }}>
                    {formData.name?.replace('Adv. ', '').charAt(0) || 'U'}
                  </span>
                )}
              </div>

              {/* Camera upload badge button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  position: 'absolute',
                  bottom: '-2px',
                  right: '-2px',
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: '#D4AF37',
                  border: '2px solid #0B1B33',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 0,
                  color: '#0B1B33',
                  boxShadow: '0 2px 5px rgba(0, 0, 0, 0.25)',
                  transition: 'transform 0.15s ease',
                }}
                title="Update Profile Photo"
                aria-label="Update Profile Photo"
              >
                <Camera size={13} strokeWidth={2.4} />
              </button>

              {avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: '#EF4444',
                    border: '1.5px solid #0B1B33',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                    color: '#FFFFFF',
                  }}
                  title="Remove Photo"
                  aria-label="Remove Photo"
                >
                  <X size={11} />
                </button>
              )}
            </div>

            {/* Role Icon */}
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {headerInfo.icon}
              <div
                style={{
                  width: '38px',
                  height: '1.5px',
                  backgroundColor: '#D4AF37',
                  marginTop: '8px',
                  borderRadius: '2px',
                }}
              />
            </div>
          </div>

          {/* Right White Content Column */}
          <div className="profile-executive-right-white">
            {/* Name */}
            <h2
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#0A192F',
                margin: 0,
                letterSpacing: '-0.2px',
              }}
            >
              {formData.name}
            </h2>

            {/* Role badge */}
            <div
              style={{
                backgroundColor: '#FEF3C7',
                color: '#92400E',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.4px',
                padding: '4px 12px',
                borderRadius: '9999px',
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignSelf: 'flex-start',
              }}
            >
              {headerInfo.roleBadge}
            </div>

            {/* Sub-badge identifier */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '13.5px',
                fontWeight: 700,
                color: '#1D4ED8',
              }}
            >
              {headerInfo.subBadgeIcon}
              <span>{headerInfo.subBadgeText}</span>
            </div>

            {/* Status Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                background: '#DCFCE7',
                border: '1px solid #86EFAC',
                borderRadius: '9999px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#15803D',
                alignSelf: 'flex-start',
              }}
            >
              <ShieldCheck size={14} color="#16A34A" strokeWidth={2.4} />
              <span>{headerInfo.statusPill}</span>
            </div>

            {/* Divider */}
            <div
              style={{
                height: '1px',
                background: '#F1E9DB',
                margin: '4px 0 6px 0',
                width: '100%',
              }}
            />

            {/* Action Buttons: Edit Profile + Change Password */}
            <div className="nyay-responsive-grid-2" style={{ gap: '12px', width: '100%' }}>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '11px 16px',
                  background: 'linear-gradient(135deg, #D4AF37 0%, #B89628 100%)',
                  color: '#0A192F',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(212, 175, 55, 0.25)',
                  transition: 'transform 0.15s ease',
                }}
              >
                <Edit size={15} />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPasswordError('');
                  setIsPasswordModalOpen(true);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '11px 16px',
                  background: '#0A192F',
                  color: '#F3E5AB',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  border: '1px solid #D4AF37',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(10, 25, 47, 0.15)',
                  transition: 'transform 0.15s ease',
                }}
              >
                <KeyRound size={15} color="#D4AF37" />
                <span>Change Password</span>
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* SECTION 2: ROLE-SPECIFIC DETAIL CARDS                                */}
        {/* ===================================================================== */}

        {/* 1. ADVOCATE SPECIFIC CARDS */}
        {activeRole === 'advocate' && (
          <>
            {/* Card 2: Practice Overview Card */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '26px 24px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '20px',
                }}
              >
                <h3
                  style={{
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#0A192F',
                    margin: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <Scale size={18} color="#0A192F" />
                  <span>Practice Overview</span>
                </h3>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#1E40AF',
                    background: '#EFF6FF',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    border: '1px solid #BFDBFE',
                  }}
                >
                  eCourts Synced
                </span>
              </div>

              {/* 4 Stat Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))',
                  gap: '14px',
                }}
              >
                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '14px', padding: '16px' }}>
                  <Briefcase size={18} color="#1D4ED8" />
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#0A192F', margin: '8px 0 2px' }}>24</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>Active Cases</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>In trial & hearings</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '14px', padding: '16px' }}>
                  <Award size={18} color="#D97706" />
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#0A192F', margin: '8px 0 2px' }}>138</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>Cases Won</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Decreed & disposed</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '14px', padding: '16px' }}>
                  <Clock size={18} color="#059669" />
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#0A192F', margin: '8px 0 2px' }}>
                    {formData.experience || '14 yrs'}
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>Experience</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>High Court & Civil Bar</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '14px', padding: '16px' }}>
                  <Star size={18} color="#D97706" />
                  <div style={{ fontSize: '24px', fontWeight: 800, color: '#0A192F', margin: '8px 0 2px' }}>4.8 ★</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B' }}>Rating</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Top Rated Counsel</div>
                </div>
              </div>
            </div>

            {/* Card 3: Contact & Official Verification */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '26px 24px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldCheck size={18} color="#059669" style={{ flexShrink: 0 }} />
                  <span>Contact & Official Verification</span>
                </h3>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#166534', background: '#F0FDF4', padding: '4px 10px', borderRadius: '6px', border: '1px solid #BBF7D0', whiteSpace: 'nowrap' }}>
                  Active & Compliant
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '14px' }}>
                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', minWidth: 0 }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={13} color="#1D4ED8" /> Official Email</span>
                    <button type="button" onClick={() => handleCopy(formData.email, 'Email')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', flexShrink: 0 }}><Copy size={13} /></button>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', overflowWrap: 'anywhere' }}>{formData.email}</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', minWidth: 0 }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={13} color="#059669" /> Registered Mobile</span>
                    <button type="button" onClick={() => handleCopy(formData.mobile, 'Mobile')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', flexShrink: 0 }}><Copy size={13} /></button>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', overflowWrap: 'anywhere' }}>{formData.mobile}</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={13} color="#D97706" /> Judicial District & State
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px' }}>
                    {formData.district}, {formData.state || 'Maharashtra'}
                  </div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Award size={13} color="#D4AF37" /> Bar Council Verification
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#059669', marginTop: '6px' }}>
                    ✓ Verified via DigiLocker & BCI
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4: Professional Practice Details */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '26px 24px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Gavel size={18} color="#0A192F" />
                <span>Professional Practice Details</span>
              </h3>

              {/* Bio */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '6px' }}>
                  Advocate Biography & Practice Summary
                </label>
                <div style={{ background: '#FAF9F6', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '12px 16px', fontSize: '13px', color: '#334155', lineHeight: '1.6' }}>
                  {formData.bio}
                </div>
              </div>

              {/* Core Practice Areas */}
              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '8px' }}>
                  Core Practice Areas
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {(formData.practiceAreas ? formData.practiceAreas.split(/[,&]/) : ['Criminal', 'Civil', 'Family', 'Property', 'Commercial Litigation']).map((pa, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        color: '#1E40AF',
                        fontSize: '12px',
                        fontWeight: 600,
                        padding: '5px 12px',
                        borderRadius: '6px',
                      }}
                    >
                      {pa.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Courts of Regular Appearance */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#64748B', marginBottom: '8px' }}>
                  Courts of Regular Appearance
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {(formData.courts ? formData.courts.split(',') : ['Bombay High Court', 'Mumbai Sessions Court', 'NCLT Mumbai Bench']).map((court, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: '#FFFBEB',
                        border: '1px solid #FDE68A',
                        color: '#B45309',
                        fontSize: '12px',
                        fontWeight: 600,
                        padding: '5px 12px',
                        borderRadius: '6px',
                      }}
                    >
                      🏛️ {court.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* 2. CLIENT SPECIFIC CARDS */}
        {activeRole === 'client' && (
          <>
            {/* Card 2: Legal Representation & Counsel */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '22px 18px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Scale size={18} color="#D4AF37" style={{ flexShrink: 0 }} />
                  <span>Legal Representation & Counsel on Record</span>
                </h3>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#166534', background: '#F0FDF4', padding: '4px 10px', borderRadius: '6px', border: '1px solid #BBF7D0', whiteSpace: 'nowrap' }}>
                  Vakalatnama Active
                </span>
              </div>

              <div style={{ background: '#FAF9F6', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', boxSizing: 'border-box' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#0A192F', color: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, flexShrink: 0 }}>
                    ⚖️
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ margin: 0, fontSize: '15px', color: '#0A192F', fontWeight: 800 }}>
                      {formData.assignedAdvocate}
                    </h4>
                    <span style={{ fontSize: '12.5px', color: '#64748B', display: 'block', marginTop: '2px', lineHeight: 1.4 }}>
                      Primary Advocate on Record • Vakalatnama Executed for Commercial Court Proceedings
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px', fontSize: '12.5px', color: '#334155', marginTop: '12px', lineHeight: 1.4 }}>
                  <span>🏛️ <strong>Jurisdiction:</strong> Bombay High Court & City Civil Court</span>
                  <span>📄 <strong>Matter Category:</strong> {formData.matterType || 'Commercial Litigation'}</span>
                  <span>🛡️ <strong>Privilege:</strong> Sec. 126 Evidence Act Protected</span>
                </div>
              </div>
            </div>

            {/* Card 3: Contact & Address Information */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '22px 18px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={18} color="#1D4ED8" style={{ flexShrink: 0 }} />
                <span>Contact & Registered Service Address</span>
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '14px', width: '100%', boxSizing: 'border-box' }}>
                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', minWidth: 0, boxSizing: 'border-box' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={13} color="#1D4ED8" /> Email Address</span>
                    <button type="button" onClick={() => handleCopy(formData.email, 'Email')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', flexShrink: 0, padding: '2px' }}><Copy size={13} /></button>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', overflowWrap: 'anywhere' }}>{formData.email}</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', minWidth: 0, boxSizing: 'border-box' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={13} color="#059669" /> Mobile Number</span>
                    <button type="button" onClick={() => handleCopy(formData.mobile, 'Mobile')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', flexShrink: 0, padding: '2px' }}><Copy size={13} /></button>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', overflowWrap: 'anywhere' }}>{formData.mobile}</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', gridColumn: '1 / -1', minWidth: 0, boxSizing: 'border-box' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={13} color="#D97706" style={{ flexShrink: 0 }} /> Registered Legal Service Address
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', lineHeight: 1.45, overflowWrap: 'anywhere' }}>
                    {formData.address}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4: Client Account Status */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '22px 18px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0 }} />
                <span>Account Status & Litigation Console Privileges</span>
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 18px', fontSize: '13px', color: '#334155', lineHeight: 1.45 }}>
                <div>● <strong>Account Status:</strong> <span style={{ color: '#059669', fontWeight: 700 }}>Active & Verified</span></div>
                <div>● <strong>Document Vault:</strong> <span style={{ color: '#1E40AF', fontWeight: 700 }}>Full Client Access</span></div>
                <div>● <strong>Court Tracking:</strong> <span style={{ color: '#1E40AF', fontWeight: 700 }}>Live eCourts Status Sync</span></div>
              </div>
            </div>
          </>
        )}

        {/* 3. CITIZEN SPECIFIC CARDS */}
        {activeRole === 'citizen' && (
          <>
            {/* Card 2: Contact & Residential Details */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '26px 24px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: '0 0 18px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <UserCheck size={18} color="#1D4ED8" />
                <span>Contact & Residential Information</span>
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '14px' }}>
                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', minWidth: 0 }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={13} color="#1D4ED8" /> Email Address</span>
                    <button type="button" onClick={() => handleCopy(formData.email, 'Email')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', flexShrink: 0 }}><Copy size={13} /></button>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', overflowWrap: 'anywhere' }}>{formData.email}</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', minWidth: 0 }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={13} color="#059669" /> Mobile Number</span>
                    <button type="button" onClick={() => handleCopy(formData.mobile, 'Mobile')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', flexShrink: 0 }}><Copy size={13} /></button>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', overflowWrap: 'anywhere' }}>{formData.mobile}</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={13} color="#D97706" /> District & State
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px' }}>
                    {formData.district}, {formData.state}
                  </div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={13} color="#D97706" /> Full Address
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px' }}>
                    {formData.address}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Free Legal Aid & Public Legal Services */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '26px 24px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Scale size={18} color="#0A192F" style={{ flexShrink: 0 }} />
                  <span>Free Legal Aid & Public Legal Access</span>
                </h3>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#1E40AF', background: '#EFF6FF', padding: '4px 10px', borderRadius: '6px', border: '1px solid #BFDBFE', whiteSpace: 'nowrap' }}>
                  Article 39A Protected
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '14px' }}>
                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>NALSA National Legal Aid Helpline</div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#DC2626', marginTop: '4px' }}>📞 15100</div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Toll Free 24x7 Citizen Support</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>Jurisdictional Legal Authority</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#0A192F', marginTop: '4px' }}>
                    DLSA {formData.district}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>District Legal Services Committee</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>Citizen Legal Eligibility</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
                    ✓ Eligible for Pro Bono Legal Aid
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>State-Appointed Counsel Assistance</div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 4. ADMIN SPECIFIC CARDS */}
        {activeRole === 'admin' && (
          <>
            {/* Card 2: Administrative Role & System Authority */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '26px 24px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldCheck size={18} color="#D4AF37" style={{ flexShrink: 0 }} />
                  <span>Administrative Role & System Governance</span>
                </h3>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#92400E', background: '#FEF3C7', padding: '4px 10px', borderRadius: '6px', border: '1px solid #FDE68A', whiteSpace: 'nowrap' }}>
                  Tier 1 Security Clearance
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '14px' }}>
                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>Administrative Title</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0A192F', marginTop: '4px' }}>
                    {formData.adminRole}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>National Portal Controller</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>Platform Governance</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
                    All 4 Panels Active
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Advocate, Client, Citizen, System</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>Account Status</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#1E40AF', marginTop: '4px' }}>
                    {formData.status || 'Active & Verified'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>2FA Hardened Session</div>
                </div>
              </div>
            </div>

            {/* Card 3: Contact & Central Registry Verification */}
            <div
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #F1E9DB',
                borderRadius: '20px',
                padding: '26px 24px',
                boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0A192F', margin: '0 0 18px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Building size={18} color="#0A192F" />
                <span>Central Administration Hub & Contact</span>
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '14px' }}>
                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', minWidth: 0 }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={13} color="#1D4ED8" /> Administrator Email</span>
                    <button type="button" onClick={() => handleCopy(formData.email, 'Email')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', flexShrink: 0 }}><Copy size={13} /></button>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', overflowWrap: 'anywhere' }}>{formData.email}</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', minWidth: 0 }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Phone size={13} color="#059669" /> Registered Phone</span>
                    <button type="button" onClick={() => handleCopy(formData.mobile, 'Mobile')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', flexShrink: 0 }}><Copy size={13} /></button>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px', overflowWrap: 'anywhere' }}>{formData.mobile}</div>
                </div>

                <div style={{ background: '#FAF9F6', border: '1px solid #F1E9DB', borderRadius: '12px', padding: '14px', gridColumn: '1 / -1', minWidth: 0 }}>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Building size={13} color="#D4AF37" /> Central Registry Location
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0A192F', marginTop: '6px' }}>
                    {formData.district || 'Central Registry, High Court Administrative Block, Mumbai'}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ===================================================================== */}
        {/* SECTION 3: COMMON APP SETTINGS (All 4 Profiles)                       */}
        {/* ===================================================================== */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1.5px solid #F1E9DB',
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '0 2px 10px rgba(10, 25, 47, 0.03)',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {onOpenLanguageModal && (
              <button
                type="button"
                onClick={onOpenLanguageModal}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  background: '#FAF9F6',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  color: '#0A192F',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  width: '100%',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Globe size={16} color="#0A192F" /> Change App Language
                </span>
                <span style={{ color: '#1D4ED8', fontWeight: 700 }}>
                  {currentLocale === 'mr' ? 'मराठी' : currentLocale === 'hi' ? 'हिंदी' : 'English'} &gt;
                </span>
              </button>
            )}

            {onOpenNotificationModal && (
              <button
                type="button"
                onClick={onOpenNotificationModal}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  background: '#FAF9F6',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  color: '#0A192F',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  width: '100%',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Bell size={16} color="#0A192F" /> Notification Preferences
                </span>
                <ChevronRight size={16} color="#94A3B8" />
              </button>
            )}

            {onOpenTermsModal && (
              <button
                type="button"
                onClick={onOpenTermsModal}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  background: '#FAF9F6',
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  color: '#0A192F',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  width: '100%',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Gavel size={16} color="#0A192F" /> Terms & Legal Disclaimer
                </span>
                <ChevronRight size={16} color="#94A3B8" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODAL 1: EDIT PROFILE MODAL (Role-Specific Form Fields)               */}
      {/* ===================================================================== */}
      {isEditModalOpen && (
        <div
          className="client-modal-backdrop"
          onClick={() => setIsEditModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 25, 47, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
        >
          <div
            className="client-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '560px',
              width: '95%',
              background: '#FFFFFF',
              borderRadius: '16px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 40px rgba(10, 25, 47, 0.25)',
            }}
          >
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#FAF9F6',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Edit size={18} color="#D4AF37" /> Edit Profile Information
              </h3>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748B' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProfile} style={{ padding: '24px' }}>
              {/* Common: Full Name */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13.5px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Common: Mobile & Email */}
              <div className="nyay-responsive-grid-2" style={{ gap: '14px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.mobile}
                    onKeyDown={blockNonNumericKeys}
                    onChange={(e) => setFormData({ ...formData, mobile: sanitizeMobileInput(e.target.value) })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13.5px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '13.5px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              {/* ADVOCATE FORM FIELDS */}
              {activeRole === 'advocate' && (
                <>
                  <div className="nyay-responsive-grid-2" style={{ gap: '14px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                        Bar Enrollment Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.enrolmentNumber}
                        onChange={(e) => setFormData({ ...formData, enrolmentNumber: e.target.value })}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                        Years of Experience *
                      </label>
                      <input
                        type="text"
                        value={formData.experience}
                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Core Practice Areas
                    </label>
                    <input
                      type="text"
                      value={formData.practiceAreas}
                      placeholder="e.g. Criminal, Civil, Family, Property, Commercial Litigation"
                      onChange={(e) => setFormData({ ...formData, practiceAreas: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Courts of Regular Appearance
                    </label>
                    <input
                      type="text"
                      value={formData.courts}
                      placeholder="e.g. Bombay High Court, City Civil Court, NCLT"
                      onChange={(e) => setFormData({ ...formData, courts: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Advocate Biography & Practice Summary
                    </label>
                    <textarea
                      rows="3"
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </>
              )}

              {/* CLIENT FORM FIELDS */}
              {activeRole === 'client' && (
                <>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Registered Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Assigned Advocate on Record
                    </label>
                    <input
                      type="text"
                      value={formData.assignedAdvocate}
                      onChange={(e) => setFormData({ ...formData, assignedAdvocate: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </>
              )}

              {/* CITIZEN FORM FIELDS */}
              {activeRole === 'citizen' && (
                <>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Residential Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div className="nyay-responsive-grid-2" style={{ gap: '14px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                        District *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.district}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* ADMIN FORM FIELDS */}
              {activeRole === 'admin' && (
                <>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Administrative Role *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.adminRole}
                      onChange={(e) => setFormData({ ...formData, adminRole: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                      Administrative Registry / Location
                    </label>
                    <input
                      type="text"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </>
              )}

              {/* Footer Modal Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  style={{
                    background: 'transparent',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    padding: '9px 18px',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    color: '#475569',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    background: 'linear-gradient(135deg, #D4AF37 0%, #B89628 100%)',
                    color: '#0A192F',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '9px 24px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: CHANGE PASSWORD MODAL (All 4 Profiles)                       */}
      {/* ===================================================================== */}
      {isPasswordModalOpen && (
        <div
          className="client-modal-backdrop"
          onClick={() => setIsPasswordModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 25, 47, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
        >
          <div
            className="client-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '480px',
              width: '95%',
              background: '#FFFFFF',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(10, 25, 47, 0.25)',
            }}
          >
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#FAF9F6',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#0A192F', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <KeyRound size={18} color="#D4AF37" /> Change Password
              </h3>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748B' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit} style={{ padding: '24px' }}>
              {passwordError && (
                <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', borderRadius: '8px', padding: '10px 14px', fontSize: '12.5px', marginBottom: '16px' }}>
                  ⚠️ {passwordError}
                </div>
              )}

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                  Current Password
                </label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                  New Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ marginBottom: '22px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0A192F', marginBottom: '6px' }}>
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  style={{
                    background: 'transparent',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    padding: '9px 18px',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    color: '#475569',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    background: 'linear-gradient(135deg, #D4AF37 0%, #B89628 100%)',
                    color: '#0A192F',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '9px 24px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
