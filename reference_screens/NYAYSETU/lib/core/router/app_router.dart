import 'package:go_router/go_router.dart';
import '../../features/admin/screens/admin_dashboard_preview_screen.dart';
import '../../features/ai_assistant/screens/ai_assistant_screen.dart';
import '../../features/auth/screens/language_selection_screen.dart';
import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/onboarding_screen.dart';
import '../../features/auth/screens/otp_verification_screen.dart';
import '../../features/auth/screens/role_selection_screen.dart';
import '../../features/auth/screens/splash_screen.dart';
import '../../features/cases/models/case_model.dart';
import '../../features/cases/screens/add_edit_case_screen.dart';
import '../../features/cases/screens/case_detail_screen.dart';
import '../../features/cases/screens/case_list_screen.dart';
import '../../features/chat/models/chat_model.dart';
import '../../features/chat/screens/chat_conversation_screen.dart';
import '../../features/chat/screens/chat_list_screen.dart';
import '../../features/consultation/models/appointment_model.dart';
import '../../features/consultation/screens/book_consultation_screen.dart';
import '../../features/consultation/screens/consultation_history_screen.dart';
import '../../features/consultation/screens/consultation_session_screen.dart';
import '../../features/dashboard/screens/main_shell_screen.dart';
import '../../features/directory/models/lawyer_model.dart';
import '../../features/directory/screens/lawyer_directory_screen.dart';
import '../../features/directory/screens/lawyer_profile_screen.dart';
import '../../features/documents/models/document_model.dart';
import '../../features/documents/screens/document_preview_screen.dart';
import '../../features/documents/screens/document_vault_screen.dart';
import '../../features/ecourts/screens/ecourts_search_screen.dart';
import '../../features/legal_knowledge/models/legal_act_model.dart';
import '../../features/legal_knowledge/screens/act_detail_screen.dart';
import '../../features/legal_knowledge/screens/acts_browser_screen.dart';
import '../../features/legal_knowledge/screens/constitution_screen.dart';
import '../../features/legal_knowledge/screens/section_detail_screen.dart';
import '../../features/legal_knowledge/screens/legal_knowledge_hub_screen.dart';
import '../../features/legal_knowledge/screens/state_laws_screen.dart';
import '../../features/legal_knowledge/screens/temporal_law_finder_screen.dart';
import '../../features/legal_knowledge/screens/legal_forms_screen.dart';
import '../../features/legal_knowledge/admin/admin_legal_cms_screen.dart';
import '../../features/legal_notice/models/legal_notice_model.dart';
import '../../features/legal_notice/screens/notice_generator_screen.dart';
import '../../features/legal_notice/screens/notice_preview_screen.dart';
import '../../features/judgments/models/judgment_model.dart';
import '../../features/judgments/screens/judgment_detail_screen.dart';
import '../../features/judgments/screens/judgment_library_screen.dart';
import '../../features/news_education/screens/legal_education_screen.dart';
import '../../features/news_education/screens/legal_glossary_screen.dart';
import '../../features/news_education/screens/legal_news_screen.dart';
import '../../features/payments/screens/subscription_plans_screen.dart';
import '../../features/payments/screens/transaction_history_screen.dart';
import '../../features/profile_settings/screens/legal_disclaimer_screen.dart';
import '../../features/profile_settings/screens/notification_preferences_screen.dart';
import '../../features/profile_settings/screens/profile_screen.dart';
import '../../features/profile_settings/screens/settings_screen.dart';

