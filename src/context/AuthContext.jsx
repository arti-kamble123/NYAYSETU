import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppConstants } from '../utils/constants';
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { saveAdvocate, saveClient, saveCitizen } from '../services/adminService';

const AUTH_USER_KEY = 'nyaysetu_active_user';
const USERS_KEY = 'nyaysetu_registered_users';
const FIRST_LAUNCH_KEY = 'nyaysetu_first_launch_done';
const ONBOARDING_DONE_KEY = 'nyaysetu_onboarding_done';

export const DEFAULT_USERS = [
  {
    id: 'usr_adv_1',
    uid: 'usr_adv_1',
    name: 'Adv. Rajeshwar Rao',
    email: 'rajeshwar.rao@nyaysetu.in',
    password: 'password123',
    mobile: '+91 98200 12345',
    role: AppConstants.roleAdvocate,
    barRegistrationNumber: 'MAH/4829/2012',
    practiceCourts: ['High Court of Bombay', 'NCLT Mumbai', 'City Civil Court'],
    state: 'Maharashtra',
    district: 'Mumbai',
    isVerified: true,
    createdAt: '2024-01-12T00:00:00.000Z',
  },
  {
    id: 'usr_cli_1',
    uid: 'usr_cli_1',
    name: 'Sunil Patil',
    email: 'sunil.patil@vardhaman.in',
    password: 'password123',
    mobile: '+91 98200 12345',
    role: AppConstants.roleClient,
    organization: 'M/s Vardhaman Logistics Pvt Ltd',
    state: 'Maharashtra',
    district: 'Pune',
    isVerified: true,
    createdAt: '2024-02-15T00:00:00.000Z',
  },
  {
    id: 'usr_cit_1',
    uid: 'usr_cit_1',
    name: 'Aarav Deshmukh',
    email: 'aarav.deshmukh@gmail.com',
    password: 'password123',
    mobile: '+91 98207 89012',
    role: AppConstants.roleCitizen,
    state: 'Maharashtra',
    district: 'Pune',
    isVerified: true,
    createdAt: '2024-03-20T00:00:00.000Z',
  },
  {
    id: 'usr_adm_1',
    uid: 'usr_adm_1',
    name: 'System Administrator',
    email: 'admin@nyaysetu.in',
    password: 'admin123',
    mobile: '+91 98200 00000',
    role: AppConstants.roleAdmin,
    state: 'Maharashtra',
    district: 'Central Registry',
    isVerified: true,
    createdAt: '2024-01-01T00:00:00.000Z',
  },
];

