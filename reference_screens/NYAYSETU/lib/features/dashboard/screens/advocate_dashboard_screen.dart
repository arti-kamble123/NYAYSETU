import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../../auth/providers/auth_provider.dart';
import '../../cases/models/case_model.dart';
import '../../cases/providers/case_provider.dart';
import '../widgets/performance_chart_widget.dart';

class AdvocateDashboardScreen extends ConsumerStatefulWidget {
  const AdvocateDashboardScreen({super.key});

  @override
  ConsumerState<AdvocateDashboardScreen> createState() => _AdvocateDashboardScreenState();
}

class _AdvocateDashboardScreenState extends ConsumerState<AdvocateDashboardScreen> {
  bool _isOnline = true;

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authProvider).user;
    final cases = ref.watch(caseProvider);
    final l10n = AppLocalizations.of(context)!;
    final langCode = ref.watch(localeProvider).languageCode;

    final activeCasesCount = cases.where((c) => c.status != AppConstants.statusClosed && c.status != AppConstants.statusDisposed).length;
    final upcomingHearings = cases.where((c) => c.nextHearingDate != null).toList()
      ..sort((a, b) => a.nextHearingDate!.compareTo(b.nextHearingDate!));

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      body: SafeArea(
        child: ResponsiveContainer(
          maxWidth: 900,
          child: RefreshIndicator(
            onRefresh: () async {
              await Future.delayed(const Duration(milliseconds: 500));
            },
            child: SingleChildScrollView(
              padding: const EdgeInsets.only(bottom: 90),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // 1. Advocate Header
                  _buildAdvocateHeader(user, l10n, langCode),
                  const SizedBox(height: 16),

                  // 2. Metrics Summary Grid
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: _buildMetricGrid(cases.length, activeCasesCount, upcomingHearings.length, l10n),
                  ),
                  const SizedBox(height: 20),

                  // 3. Quick Actions Grid
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: _buildQuickActions(l10n),
                  ),
                  const SizedBox(height: 24),

                  // 4. Upcoming Hearings Alert
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: _buildUpcomingHearingsSection(upcomingHearings, l10n),
                  ),
                  const SizedBox(height: 20),

                  // 5. Performance & Inflow Charts
                  const Padding(
                    padding: EdgeInsets.symmetric(horizontal: 16),
                    child: PerformanceChartWidget(),
                  ),
                  const SizedBox(height: 20),

                  // 6. Recent Cases
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: _buildRecentCasesSection(cases, l10n),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildAdvocateHeader(dynamic user, AppLocalizations l10n, String langCode) {
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 20),
      decoration: const BoxDecoration(
        color: AppColors.primaryNavy,
        borderRadius: BorderRadius.only(
          bottomLeft: Radius.circular(24),
          bottomRight: Radius.circular(24),
        ),
      ),
      child: Column(
        children: [
          Row(
            children: [
              // Avatar
              Container(
                width: 52,
                height: 52,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: AppColors.primaryNavyLight,
                  border: Border.all(color: AppColors.champagneGold, width: 1.5),
                ),
                child: const Center(
                  child: Icon(Icons.person, color: AppColors.champagneGold, size: 30),
                ),
              ),
              const SizedBox(width: 12),
              // Name and Bar Reg
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Flexible(
                          child: Text(
                            user?.name ?? (langCode == 'mr' ? 'ॲड. राजेश्वर राव' : (langCode == 'hi' ? 'अधिवक्ता राजेश्वर राव' : 'Adv. Rajeshwar Rao')),
                            style: AppTypography.poppins(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: Colors.white,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        const SizedBox(width: 6),
                        const Icon(Icons.verified, color: AppColors.champagneGold, size: 16),
                      ],
                    ),
                    Text(
                      '${l10n.enrolmentNo}: ${user?.barRegistrationNumber ?? "MAH/4829/2012"}',
                      style: AppTypography.poppins(
                        fontSize: 12,
                        color: AppColors.champagneGoldLight,
                      ),
                    ),
                  ],
                ),
              ),
              // Notifications
              IconButton(
                icon: const Icon(Icons.notifications_none_rounded, color: Colors.white),
                onPressed: () => context.push('/notifications'),
              ),
            ],
          ),
          const SizedBox(height: 14),
          // Online Status & Practice Court Pill
          Wrap(
            spacing: 8,
            runSpacing: 8,
            crossAxisAlignment: WrapCrossAlignment.center,
            alignment: WrapAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.08),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.account_balance, size: 13, color: AppColors.champagneGold),
                    const SizedBox(width: 6),
                    Flexible(
                      child: Text(
                        langCode == 'mr'
                            ? 'मुंबई उच्च न्यायालय व न्यायाधिकरण'
                            : (langCode == 'hi'
                                ? 'मुंबई उच्च न्यायालय व न्यायाधिकरण'
                                : 'Bombay High Court & NCLT'),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.poppins(fontSize: 11, color: Colors.white70, height: 1.2),
                      ),
                    ),
                  ],
                ),
              ),
              // Availability Switch
              InkWell(
                onTap: () => setState(() => _isOnline = !_isOnline),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: _isOnline ? AppColors.statusSuccess.withValues(alpha: 0.25) : Colors.grey.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(
                      color: _isOnline ? AppColors.statusSuccess : Colors.grey,
                      width: 0.8,
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: _isOnline ? AppColors.statusSuccess : Colors.grey,
                        ),
                      ),
                      const SizedBox(width: 6),
                      Text(
                        _isOnline
                            ? (langCode == 'mr' ? 'सल्ला उपलब्ध' : (langCode == 'hi' ? 'परामर्श उपलब्ध' : 'Available for Consult'))
                            : (langCode == 'mr' ? 'ऑफलाइन' : (langCode == 'hi' ? 'ऑफलाइन' : 'Offline')),
                        style: AppTypography.poppins(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: _isOnline ? Colors.green.shade200 : Colors.white60,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMetricGrid(int total, int active, int hearings, AppLocalizations l10n) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final crossAxisCount = constraints.maxWidth > 500 ? 3 : 2;
        return GridView.count(
          crossAxisCount: crossAxisCount,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 10,
          crossAxisSpacing: 10,
          childAspectRatio: 1.15,
          children: [
            MetricSummaryCard(
              title: l10n.totalCases,
              value: '$total',
              icon: Icons.folder_shared_rounded,
              onTap: () => context.push('/cases'),
            ),
            MetricSummaryCard(
              title: l10n.activeCases,
              value: '$active',
              icon: Icons.gavel_rounded,
              accentColor: AppColors.royalBlue,
              onTap: () => context.push('/cases'),
            ),
            MetricSummaryCard(
              title: l10n.upcomingHearings,
              value: '$hearings',
              icon: Icons.calendar_month_rounded,
              accentColor: AppColors.statusError,
              onTap: () => context.push('/calendar'),
            ),
            MetricSummaryCard(
              title: l10n.pendingTasks,
              value: '7',
              icon: Icons.assignment_late_rounded,
              accentColor: AppColors.statusWarning,
              onTap: () => context.push('/cases'),
            ),
            MetricSummaryCard(
              title: l10n.todayAppointments,
              value: '3',
              icon: Icons.video_camera_front_rounded,
              accentColor: AppColors.statusSuccess,
              onTap: () => context.push('/consultations'),
            ),
            MetricSummaryCard(
              title: l10n.unpaidFees,
              value: '₹1.45L',
              icon: Icons.account_balance_wallet_rounded,
              accentColor: AppColors.champagneGoldDark,
              onTap: () => context.push('/payments'),
            ),
          ],
        );
      },
    );
  }

  Widget _buildQuickActions(AppLocalizations l10n) {
    final actions = [
      {'label': l10n.addCase, 'icon': Icons.add_circle_outline, 'route': '/add-case'},
      {'label': l10n.myCases, 'icon': Icons.folder_open, 'route': '/cases'},
      {'label': l10n.draftNotice, 'icon': Icons.edit_document, 'route': '/notice-generator'},
      {'label': l10n.ecourtsServices, 'icon': Icons.sync, 'route': '/ecourts-search'},
      {'label': l10n.documents, 'icon': Icons.file_present_rounded, 'route': '/documents'},
      {'label': l10n.legalLibrary, 'icon': Icons.menu_book, 'route': '/acts-browser'},
      {'label': l10n.judgments, 'icon': Icons.history_edu, 'route': '/judgments'},
      {'label': l10n.aiAssistant, 'icon': Icons.psychology_outlined, 'route': '/ai-assistant'},
      {'label': l10n.consultation, 'icon': Icons.video_call, 'route': '/consultations'},
      {'label': l10n.payments, 'icon': Icons.payment, 'route': '/payments'},
    ];

    return Column(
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
        SizedBox(
          height: 95,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: actions.length,
            separatorBuilder: (_, __) => const SizedBox(width: 12),
            itemBuilder: (context, index) {
              final a = actions[index];
              return InkWell(
                onTap: () => context.push(a['route'] as String),
                borderRadius: BorderRadius.circular(14),
                child: Container(
                  width: 82,
                  padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.champagneGold.withValues(alpha: 0.35)),
                    boxShadow: [
                      BoxShadow(
                        color: AppColors.primaryNavy.withValues(alpha: 0.04),
                        blurRadius: 6,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(7),
                        decoration: BoxDecoration(
                          color: AppColors.primaryNavy.withValues(alpha: 0.08),
                          shape: BoxShape.circle,
                        ),
                        child: Icon(a['icon'] as IconData, size: 20, color: AppColors.primaryNavy),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        a['label'] as String,
                        textAlign: TextAlign.center,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.poppins(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textPrimary,
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildUpcomingHearingsSection(List<CaseModel> hearings, AppLocalizations l10n) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Text(
                l10n.upcomingHearings,
                style: AppTypography.poppins(
                  fontSize: 14.5,
                  fontWeight: FontWeight.w700,
                  color: AppColors.primaryNavy,
                  height: 1.3,
                ),
              ),
            ),
            const SizedBox(width: 8),
            TextButton(
              onPressed: () => context.push('/calendar'),
              child: Text(
                l10n.calendar,
                style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.champagneGoldDark),
              ),
            ),
          ],
        ),
        const SizedBox(height: 6),
        if (hearings.isEmpty)
          LuxuryCard(
            child: Text(
              l10n.noDataFound,
              style: AppTypography.poppins(color: AppColors.textMuted),
            ),
          )
        else
          ...hearings.take(2).map((c) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: LuxuryCard(
                  onTap: () => context.push('/case-detail', extra: c),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppColors.statusError.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Column(
                          children: [
                            Text(
                              DateFormat('dd').format(c.nextHearingDate!),
                              style: AppTypography.poppins(
                                fontSize: 16,
                                fontWeight: FontWeight.w800,
                                color: AppColors.statusError,
                              ),
                            ),
                            Text(
                              DateFormat('MMM').format(c.nextHearingDate!).toUpperCase(),
                              style: AppTypography.poppins(
                                fontSize: 10,
                                fontWeight: FontWeight.w700,
                                color: AppColors.statusError,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              c.caseNumber,
                              style: AppTypography.poppins(fontSize: 13.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                            ),
                            Text(
                              '${c.clientName} v. ${c.opponentName}',
                              style: AppTypography.poppins(fontSize: 12, color: AppColors.textPrimary),
                              overflow: TextOverflow.ellipsis,
                            ),
                            Text(
                              c.court,
                              style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ],
                        ),
                      ),
                      const Icon(Icons.arrow_forward_ios, size: 12, color: AppColors.textMuted),
                    ],
                  ),
                ),
              )),
      ],
    );
  }

  Widget _buildRecentCasesSection(List<CaseModel> cases, AppLocalizations l10n) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Text(
                l10n.activeCases,
                style: AppTypography.poppins(
                  fontSize: 14.5,
                  fontWeight: FontWeight.w700,
                  color: AppColors.primaryNavy,
                ),
              ),
            ),
            const SizedBox(width: 8),
            TextButton(
              onPressed: () => context.push('/cases'),
              child: Text(
                l10n.cases,
                style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.champagneGoldDark),
              ),
            ),
          ],
        ),
        ...cases.take(2).map((c) => Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: LuxuryCard(
                onTap: () => context.push('/case-detail', extra: c),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: AppColors.primaryNavy.withValues(alpha: 0.08),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: const Icon(Icons.gavel, color: AppColors.primaryNavy, size: 20),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(c.caseNumber, style: AppTypography.poppins(fontSize: 13.5, fontWeight: FontWeight.w700)),
                          Text('${c.clientName} v. ${c.opponentName}', style: AppTypography.poppins(fontSize: 12, color: AppColors.textSecondary)),
                        ],
                      ),
                    ),
                    const Icon(Icons.arrow_forward_ios, size: 12, color: AppColors.textMuted),
                  ],
                ),
              ),
            )),
      ],
    );
  }
}
