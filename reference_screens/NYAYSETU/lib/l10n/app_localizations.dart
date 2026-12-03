import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_hi.dart';
import 'app_localizations_mr.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('hi'),
    Locale('mr'),
  ];

  /// No description provided for @appTitle.
  ///
  /// In en, this message translates to:
  /// **'NYAYSETU'**
  String get appTitle;

  /// No description provided for @appTitleDevanagari.
  ///
  /// In en, this message translates to:
  /// **'न्यायसेतू'**
  String get appTitleDevanagari;

  /// No description provided for @tagline.
  ///
  /// In en, this message translates to:
  /// **'Justice for All, One Platform'**
  String get tagline;

  /// No description provided for @subtitle.
  ///
  /// In en, this message translates to:
  /// **'Legal Technology Platform'**
  String get subtitle;

  /// No description provided for @selectLanguage.
  ///
  /// In en, this message translates to:
  /// **'Select Your Preferred Language'**
  String get selectLanguage;

  /// No description provided for @selectLanguageSubtitle.
  ///
  /// In en, this message translates to:
  /// **'You can change this anytime from Settings'**
  String get selectLanguageSubtitle;

  /// No description provided for @marathi.
  ///
  /// In en, this message translates to:
  /// **'Marathi'**
  String get marathi;

  /// No description provided for @hindi.
  ///
  /// In en, this message translates to:
  /// **'Hindi'**
  String get hindi;

  /// No description provided for @english.
  ///
  /// In en, this message translates to:
  /// **'English'**
  String get english;

  /// No description provided for @continueButton.
  ///
  /// In en, this message translates to:
  /// **'Continue'**
  String get continueButton;

  /// No description provided for @skip.
  ///
  /// In en, this message translates to:
  /// **'Skip'**
  String get skip;

  /// No description provided for @next.
  ///
  /// In en, this message translates to:
  /// **'Next'**
  String get next;

  /// No description provided for @getStarted.
  ///
  /// In en, this message translates to:
  /// **'Get Started'**
  String get getStarted;

  /// No description provided for @marathiDesc.
  ///
  /// In en, this message translates to:
  /// **'Judicial & Legal Technology'**
  String get marathiDesc;

  /// No description provided for @hindiDesc.
  ///
  /// In en, this message translates to:
  /// **'Legal Technology Platform'**
  String get hindiDesc;

  /// No description provided for @englishDesc.
  ///
  /// In en, this message translates to:
  /// **'Indian Legal Technology Ecosystem'**
  String get englishDesc;

  /// No description provided for @onboarding1Title.
  ///
  /// In en, this message translates to:
  /// **'Legal Help, Simplified'**
  String get onboarding1Title;

  /// No description provided for @onboarding1Desc.
  ///
  /// In en, this message translates to:
  /// **'Access trusted Indian legal knowledge, official Acts, Constitution, and court insights right at your fingertips.'**
  String get onboarding1Desc;

  /// No description provided for @onboarding2Title.
  ///
  /// In en, this message translates to:
  /// **'Connect With the Right Lawyer'**
  String get onboarding2Title;

  /// No description provided for @onboarding2Desc.
  ///
  /// In en, this message translates to:
  /// **'Consult verified Advocates across High Courts, District Courts, and Supreme Court with transparent fee structures.'**
  String get onboarding2Desc;

  /// No description provided for @onboarding3Title.
  ///
  /// In en, this message translates to:
  /// **'Manage Your Legal Journey'**
  String get onboarding3Title;

  /// No description provided for @onboarding3Desc.
  ///
  /// In en, this message translates to:
  /// **'Track case timelines, eCourts CNR updates, legal notices, and secure digital vaults seamlessly.'**
  String get onboarding3Desc;

  /// No description provided for @chooseRole.
  ///
  /// In en, this message translates to:
  /// **'Choose Your Role'**
  String get chooseRole;

  /// No description provided for @chooseRoleSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Tailor your NyaySetu experience based on your legal workflow'**
  String get chooseRoleSubtitle;

  /// No description provided for @roleAdvocate.
  ///
  /// In en, this message translates to:
  /// **'Advocate'**
  String get roleAdvocate;

  /// No description provided for @roleAdvocateDesc.
  ///
  /// In en, this message translates to:
  /// **'Practice management, case tracking, e-filing, CNR sync & client consultations'**
  String get roleAdvocateDesc;

  /// No description provided for @roleClient.
  ///
  /// In en, this message translates to:
  /// **'Client'**
  String get roleClient;

  /// No description provided for @roleClientDesc.
  ///
  /// In en, this message translates to:
  /// **'Track ongoing cases, consult your lawyer, review documents & schedule hearings'**
  String get roleClientDesc;

  /// No description provided for @roleCitizen.
  ///
  /// In en, this message translates to:
  /// **'Citizen'**
  String get roleCitizen;

  /// No description provided for @roleCitizenDesc.
  ///
  /// In en, this message translates to:
  /// **'Know your constitutional rights, browse simplified Indian laws & access legal aid'**
  String get roleCitizenDesc;

  /// No description provided for @loginTitle.
  ///
  /// In en, this message translates to:
  /// **'Welcome to NyaySetu'**
  String get loginTitle;

  /// No description provided for @loginSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in to access your secure legal workspace'**
  String get loginSubtitle;

  /// No description provided for @mobileNumber.
  ///
  /// In en, this message translates to:
  /// **'Mobile Number'**
  String get mobileNumber;

  /// No description provided for @enterMobile.
  ///
  /// In en, this message translates to:
  /// **'Enter 10-digit mobile number'**
  String get enterMobile;

  /// No description provided for @email.
  ///
  /// In en, this message translates to:
  /// **'Email Address'**
  String get email;

  /// No description provided for @enterEmail.
  ///
  /// In en, this message translates to:
  /// **'Enter your registered email'**
  String get enterEmail;

  /// No description provided for @password.
  ///
  /// In en, this message translates to:
  /// **'Password'**
  String get password;

  /// No description provided for @enterPassword.
  ///
  /// In en, this message translates to:
  /// **'Enter your password'**
  String get enterPassword;

  /// No description provided for @sendOtp.
  ///
  /// In en, this message translates to:
  /// **'Send OTP'**
  String get sendOtp;

  /// No description provided for @verifyOtp.
  ///
  /// In en, this message translates to:
  /// **'Verify OTP'**
  String get verifyOtp;

  /// No description provided for @enterOtp.
  ///
  /// In en, this message translates to:
  /// **'Enter 6-digit OTP sent to'**
  String get enterOtp;

  /// No description provided for @orContinueWith.
  ///
  /// In en, this message translates to:
  /// **'Or continue with'**
  String get orContinueWith;

  /// No description provided for @googleSignIn.
  ///
  /// In en, this message translates to:
  /// **'Google Sign-In'**
  String get googleSignIn;

  /// No description provided for @forgotPassword.
  ///
  /// In en, this message translates to:
  /// **'Forgot Password?'**
  String get forgotPassword;

  /// No description provided for @dontHaveAccount.
  ///
  /// In en, this message translates to:
  /// **'Don\'t have an account?'**
  String get dontHaveAccount;

  /// No description provided for @registerNow.
  ///
  /// In en, this message translates to:
  /// **'Register Now'**
  String get registerNow;

  /// No description provided for @dashboard.
  ///
  /// In en, this message translates to:
  /// **'Dashboard'**
  String get dashboard;

  /// No description provided for @cases.
  ///
  /// In en, this message translates to:
  /// **'Cases'**
  String get cases;

  /// No description provided for @clients.
  ///
  /// In en, this message translates to:
  /// **'Clients'**
  String get clients;

  /// No description provided for @calendar.
  ///
  /// In en, this message translates to:
  /// **'Calendar'**
  String get calendar;

  /// No description provided for @documents.
  ///
  /// In en, this message translates to:
  /// **'Documents'**
  String get documents;

  /// No description provided for @more.
  ///
  /// In en, this message translates to:
  /// **'More'**
  String get more;

  /// No description provided for @chat.
  ///
  /// In en, this message translates to:
  /// **'Chat'**
  String get chat;

  /// No description provided for @profile.
  ///
  /// In en, this message translates to:
  /// **'Profile'**
  String get profile;

  /// No description provided for @findLawyer.
  ///
  /// In en, this message translates to:
  /// **'Find Lawyer'**
  String get findLawyer;

  /// No description provided for @legalKnowledge.
  ///
  /// In en, this message translates to:
  /// **'Legal Knowledge'**
  String get legalKnowledge;

  /// No description provided for @consultation.
  ///
  /// In en, this message translates to:
  /// **'Consultation'**
  String get consultation;

  /// No description provided for @aiAssistant.
  ///
  /// In en, this message translates to:
  /// **'AI Legal Assistant'**
  String get aiAssistant;

  /// No description provided for @knowYourRights.
  ///
  /// In en, this message translates to:
  /// **'Know Your Rights'**
  String get knowYourRights;

  /// No description provided for @searchLawsHint.
  ///
  /// In en, this message translates to:
  /// **'Search laws, rights, sections and legal topics...'**
  String get searchLawsHint;

  /// No description provided for @totalCases.
  ///
  /// In en, this message translates to:
  /// **'Total Cases'**
  String get totalCases;

  /// No description provided for @activeCases.
  ///
  /// In en, this message translates to:
  /// **'Active Cases'**
  String get activeCases;

  /// No description provided for @upcomingHearings.
  ///
  /// In en, this message translates to:
  /// **'Upcoming Hearings'**
  String get upcomingHearings;

  /// No description provided for @pendingTasks.
  ///
  /// In en, this message translates to:
  /// **'Pending Tasks'**
  String get pendingTasks;

  /// No description provided for @todayAppointments.
  ///
  /// In en, this message translates to:
  /// **'Today\'s Appointments'**
  String get todayAppointments;

  /// No description provided for @unpaidFees.
  ///
  /// In en, this message translates to:
  /// **'Unpaid Fees'**
  String get unpaidFees;

  /// No description provided for @quickActions.
  ///
  /// In en, this message translates to:
  /// **'Quick Actions'**
  String get quickActions;

  /// No description provided for @addCase.
  ///
  /// In en, this message translates to:
  /// **'Add Case'**
  String get addCase;

  /// No description provided for @myCases.
  ///
  /// In en, this message translates to:
  /// **'My Cases'**
  String get myCases;

  /// No description provided for @courtDates.
  ///
  /// In en, this message translates to:
  /// **'Court Dates'**
  String get courtDates;

  /// No description provided for @legalResearch.
  ///
  /// In en, this message translates to:
  /// **'Legal Research'**
  String get legalResearch;

  /// No description provided for @draftNotice.
  ///
  /// In en, this message translates to:
  /// **'Draft Notice'**
  String get draftNotice;

  /// No description provided for @legalLibrary.
  ///
  /// In en, this message translates to:
  /// **'Legal Library'**
  String get legalLibrary;

  /// No description provided for @payments.
  ///
  /// In en, this message translates to:
  /// **'Payments'**
  String get payments;

  /// No description provided for @caseNumber.
  ///
  /// In en, this message translates to:
  /// **'Case Number'**
  String get caseNumber;

  /// No description provided for @cnrNumber.
  ///
  /// In en, this message translates to:
  /// **'CNR Number'**
  String get cnrNumber;

  /// No description provided for @caseType.
  ///
  /// In en, this message translates to:
  /// **'Case Type'**
  String get caseType;

  /// No description provided for @court.
  ///
  /// In en, this message translates to:
  /// **'Court'**
  String get court;

  /// No description provided for @state.
  ///
  /// In en, this message translates to:
  /// **'State'**
  String get state;

  /// No description provided for @district.
  ///
  /// In en, this message translates to:
  /// **'District'**
  String get district;

  /// No description provided for @opponent.
  ///
  /// In en, this message translates to:
  /// **'Opponent Party'**
  String get opponent;

  /// No description provided for @advocate.
  ///
  /// In en, this message translates to:
  /// **'Advocate'**
  String get advocate;

  /// No description provided for @filingDate.
  ///
  /// In en, this message translates to:
  /// **'Filing Date'**
  String get filingDate;

  /// No description provided for @nextHearing.
  ///
  /// In en, this message translates to:
  /// **'Next Hearing Date'**
  String get nextHearing;

  /// No description provided for @caseStatus.
  ///
  /// In en, this message translates to:
  /// **'Case Status'**
  String get caseStatus;

  /// No description provided for @actsAndSections.
  ///
  /// In en, this message translates to:
  /// **'Acts & Sections'**
  String get actsAndSections;

  /// No description provided for @description.
  ///
  /// In en, this message translates to:
  /// **'Description'**
  String get description;

  /// No description provided for @notes.
  ///
  /// In en, this message translates to:
  /// **'Case Notes'**
  String get notes;

  /// No description provided for @save.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get save;

  /// No description provided for @cancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get cancel;

  /// No description provided for @viewProfile.
  ///
  /// In en, this message translates to:
  /// **'View Profile'**
  String get viewProfile;

  /// No description provided for @bookConsultation.
  ///
  /// In en, this message translates to:
  /// **'Book Consultation'**
  String get bookConsultation;

  /// No description provided for @contact.
  ///
  /// In en, this message translates to:
  /// **'Contact'**
  String get contact;

  /// No description provided for @constitutionOfIndia.
  ///
  /// In en, this message translates to:
  /// **'Constitution of India'**
  String get constitutionOfIndia;

  /// No description provided for @preamble.
  ///
  /// In en, this message translates to:
  /// **'Preamble'**
  String get preamble;

  /// No description provided for @fundamentalRights.
  ///
  /// In en, this message translates to:
  /// **'Fundamental Rights'**
  String get fundamentalRights;

  /// No description provided for @directivePrinciples.
  ///
  /// In en, this message translates to:
  /// **'Directive Principles'**
  String get directivePrinciples;

  /// No description provided for @fundamentalDuties.
  ///
  /// In en, this message translates to:
  /// **'Fundamental Duties'**
  String get fundamentalDuties;

  /// No description provided for @articles.
  ///
  /// In en, this message translates to:
  /// **'Articles'**
  String get articles;

  /// No description provided for @schedules.
  ///
  /// In en, this message translates to:
  /// **'Schedules'**
  String get schedules;

  /// No description provided for @judgments.
  ///
  /// In en, this message translates to:
  /// **'Judgments & Case Law'**
  String get judgments;

  /// No description provided for @ecourtsServices.
  ///
  /// In en, this message translates to:
  /// **'eCourts Services'**
  String get ecourtsServices;

  /// No description provided for @legalNews.
  ///
  /// In en, this message translates to:
  /// **'Legal News'**
  String get legalNews;

  /// No description provided for @legalEducation.
  ///
  /// In en, this message translates to:
  /// **'Legal Literacy'**
  String get legalEducation;

  /// No description provided for @disclaimerTitle.
  ///
  /// In en, this message translates to:
  /// **'Legal Information Disclaimer'**
  String get disclaimerTitle;

  /// No description provided for @disclaimerText.
  ///
  /// In en, this message translates to:
  /// **'NYAYSETU provides legal information and technology-enabled services for informational and workflow purposes. It does not constitute legal advice. For actionable legal counsel, please consult an enrolled Advocate.'**
  String get disclaimerText;

  /// No description provided for @verifiedSource.
  ///
  /// In en, this message translates to:
  /// **'Verified Official Source'**
  String get verifiedSource;

  /// No description provided for @lastVerifiedOn.
  ///
  /// In en, this message translates to:
  /// **'Last verified on: {date}'**
  String lastVerifiedOn(Object date);

  /// No description provided for @source.
  ///
  /// In en, this message translates to:
  /// **'Source'**
  String get source;

  /// No description provided for @search.
  ///
  /// In en, this message translates to:
  /// **'Search'**
  String get search;

  /// No description provided for @filter.
  ///
  /// In en, this message translates to:
  /// **'Filter'**
  String get filter;

  /// No description provided for @settings.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settings;

  /// No description provided for @logout.
  ///
  /// In en, this message translates to:
  /// **'Logout'**
  String get logout;

  /// No description provided for @retry.
  ///
  /// In en, this message translates to:
  /// **'Retry'**
  String get retry;

  /// No description provided for @noDataFound.
  ///
  /// In en, this message translates to:
  /// **'No records found'**
  String get noDataFound;

  /// No description provided for @loading.
  ///
  /// In en, this message translates to:
  /// **'Loading...'**
  String get loading;

  /// No description provided for @guestLogin.
  ///
  /// In en, this message translates to:
  /// **'Continue as Guest'**
  String get guestLogin;

  /// No description provided for @otpTitle.
  ///
  /// In en, this message translates to:
  /// **'Verification Code'**
  String get otpTitle;

  /// No description provided for @otpSubtitle.
  ///
  /// In en, this message translates to:
  /// **'Enter the 6-digit OTP sent to your registered phone'**
  String get otpSubtitle;

  /// No description provided for @verifyAndProceed.
  ///
  /// In en, this message translates to:
  /// **'Verify & Proceed'**
  String get verifyAndProceed;

  /// No description provided for @resendCode.
  ///
  /// In en, this message translates to:
  /// **'Resend Code'**
  String get resendCode;

  /// No description provided for @citizenPortalTitle.
  ///
  /// In en, this message translates to:
  /// **'Citizen Legal Portal'**
  String get citizenPortalTitle;

  /// No description provided for @advocatePortalTitle.
  ///
  /// In en, this message translates to:
  /// **'Advocate Practice Portal'**
  String get advocatePortalTitle;

  /// No description provided for @clientPortalTitle.
  ///
  /// In en, this message translates to:
  /// **'Client Case Portal'**
  String get clientPortalTitle;

  /// No description provided for @emergencyHelpline.
  ///
  /// In en, this message translates to:
  /// **'24x7 Legal Aid Helpline'**
  String get emergencyHelpline;

  /// No description provided for @callHelpline.
  ///
  /// In en, this message translates to:
  /// **'Call 15100'**
  String get callHelpline;

  /// No description provided for @browseLaws.
  ///
  /// In en, this message translates to:
  /// **'Browse Laws'**
  String get browseLaws;

  /// No description provided for @constitution.
  ///
  /// In en, this message translates to:
  /// **'Constitution'**
  String get constitution;

  /// No description provided for @findLawyers.
  ///
  /// In en, this message translates to:
  /// **'Find Lawyers'**
  String get findLawyers;

  /// No description provided for @legalNotice.
  ///
  /// In en, this message translates to:
  /// **'Legal Notice'**
  String get legalNotice;

  /// No description provided for @courtServices.
  ///
  /// In en, this message translates to:
  /// **'eCourts Services'**
  String get courtServices;

  /// No description provided for @disposedCases.
  ///
  /// In en, this message translates to:
  /// **'Disposed Cases'**
  String get disposedCases;

  /// No description provided for @allArticles.
  ///
  /// In en, this message translates to:
  /// **'All Articles'**
  String get allArticles;

  /// No description provided for @simplifiedExplanation.
  ///
  /// In en, this message translates to:
  /// **'Simplified Explanation'**
  String get simplifiedExplanation;

  /// No description provided for @officialBareActText.
  ///
  /// In en, this message translates to:
  /// **'Official Bare Act Text'**
  String get officialBareActText;

  /// No description provided for @plainLanguageMeaning.
  ///
  /// In en, this message translates to:
  /// **'Plain-Language Citizen Meaning'**
  String get plainLanguageMeaning;

  /// No description provided for @crossReferencedSections.
  ///
  /// In en, this message translates to:
  /// **'Cross-Referenced Sections & Precedents'**
  String get crossReferencedSections;

  /// No description provided for @verifyOnGovPortal.
  ///
  /// In en, this message translates to:
  /// **'Verify on Official Government Portal'**
  String get verifyOnGovPortal;

  /// No description provided for @effectiveDate.
  ///
  /// In en, this message translates to:
  /// **'Effective'**
  String get effectiveDate;

  /// No description provided for @indianLawsAndActs.
  ///
  /// In en, this message translates to:
  /// **'Indian Laws & Codes'**
  String get indianLawsAndActs;

  /// No description provided for @allCategories.
  ///
  /// In en, this message translates to:
  /// **'All Indian Legislation'**
  String get allCategories;

  /// No description provided for @enterCnrNumber.
  ///
  /// In en, this message translates to:
  /// **'Enter 16-Digit CNR Number'**
  String get enterCnrNumber;

  /// No description provided for @searchCase.
  ///
  /// In en, this message translates to:
  /// **'Search Case'**
  String get searchCase;

  /// No description provided for @petitioner.
  ///
  /// In en, this message translates to:
  /// **'Petitioner / Complainant'**
  String get petitioner;

  /// No description provided for @respondent.
  ///
  /// In en, this message translates to:
  /// **'Respondent / Accused'**
  String get respondent;

  /// No description provided for @courtBench.
  ///
  /// In en, this message translates to:
  /// **'Court / Bench'**
  String get courtBench;

  /// No description provided for @purposeOfHearing.
  ///
  /// In en, this message translates to:
  /// **'Purpose of Hearing'**
  String get purposeOfHearing;

  /// No description provided for @lawyerDirectoryTitle.
  ///
  /// In en, this message translates to:
  /// **'Verified Advocates Directory'**
  String get lawyerDirectoryTitle;

  /// No description provided for @searchLawyersHint.
  ///
  /// In en, this message translates to:
  /// **'Search by name, court, or legal domain...'**
  String get searchLawyersHint;

  /// No description provided for @directCall.
  ///
  /// In en, this message translates to:
  /// **'Direct Call'**
  String get directCall;

  /// No description provided for @experience.
  ///
  /// In en, this message translates to:
  /// **'Experience'**
  String get experience;

  /// No description provided for @rating.
  ///
  /// In en, this message translates to:
  /// **'Rating'**
  String get rating;

  /// No description provided for @fee.
  ///
  /// In en, this message translates to:
  /// **'Fee'**
  String get fee;

  /// No description provided for @years.
  ///
  /// In en, this message translates to:
  /// **'Years'**
  String get years;

  /// No description provided for @barRegistration.
  ///
  /// In en, this message translates to:
  /// **'Bar Council of India Verified'**
  String get barRegistration;

  /// No description provided for @enrolmentNo.
  ///
  /// In en, this message translates to:
  /// **'Enrolment No'**
  String get enrolmentNo;

  /// No description provided for @consultationHistory.
  ///
  /// In en, this message translates to:
  /// **'Consultation History'**
  String get consultationHistory;

  /// No description provided for @documentVault.
  ///
  /// In en, this message translates to:
  /// **'Encrypted Legal Vault'**
  String get documentVault;

  /// No description provided for @uploadDocument.
  ///
  /// In en, this message translates to:
  /// **'Upload Document'**
  String get uploadDocument;

  /// No description provided for @documentName.
  ///
  /// In en, this message translates to:
  /// **'Document Name'**
  String get documentName;

  /// No description provided for @category.
  ///
  /// In en, this message translates to:
  /// **'Category'**
  String get category;

  /// No description provided for @legalNoticeGenerator.
  ///
  /// In en, this message translates to:
  /// **'Legal Notice Generator'**
  String get legalNoticeGenerator;

  /// No description provided for @senderDetails.
  ///
  /// In en, this message translates to:
  /// **'Sender Details'**
  String get senderDetails;

  /// No description provided for @recipientDetails.
  ///
  /// In en, this message translates to:
  /// **'Recipient Details'**
  String get recipientDetails;

  /// No description provided for @claimAmount.
  ///
  /// In en, this message translates to:
  /// **'Claim Amount'**
  String get claimAmount;

  /// No description provided for @generateNotice.
  ///
  /// In en, this message translates to:
  /// **'Generate Notice'**
  String get generateNotice;

  /// No description provided for @legalLiteracyTitle.
  ///
  /// In en, this message translates to:
  /// **'Legal Literacy & Education'**
  String get legalLiteracyTitle;

  /// No description provided for @startFreeCourse.
  ///
  /// In en, this message translates to:
  /// **'Start Free Course →'**
  String get startFreeCourse;

  /// No description provided for @legalGlossary.
  ///
  /// In en, this message translates to:
  /// **'Legal Terms Glossary'**
  String get legalGlossary;

  /// No description provided for @exploreGlossary.
  ///
  /// In en, this message translates to:
  /// **'Explore'**
  String get exploreGlossary;

  /// No description provided for @legalNewsTitle.
  ///
  /// In en, this message translates to:
  /// **'Indian Legal News & Gazettes'**
  String get legalNewsTitle;

  /// No description provided for @changeLanguage.
  ///
  /// In en, this message translates to:
  /// **'Change App Language'**
  String get changeLanguage;

  /// No description provided for @currentLanguage.
  ///
  /// In en, this message translates to:
  /// **'Current Language'**
  String get currentLanguage;

  /// No description provided for @securityPrivacy.
  ///
  /// In en, this message translates to:
  /// **'Security & Encryption'**
  String get securityPrivacy;

  /// No description provided for @termsDisclaimer.
  ///
  /// In en, this message translates to:
  /// **'Terms & Legal Disclaimer'**
  String get termsDisclaimer;

  /// No description provided for @switchRole.
  ///
  /// In en, this message translates to:
  /// **'Switch Role'**
  String get switchRole;

  /// No description provided for @confirm.
  ///
  /// In en, this message translates to:
  /// **'Confirm'**
  String get confirm;

  /// No description provided for @copiedToClipboard.
  ///
  /// In en, this message translates to:
  /// **'Copied to clipboard'**
  String get copiedToClipboard;

  /// No description provided for @somethingWentWrong.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong'**
  String get somethingWentWrong;

  /// No description provided for @tryAgain.
  ///
  /// In en, this message translates to:
  /// **'Try Again'**
  String get tryAgain;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'hi', 'mr'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return AppLocalizationsEn();
    case 'hi':
      return AppLocalizationsHi();
    case 'mr':
      return AppLocalizationsMr();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