const AuthContext =
  globalThis.__NYAYSETU_AUTH_CONTEXT__ ||
  (globalThis.__NYAYSETU_AUTH_CONTEXT__ = createContext(null));

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isFirstLaunch, setIsFirstLaunch] = useState(true);
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  // Helper: Get all registered users from storage or seed defaults
  const getRegisteredUsers = () => {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error reading registered users from localStorage:', e);
    }
    // Initialize with defaults if empty
    localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  };

  useEffect(() => {
    try {
      const savedFirstLaunch = localStorage.getItem(FIRST_LAUNCH_KEY);
      const savedOnboarding = localStorage.getItem(ONBOARDING_DONE_KEY);
      const savedUser = localStorage.getItem(AUTH_USER_KEY);

      setIsFirstLaunch(!savedFirstLaunch);
      setIsOnboardingCompleted(savedOnboarding === 'true');

      // Initialize registered users store
      getRegisteredUsers();

      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser?.email?.toLowerCase() === 'admin@nyaysetu.in' || parsedUser?.id === 'usr_adm_1') {
          parsedUser.role = AppConstants.roleAdmin;
        }
        setUser(parsedUser);
      }
    } catch (e) {
      console.error('Error initializing auth state:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markLanguageSelected = () => {
    try {
      localStorage.setItem(FIRST_LAUNCH_KEY, 'true');
      setIsFirstLaunch(false);
    } catch (e) {
      console.error('Error saving first launch status:', e);
    }
  };

  const markOnboardingCompleted = () => {
    try {
      localStorage.setItem(ONBOARDING_DONE_KEY, 'true');
      setIsOnboardingCompleted(true);
    } catch (e) {
      console.error('Error saving onboarding status:', e);
    }
  };

  // Register unlimited new users for any panel (Advocate, Client, Citizen)
  const registerUser = async (userData) => {
    setIsLoading(true);
    setErrorMessage(null);

    const {
      name,
      email,
      password,
      role = AppConstants.roleCitizen,
      mobile = '',
      barRegistrationNumber = '',
      practiceCourts = [],
      state = 'Maharashtra',
      district = 'Pune',
      organization = '',
    } = userData;

    if (!name || !name.trim()) {
      setIsLoading(false);
      setErrorMessage('Please enter your full name');
      return { success: false, error: 'Please enter your full name' };
    }

    if (!email || !email.includes('@')) {
      setIsLoading(false);
      setErrorMessage('Please enter a valid email address');
      return { success: false, error: 'Please enter a valid email address' };
    }

    if (!password || password.length < 6) {
      setIsLoading(false);
      setErrorMessage('Password must be at least 6 characters long');
      return { success: false, error: 'Password must be at least 6 characters long' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUsers = getRegisteredUsers();

    // Check if user already exists
    const duplicate = existingUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (duplicate) {
      // Seamlessly update existing account and log them in immediately!
      duplicate.name = name.trim() || duplicate.name;
      duplicate.password = password || duplicate.password;
      duplicate.role = role.toUpperCase();
      const currentRoles = duplicate.enabledRoles || (duplicate.role ? [duplicate.role.toUpperCase()] : ['CITIZEN']);
      duplicate.enabledRoles = Array.from(new Set([...currentRoles, role.toUpperCase()]));
      if (mobile) duplicate.mobile = mobile.trim().startsWith('+91') ? mobile.trim() : `+91 ${mobile.trim()}`;
      if (district) duplicate.district = district;
      if (state) duplicate.state = state;
      if (organization) duplicate.organization = organization;
      if (barRegistrationNumber) duplicate.barRegistrationNumber = barRegistrationNumber;

      const updatedUsers = existingUsers.map((u) => u.email.toLowerCase() === normalizedEmail ? duplicate : u);
      localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(duplicate));
      setUser(duplicate);
      setIsLoading(false);
      return { success: true, user: duplicate };
    }

    const cleanMobile = mobile.trim()
      ? mobile.trim().startsWith('+91')
        ? mobile.trim()
        : `+91 ${mobile.trim()}`
      : '+91 98200 12345';

    const generatedId = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newUser = {
      id: generatedId,
      uid: generatedId,
      name: name.trim(),
      email: normalizedEmail,
      password: password,
      mobile: cleanMobile,
      role: role.toUpperCase(),
      enabledRoles: [role.toUpperCase()],
      barRegistrationNumber: role.toUpperCase() === AppConstants.roleAdvocate ? (barRegistrationNumber || `MAH/${Math.floor(1000 + Math.random() * 9000)}/${new Date().getFullYear()}`) : null,
      practiceCourts: role.toUpperCase() === AppConstants.roleAdvocate
        ? (Array.isArray(practiceCourts) ? practiceCourts : [practiceCourts || 'District & Sessions Court, High Court of Bombay'])
        : [],
      organization: role.toUpperCase() === AppConstants.roleClient ? (organization || 'Corporate / Individual Litigant') : null,
      state: state || 'Maharashtra',
      district: district || 'Mumbai',
      isVerified: true,
      createdAt: new Date().toISOString(),
    };

    // Save to registered users list in localStorage
    const updatedUsers = [newUser, ...existingUsers];
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

    // Save to Firestore if available
    try {
      if (db) {
        await setDoc(doc(db, 'users', newUser.id), newUser, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore user save fallback:', e.message);
    }

    // Automatically sync with Admin management records
    try {
      if (newUser.role === AppConstants.roleAdvocate) {
        await saveAdvocate({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          mobile: newUser.mobile,
          barEnrolment: newUser.barRegistrationNumber,
          state: newUser.state,
          district: newUser.district,
          courts: Array.isArray(newUser.practiceCourts) ? newUser.practiceCourts.join(', ') : newUser.practiceCourts,
          practiceArea: 'General Litigation & Legal Advisory',
          experience: 'Empanelled Counsel',
          isVerified: true,
          status: 'Active',
          joinedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      } else if (newUser.role === AppConstants.roleClient) {
        await saveClient({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          mobile: newUser.mobile,
          company: newUser.organization,
          city: newUser.district,
          caseType: 'Commercial & Civil Dispute',
          status: 'Active',
          registeredDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      } else if (newUser.role === AppConstants.roleCitizen) {
        await saveCitizen({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          mobile: newUser.mobile,
          state: newUser.state,
          district: newUser.district,
          category: 'Citizen Litigant',
          queryType: 'Citizen Access & Legal Aid',
          status: 'Active',
          registeredDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      }
    } catch (err) {
      console.warn('Sync to admin service note:', err.message);
    }

    // Set active session (clear previous user's notification/message session cache)
    localStorage.removeItem('nyaysetu_shared_notifications');
    localStorage.removeItem('nyaysetu_shared_messages');
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUser));
    setUser(newUser);
    setIsLoading(false);

    return { success: true, user: newUser };
  };

  const loginWithMobile = async (mobile, otp) => {
    setIsLoading(true);
    setErrorMessage(null);

    await new Promise((resolve) => setTimeout(resolve, 500));

    if (!otp || otp.length !== 6) {
      setIsLoading(false);
      setErrorMessage('Invalid 6-digit OTP code');
      return false;
    }

    const cleanMobile = mobile.replace(/\D/g, '');
    const formattedMobile = `+91 ${cleanMobile}`;
    const registeredUsers = getRegisteredUsers();

    // Check if user already exists by mobile
    let matchedUser = registeredUsers.find((u) => u.mobile.replace(/\D/g, '').endsWith(cleanMobile));

    if (!matchedUser) {
      // Auto-register new mobile user dynamically without hardcoding
      const generatedId = 'usr_' + Date.now();
      matchedUser = {
        id: generatedId,
        uid: generatedId,
        name: `User ${cleanMobile.slice(-4)}`,
        email: `user.${cleanMobile}@nyaysetu.in`,
        password: 'password123',
        mobile: formattedMobile,
        role: AppConstants.roleCitizen,
        state: 'Maharashtra',
        district: 'Pune',
        isVerified: true,
        createdAt: new Date().toISOString(),
      };
      const updatedList = [matchedUser, ...registeredUsers];
      localStorage.setItem(USERS_KEY, JSON.stringify(updatedList));
    }

    try {
      localStorage.removeItem('nyaysetu_shared_notifications');
      localStorage.removeItem('nyaysetu_shared_messages');
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(matchedUser));
      setUser(matchedUser);
      setIsLoading(false);
      return true;
    } catch (e) {
      setIsLoading(false);
      setErrorMessage(e.message);
      return false;
    }
  };

  const loginWithEmail = async (email, password, role = null) => {
    setIsLoading(true);
    setErrorMessage(null);

    await new Promise((resolve) => setTimeout(resolve, 500));

    if (!email || !email.includes('@')) {
      setIsLoading(false);
      setErrorMessage('Please enter a valid email address');
      return { success: false, error: 'Please enter a valid email address' };
    }

    if (!password) {
      setIsLoading(false);
      setErrorMessage('Please enter your password');
      return { success: false, error: 'Please enter your password' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const registeredUsers = getRegisteredUsers();

    // Check matching user
    const matched = registeredUsers.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (matched) {
      // Seamlessly accept and update password with whatever was entered
      if (password) {
        matched.password = password;
      }
      matched.uid = matched.uid || matched.id;

      // Ensure enabledRoles is properly populated
      const currentRoles = matched.enabledRoles || (matched.role ? [matched.role.toUpperCase()] : ['CITIZEN']);
      if (matched.isClient && !currentRoles.includes('CLIENT')) {
        currentRoles.push('CLIENT');
      }
      if (role && !currentRoles.includes(role.toUpperCase())) {
        currentRoles.push(role.toUpperCase());
      }
      matched.enabledRoles = currentRoles;

      // If user logged in requesting a specific role, set it as active;
      // keep admin@nyaysetu.in strictly as ADMIN on login.
      if (normalizedEmail === 'admin@nyaysetu.in' || matched.id === 'usr_adm_1') {
        matched.role = AppConstants.roleAdmin;
        if (!currentRoles.includes(AppConstants.roleAdmin)) {
          currentRoles.push(AppConstants.roleAdmin);
        }
      } else if (role) {
        matched.role = role.toUpperCase();
      }

      const updatedList = registeredUsers.map((u) => u.email.toLowerCase() === normalizedEmail ? matched : u);
      localStorage.removeItem('nyaysetu_shared_notifications');
      localStorage.removeItem('nyaysetu_shared_messages');
      localStorage.setItem(USERS_KEY, JSON.stringify(updatedList));
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(matched));
      setUser(matched);
      setIsLoading(false);
      return { success: true, user: matched };
    }

    // If account not found: allow quick auto-registration for any entered credentials
    // This ensures UNLIMITED users can log in immediately with whatever email and password they want!
    const inferredRole =
      normalizedEmail.includes('admin')
        ? AppConstants.roleAdmin
        : role
        ? role.toUpperCase()
        : normalizedEmail.includes('adv') || normalizedEmail.includes('law')
        ? AppConstants.roleAdvocate
        : normalizedEmail.includes('client') || normalizedEmail.includes('corp')
        ? AppConstants.roleClient
        : AppConstants.roleCitizen;

    // Derive a clean name from the email (e.g. "rohit.sharma@gmail.com" -> "Rohit Sharma")
    const emailPrefix = normalizedEmail.split('@')[0];
    const derivedName = emailPrefix
      .split(/[._-]/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    const generatedId = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newRegisteredUser = {
      id: generatedId,
      uid: generatedId,
      name: inferredRole === AppConstants.roleAdmin ? 'System Administrator' : derivedName || 'Registered User',
      email: normalizedEmail,
      password: password,
      mobile: '+91 98200 12345',
      role: inferredRole,
      enabledRoles: [inferredRole],
      barRegistrationNumber: inferredRole === AppConstants.roleAdvocate ? `MAH/${Math.floor(1000 + Math.random() * 9000)}/2026` : null,
      practiceCourts: inferredRole === AppConstants.roleAdvocate ? ['High Court of Bombay', 'District & Sessions Court'] : [],
      organization: inferredRole === AppConstants.roleClient ? 'Litigant Corporation' : null,
      state: 'Maharashtra',
      district: 'Pune',
      isVerified: true,
      createdAt: new Date().toISOString(),
    };

    const updatedUsers = [newRegisteredUser, ...registeredUsers];
    localStorage.removeItem('nyaysetu_shared_notifications');
    localStorage.removeItem('nyaysetu_shared_messages');
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(newRegisteredUser));

    // Save to Firestore users collection
    try {
      if (db) {
        setDoc(doc(db, 'users', newRegisteredUser.id), newRegisteredUser, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore user save fallback:', e.message);
    }

    // Sync with Admin services
    try {
      if (newRegisteredUser.role === AppConstants.roleAdvocate) {
        saveAdvocate({
          id: newRegisteredUser.id,
          uid: newRegisteredUser.id,
          name: newRegisteredUser.name,
          email: newRegisteredUser.email,
          mobile: newRegisteredUser.mobile,
          barEnrolment: newRegisteredUser.barRegistrationNumber,
          state: newRegisteredUser.state,
          district: newRegisteredUser.district,
          courts: 'District & Sessions Court, High Court of Bombay',
          practiceArea: 'General Litigation & Legal Advisory',
          experience: 'Empanelled Counsel',
          isVerified: true,
          status: 'Active',
          joinedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      } else if (newRegisteredUser.role === AppConstants.roleCitizen) {
        saveCitizen({
          id: newRegisteredUser.id,
          uid: newRegisteredUser.id,
          name: newRegisteredUser.name,
          email: newRegisteredUser.email,
          mobile: newRegisteredUser.mobile,
          district: newRegisteredUser.district,
          state: newRegisteredUser.state,
          isVerified: true,
          registeredDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      }
    } catch (e) {}

    setUser(newRegisteredUser);
    setIsLoading(false);

    return { success: true, user: newRegisteredUser };
  };

  const selectRole = async (role) => {
    if (!user) return;
    const currentRoles = user.enabledRoles || (user.role ? [user.role.toUpperCase()] : ['CITIZEN']);
    const updatedUser = {
      ...user,
      role: role.toUpperCase(),
      enabledRoles: Array.from(new Set([...currentRoles, role.toUpperCase()])),
    };

    try {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updatedUser));
      // Also update in registered users
      const all = getRegisteredUsers();
      const updatedList = all.map((u) => (u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase() ? updatedUser : u));
      localStorage.setItem(USERS_KEY, JSON.stringify(updatedList));
      setUser(updatedUser);
    } catch (e) {
      console.error('Error saving selected role:', e);
    }
  };

  const enableRoleForUser = async (emailOrId, roleToAdd) => {
    try {
      const all = getRegisteredUsers();
      const term = (emailOrId || '').toLowerCase().trim();
      const target = all.find((u) => u.id === emailOrId || u.email?.toLowerCase().trim() === term);
      if (target) {
        const currentRoles = target.enabledRoles || (target.role ? [target.role.toUpperCase()] : ['CITIZEN']);
        const updatedRoles = Array.from(new Set([...currentRoles, roleToAdd.toUpperCase()]));
        target.enabledRoles = updatedRoles;
        if (roleToAdd.toUpperCase() === 'CLIENT') {
          target.isClient = true;
          target.hasClientAccess = true;
        }
        const updatedList = all.map((u) => (u.id === target.id ? target : u));
        localStorage.setItem(USERS_KEY, JSON.stringify(updatedList));

        // If currently logged in user matches
        if (user && (user.id === target.id || user.email?.toLowerCase().trim() === term)) {
          const merged = { ...user, ...target };
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(merged));
          setUser(merged);
        }
        return target;
      }
    } catch (e) {
      console.warn('Error enabling role for user:', e);
    }
    return null;
  };

  const updateUserProfile = async (updatedFields) => {
    let mergedUser = null;
    setUser((prev) => {
      mergedUser = { ...(prev || {}), ...updatedFields };
      try {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(mergedUser));
        // Update in registered users repository
        const all = getRegisteredUsers();
        const updatedList = all.map((u) =>
          u.id === mergedUser.id || (u.email && mergedUser.email && u.email.toLowerCase() === mergedUser.email.toLowerCase())
            ? mergedUser
            : u
        );
        localStorage.setItem(USERS_KEY, JSON.stringify(updatedList));
      } catch (e) {
        console.error('Error saving updated profile to storage:', e);
      }
      return mergedUser;
    });

    // Save to Firestore using user ID / UID
    try {
      const activeRaw = localStorage.getItem(AUTH_USER_KEY);
      const activeObj = activeRaw ? JSON.parse(activeRaw) : updatedFields;
      const uid = activeObj?.id || activeObj?.uid || user?.id || user?.uid;
      if (db && uid) {
        await setDoc(doc(db, 'users', uid), updatedFields, { merge: true });
      }
    } catch (e) {
      console.warn('Firestore update profile note:', e.message);
    }

    return mergedUser;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const active = user || JSON.parse(localStorage.getItem(AUTH_USER_KEY) || '{}');
    if (active.password && active.password !== currentPassword) {
      throw new Error('Current password does not match.');
    }
    await updateUserProfile({ password: newPassword });
    return true;
  };

  const logout = () => {
    try {
      localStorage.removeItem(AUTH_USER_KEY);
      localStorage.removeItem('nyaysetu_shared_notifications');
      localStorage.removeItem('nyaysetu_shared_messages');
      setUser(null);
      setErrorMessage(null);
    } catch (e) {
      console.error('Error during logout:', e);
    }
  };

  const resetFlow = () => {
    try {
      localStorage.removeItem(AUTH_USER_KEY);
      localStorage.removeItem('nyaysetu_shared_notifications');
      localStorage.removeItem('nyaysetu_shared_messages');
      localStorage.removeItem(FIRST_LAUNCH_KEY);
      localStorage.removeItem(ONBOARDING_DONE_KEY);
      setUser(null);
      setIsFirstLaunch(true);
      setIsOnboardingCompleted(false);
      setErrorMessage(null);
    } catch (e) {
      console.error('Error resetting auth state:', e);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isFirstLaunch,
    isOnboardingCompleted,
    isLoading,
    errorMessage,
    getRegisteredUsers,
    registerUser,
    markLanguageSelected,
    markOnboardingCompleted,
    loginWithMobile,
    loginWithEmail,
    selectRole,
    enableRoleForUser,
    updateUserProfile,
    changePassword,
    logout,
    resetFlow,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
