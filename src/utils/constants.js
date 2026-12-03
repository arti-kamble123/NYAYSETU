/**
 * Application Constants for NyaySetu Legal Technology Platform
 * Matches lib/core/constants/app_constants.dart
 */
export const AppConstants = {
  appName: 'NYAYSETU',
  appNameHindi: 'न्यायसेतू',
  appTagline: 'Justice for All, One Platform',
  appVersion: '1.0.0+1',

  // Primary User Roles
  roleAdmin: 'ADMIN',
  roleAdvocate: 'ADVOCATE',
  roleClient: 'CLIENT',
  roleCitizen: 'CITIZEN',

  // Indian Legal Categories
  legalCategories: [
    'Constitutional Law',
    'Criminal Law (BNS/BNSS/BSA)',
    'Civil Procedure & Litigation',
    'Family & Matrimonial Law',
    'Property & Real Estate',
    'Consumer Protection',
    'Cyber & Information Technology Law',
    'Labour & Industrial Law',
    'Women & Child Rights',
    'Senior Citizen Welfare',
    'Motor Vehicle & Accidents',
    'Banking, Finance & SARFAESI',
    'Taxation & GST',
    'Intellectual Property (IPR)',
    'Right to Information (RTI)',
    'Arbitration & Conciliation',
    'Environmental Protection',
    'Legal Aid & Pro Bono Services',
  ],

  // Case Statuses
  statusDraft: 'Draft',
  statusFiled: 'Filed',
  statusPending: 'Pending',
  statusHearingScheduled: 'Hearing Scheduled',
  statusJudgment: 'Judgment Delivered',
  statusDisposed: 'Disposed',
  statusClosed: 'Closed',

  // Legal Notice Types
  noticeTypes: [
    'Recovery of Money / Payment Demand',
    'Eviction & Rent Default (Tenancy)',
    'Breach of Commercial Contract',
    'Consumer Deficiency of Service',
    'Cheque Bounce (Section 138 NI Act)',
    'Property Dispute & Title Infringement',
    'Employment & Unlawful Termination',
    'Defamation & Cease-and-Desist',
    'Divorce / Restitution of Conjugal Rights',
  ],

  // Official Legal Sources
  indiaCodeUrl: 'https://www.indiacode.nic.in',
  supremeCourtUrl: 'https://main.sci.gov.in',
  ecourtsServicesUrl: 'https://services.ecourts.gov.in',
  nalsaLegalAidUrl: 'https://nalsa.gov.in',
  digitalIndiaLegalUrl: 'https://legalaffairs.gov.in',

  // Statutory Disclaimers
  legalDisclaimerText:
    'NYAYSETU provides legal technology tools, statutory databases, and lawyer-matching services for informational and workflow purposes only. ' +
    'The platform does not render legal advice. Transmission of information does not create an attorney-client relationship until explicitly confirmed through formal vakalatnama or engagement agreement. ' +
    'All AI-assisted drafts and statutory summaries must be verified with an enrolled Advocate before submission to any court or authority.',
};
