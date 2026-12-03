import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/nyaysetu_emblem.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../../auth/providers/auth_provider.dart';
import '../../cases/providers/case_provider.dart';

class ClientDashboardScreen extends ConsumerWidget {
  const ClientDashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(authProvider).user;
    final cases = ref.watch(caseProvider);
    final activeCases = cases.where((c) => c.status != AppConstants.statusClosed).toList();
    final l10n = AppLocalizations.of(context)!;
    final langCode = ref.watch(localeProvider).languageCode;

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      body: SafeArea(
        child: ResponsiveContainer(
          maxWidth: 850,
          child: SingleChildScrollView(
            padding: const EdgeInsets.only(bottom: 90),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Client Header & Greeting
                Container(
                  padding: const EdgeInsets.fromLTRB(20, 20, 20, 24),
                  decoration: const BoxDecoration(
                    color: AppColors.primaryNavy,
                    borderRadius: BorderRadius.only(
                      bottomLeft: Radius.circular(24),
                      bottomRight: Radius.circular(24),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Row(
                            children: [
                              const NyaySetuEmblem(size: 34, showHalo: false),
                              const SizedBox(width: 8),
                              Text(
                                l10n.appTitle,
                                style: AppTypography.brandLatin(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.champagneGold,
                                  letterSpacing: 1.2,
                                ),
                              ),
                            ],
                          ),
                          IconButton(
                            icon: const Icon(Icons.notifications_none_rounded, color: Colors.white),
                            onPressed: () => context.push('/notifications'),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Text(
                        '${langCode == 'mr' || langCode == 'hi' ? 'नमस्ते' : 'Namaste'}, ${user?.name ?? (langCode == 'mr' ? "सुनील पाटील" : (langCode == 'hi' ? "सुनील पाटिल" : "Sunil Patil"))}',
                        style: AppTypography.poppins(
                          fontSize: 20,
                          fontWeight: FontWeight.w700,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        langCode == 'mr'
                            ? 'माझा कायदेशीर प्रवास'
                            : (langCode == 'hi' ? 'मेरी कानूनी यात्रा' : 'My Legal Journey'),
                        style: AppTypography.poppins(
                          fontSize: 13,
                          color: AppColors.champagneGoldLight,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),

                // Prominent Next Hearing Alert
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.statusError.withValues(alpha: 0.08),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.statusError.withValues(alpha: 0.3)),
                    ),
                    child: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: AppColors.statusError.withValues(alpha: 0.15),
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(Icons.alarm_on_rounded, color: AppColors.statusError, size: 24),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                langCode == 'mr'
                                    ? 'आगामी सुनावणी सूचना'
                                    : (langCode == 'hi' ? 'आगामी सुनवाई चेतावनी' : 'Upcoming Hearing Alert'),
                                style: AppTypography.poppins(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.statusError,
                                ),
                              ),
                              Text(
                                langCode == 'mr'
                                    ? 'वाणिज्यिक खटला CS/1402/2023 खंडपीठ ४ समोर सूचीबद्ध आहे.'
                                    : (langCode == 'hi'
                                        ? 'वाणिज्यिक वाद CS/1402/2023 वाणिज्यिक पीठ ४ के समक्ष सूचीबद्ध है।'
                                        : 'Commercial Suit CS/1402/2023 listed before Commercial Bench 4.'),
                                style: AppTypography.poppins(fontSize: 12, color: AppColors.textPrimary),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 16),

                // Metrics Grid
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: GridView.count(
                    crossAxisCount: 2,
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    mainAxisSpacing: 10,
                    crossAxisSpacing: 10,
                    childAspectRatio: 1.15,
                    children: [
                      MetricSummaryCard(
                        title: l10n.activeCases,
                        value: '${activeCases.length}',
                        icon: Icons.gavel_rounded,
                        onTap: () => context.push('/cases'),
                      ),
                      MetricSummaryCard(
                        title: l10n.nextHearing,
                        value: '10 Dec',
                        icon: Icons.calendar_today_rounded,
                        accentColor: AppColors.statusError,
                        onTap: () => context.push('/calendar'),
                      ),
                      MetricSummaryCard(
                        title: l10n.documents,
                        value: '8',
                        icon: Icons.folder_shared_rounded,
                        accentColor: AppColors.royalBlue,
                        onTap: () => context.push('/documents'),
                      ),
                      MetricSummaryCard(
                        title: l10n.consultation,
                        value: '1',
                        icon: Icons.video_camera_front_rounded,
                        accentColor: AppColors.statusSuccess,
                        onTap: () => context.push('/consultations'),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                // Quick Actions
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l10n.quickActions,
                        style: AppTypography.poppins(
                          fontSize: 14.5,
                          fontWeight: FontWeight.w700,
                          color: AppColors.primaryNavy,
                        ),
                      ),
                      const SizedBox(height: 12),
                      _buildQuickActionTile(
                        context,
                        title: l10n.findLawyers,
                        subtitle: langCode == 'mr'
                            ? 'उच्च न्यायालय व जिल्हा न्यायालयांचे वकील शोधा'
                            : (langCode == 'hi'
                                ? 'उच्च न्यायालय व जिला न्यायालय के वकील खोजें'
                                : 'Search advocates by court, specialization & fees'),
                        icon: Icons.person_search_rounded,
                        route: '/lawyer-directory',
                      ),
                      const SizedBox(height: 10),
                      _buildQuickActionTile(
                        context,
                        title: l10n.aiAssistant,
                        subtitle: langCode == 'mr'
                            ? 'कायदेशीर हक्क, तक्रार व न्यायालयीन प्रक्रियेची उत्तरे'
                            : (langCode == 'hi'
                                ? 'कानूनी अधिकार, प्राथमिकी व न्यायालयीन प्रक्रिया के उत्तर'
                                : 'Instant answers to legal rights, FIR & court procedures'),
                        icon: Icons.psychology_rounded,
                        route: '/ai-assistant',
                        isHighlighted: true,
                      ),
                      const SizedBox(height: 10),
                      _buildQuickActionTile(
                        context,
                        title: l10n.documentVault,
                        subtitle: langCode == 'mr'
                            ? 'न्यायालयीन नोटीस, वकिलीपत्र व कायदेशीर दस्तऐवज'
                            : (langCode == 'hi'
                                ? 'न्यायालयीन नोटिस, वकालतनामा व कानूनी दस्तावेज'
                                : 'Court notices, Vakalatnama, pleadings & receipts'),
                        icon: Icons.shield_rounded,
                        route: '/documents',
                      ),
                      const SizedBox(height: 10),
                      _buildQuickActionTile(
                        context,
                        title: l10n.ecourtsServices,
                        subtitle: langCode == 'mr'
                            ? '१६ अंकी सीएनआर क्रमांकाने केस स्थिती तपासा'
                            : (langCode == 'hi'
                                ? '१६ अंकीय सीएनआर नंबर से केस की स्थिति जांचें'
                                : 'Track live status across Indian High & District Courts'),
                        icon: Icons.account_balance_rounded,
                        route: '/ecourts-search',
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildQuickActionTile(
    BuildContext context, {
    required String title,
    required String subtitle,
    required IconData icon,
    required String route,
    bool isHighlighted = false,
  }) {
    return LuxuryCard(
      hasGoldBorder: isHighlighted,
      onTap: () => context.push(route),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: isHighlighted ? AppColors.primaryNavy : AppColors.champagneGold.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(
              icon,
              color: isHighlighted ? AppColors.champagneGold : AppColors.primaryNavy,
              size: 24,
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: AppTypography.poppins(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w700,
                    color: AppColors.primaryNavy,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: AppTypography.poppins(fontSize: 12, color: AppColors.textSecondary),
                ),
              ],
            ),
          ),
          const Icon(Icons.arrow_forward_ios, size: 14, color: AppColors.textMuted),
        ],
      ),
    );
  }
}
