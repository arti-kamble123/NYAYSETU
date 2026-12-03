/// Application Constants for NyaySetu Legal Technology Platform
class AppConstants {
  AppConstants._();

  static const String appName = 'NYAYSETU';
  static const String appNameHindi = 'न्यायसेतू';
  static const String appTagline = 'Justice for All, One Platform';
  static const String appVersion = '1.0.0+1';

  // Primary User Roles
  static const String roleAdvocate = 'ADVOCATE';
  static const String roleClient = 'CLIENT';
  static const String roleCitizen = 'CITIZEN';

  // Indian Legal Categories
  static const List<String> legalCategories = [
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
  ];

  // Case Statuses
  static const String statusDraft = 'Draft';
  static const String statusFiled = 'Filed';
  static const String statusPending = 'Pending';
  static const String statusHearingScheduled = 'Hearing Scheduled';
  static const String statusJudgment = 'Judgment Delivered';
  static const String statusDisposed = 'Disposed';
  static const String statusClosed = 'Closed';

  // Legal Notice Types
  static const List<String> noticeTypes = [
    'Recovery of Money / Payment Demand',
    'Eviction & Rent Default (Tenancy)',
    'Breach of Commercial Contract',
    'Consumer Deficiency of Service',
    'Cheque Bounce (Section 138 NI Act)',
    'Property Dispute & Title Infringement',
    'Employment & Unlawful Termination',
    'Defamation & Cease-and-Desist',
    'Divorce / Restitution of Conjugal Rights',
  ];

  // Official Legal Sources
  static const String indiaCodeUrl = 'https://www.indiacode.nic.in';
  static const String supremeCourtUrl = 'https://main.sci.gov.in';
  static const String ecourtsServicesUrl = 'https://services.ecourts.gov.in';
  static const String nalsaLegalAidUrl = 'https://nalsa.gov.in';
  static const String digitalIndiaLegalUrl = 'https://legalaffairs.gov.in';

  // Statutory Disclaimers
  static const String legalDisclaimerText =
      'NYAYSETU provides legal technology tools, statutory databases, and lawyer-matching services for informational and workflow purposes only. '
      'The platform does not render legal advice. Transmission of information does not create an attorney-client relationship until explicitly confirmed through formal vakalatnama or engagement agreement. '
      'All AI-assisted drafts and statutory summaries must be verified with an enrolled Advocate before submission to any court or authority.';
}