final appRouter = GoRouter(
  initialLocation: '/',
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const SplashScreen(),
    ),
    GoRoute(
      path: '/language-selection',
      builder: (context, state) {
        final fromSettings = state.uri.queryParameters['fromSettings'] == 'true';
        return LanguageSelectionScreen(isFromSettings: fromSettings);
      },
    ),
    GoRoute(
      path: '/onboarding',
      builder: (context, state) => const OnboardingScreen(),
    ),
    GoRoute(
      path: '/login',
      builder: (context, state) => const LoginScreen(),
    ),
    GoRoute(
      path: '/otp-verification',
      builder: (context, state) {
        final mobile = state.extra as String? ?? '9820012345';
        return OtpVerificationScreen(mobileNumber: mobile);
      },
    ),
    GoRoute(
      path: '/role-selection',
      builder: (context, state) => const RoleSelectionScreen(),
    ),
    GoRoute(
      path: '/dashboard',
      builder: (context, state) => const MainShellScreen(),
    ),
    GoRoute(
      path: '/cases',
      builder: (context, state) => const CaseListScreen(),
    ),
    GoRoute(
      path: '/add-case',
      builder: (context, state) => const AddEditCaseScreen(),
    ),
    GoRoute(
      path: '/edit-case',
      builder: (context, state) {
        final existing = state.extra as CaseModel?;
        return AddEditCaseScreen(existingCase: existing);
      },
    ),
    GoRoute(
      path: '/case-detail',
      builder: (context, state) {
        final c = state.extra as CaseModel;
        return CaseDetailScreen(initialCase: c);
      },
    ),
    GoRoute(
      path: '/lawyer-directory',
      builder: (context, state) => const LawyerDirectoryScreen(),
    ),
    GoRoute(
      path: '/lawyer-profile',
      builder: (context, state) {
        final lawyer = state.extra as LawyerModel;
        return LawyerProfileScreen(lawyer: lawyer);
      },
    ),
    GoRoute(
      path: '/book-consultation',
      builder: (context, state) {
        final lawyer = state.extra as LawyerModel;
        return BookConsultationScreen(lawyer: lawyer);
      },
    ),
    GoRoute(
      path: '/consultations',
      builder: (context, state) => const ConsultationHistoryScreen(),
    ),
    GoRoute(
      path: '/consultation-session',
      builder: (context, state) {
        final app = state.extra as AppointmentModel;
        return ConsultationSessionScreen(appointment: app);
      },
    ),
    GoRoute(
      path: '/documents',
      builder: (context, state) => const DocumentVaultScreen(),
    ),
    GoRoute(
      path: '/document-preview',
      builder: (context, state) {
        final doc = state.extra as DocumentModel;
        return DocumentPreviewScreen(document: doc);
      },
    ),
    GoRoute(
      path: '/notice-generator',
      builder: (context, state) => const NoticeGeneratorScreen(),
    ),
    GoRoute(
      path: '/notice-preview',
      builder: (context, state) {
        final notice = state.extra as LegalNoticeModel;
        return NoticePreviewScreen(notice: notice);
      },
    ),
    GoRoute(
      path: '/ai-assistant',
      builder: (context, state) => const AiAssistantScreen(),
    ),
    GoRoute(
      path: '/constitution',
      builder: (context, state) => const ConstitutionScreen(),
    ),
    GoRoute(
      path: '/acts-browser',
      builder: (context, state) {
        final query = state.uri.queryParameters['q'];
        return ActsBrowserScreen(initialQuery: query);
      },
    ),
    GoRoute(
      path: '/legal-hub',
      builder: (context, state) => const LegalKnowledgeHubScreen(),
    ),
    GoRoute(
      path: '/state-laws',
      builder: (context, state) => const StateLawsScreen(),
    ),
    GoRoute(
      path: '/temporal-law-finder',
      builder: (context, state) => const TemporalLawFinderScreen(),
    ),
    GoRoute(
      path: '/legal-forms',
      builder: (context, state) => const LegalFormsScreen(),
    ),
    GoRoute(
      path: '/admin-cms',
      builder: (context, state) => const AdminLegalCmsScreen(),
    ),
    GoRoute(
      path: '/act-detail',
      builder: (context, state) {
        final act = state.extra as LegalActModel;
        return ActDetailScreen(act: act);
      },
    ),
    GoRoute(
      path: '/section-detail',
      builder: (context, state) {
        final sec = state.extra as LegalSectionModel;
        return SectionDetailScreen(section: sec);
      },
    ),
    GoRoute(
      path: '/judgments',
      builder: (context, state) => const JudgmentLibraryScreen(),
    ),
    GoRoute(
      path: '/judgment-detail',
      builder: (context, state) {
        final j = state.extra as JudgmentModel;
        return JudgmentDetailScreen(judgment: j);
      },
    ),
    GoRoute(
      path: '/ecourts-search',
      builder: (context, state) => const ECourtsSearchScreen(),
    ),
    GoRoute(
      path: '/legal-news',
      builder: (context, state) => const LegalNewsScreen(),
    ),
    GoRoute(
      path: '/legal-education',
      builder: (context, state) => const LegalEducationScreen(),
    ),
    GoRoute(
      path: '/legal-glossary',
      builder: (context, state) => const LegalGlossaryScreen(),
    ),
    GoRoute(
      path: '/payments',
      builder: (context, state) => const TransactionHistoryScreen(),
    ),
    GoRoute(
      path: '/subscription-plans',
      builder: (context, state) => const SubscriptionPlansScreen(),
    ),
    GoRoute(
      path: '/chat-list',
      builder: (context, state) => const ChatListScreen(),
    ),
    GoRoute(
      path: '/chat-conversation',
      builder: (context, state) {
        final thread = state.extra as ChatThreadModel;
        return ChatConversationScreen(thread: thread);
      },
    ),
    GoRoute(
      path: '/profile',
      builder: (context, state) => const ProfileScreen(),
    ),
    GoRoute(
      path: '/settings',
      builder: (context, state) => const SettingsScreen(),
    ),
    GoRoute(
      path: '/notifications',
      builder: (context, state) => const NotificationPreferencesScreen(),
    ),
    GoRoute(
      path: '/legal-disclaimer',
      builder: (context, state) => const LegalDisclaimerScreen(),
    ),
    GoRoute(
      path: '/admin-preview',
      builder: (context, state) => const AdminDashboardPreviewScreen(),
    ),
  ],
);
