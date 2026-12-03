import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/widgets/empty_state_view.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/case_model.dart';
import '../providers/case_provider.dart';

class CaseListScreen extends ConsumerStatefulWidget {
  const CaseListScreen({super.key});

  @override
  ConsumerState<CaseListScreen> createState() => _CaseListScreenState();
}

class _CaseListScreenState extends ConsumerState<CaseListScreen> {
  String _searchQuery = '';
  String _selectedStatusFilter = 'ALL';

  final List<String> _filters = [
    'ALL',
    AppConstants.statusHearingScheduled,
    AppConstants.statusPending,
    AppConstants.statusJudgment,
    AppConstants.statusFiled,
  ];

  @override
  Widget build(BuildContext context) {
    final allCases = ref.watch(caseProvider);

    final filteredCases = allCases.where((c) {
      final matchesQuery = _searchQuery.isEmpty ||
          c.caseNumber.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          c.cnrNumber.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          c.clientName.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          c.opponentName.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          c.court.toLowerCase().contains(_searchQuery.toLowerCase());

      final matchesStatus = _selectedStatusFilter == 'ALL' || c.status == _selectedStatusFilter;

      return matchesQuery && matchesStatus;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('My Legal Cases (दावे)'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline_rounded, color: AppColors.champagneGold, size: 24),
            tooltip: 'Add New Case',
            onPressed: () => context.push('/add-case'),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/add-case'),
        backgroundColor: AppColors.primaryNavy,
        icon: const Icon(Icons.add, color: AppColors.champagneGold),
        label: Text(
          'Add Case',
          style: GoogleFonts.poppins(color: Colors.white, fontWeight: FontWeight.w600),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: Column(
          children: [
            // Search Input
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
              child: TextField(
                onChanged: (val) => setState(() => _searchQuery = val),
                decoration: InputDecoration(
                  hintText: 'Search by Case No, CNR, Client, Court...',
                  prefixIcon: const Icon(Icons.search, size: 20, color: AppColors.textSecondary),
                  suffixIcon: _searchQuery.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear, size: 18),
                          onPressed: () => setState(() => _searchQuery = ''),
                        )
                      : null,
                ),
              ),
            ),

            // Status Filter Chips
            SizedBox(
              height: 44,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _filters.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final filter = _filters[index];
                  final isSelected = _selectedStatusFilter == filter;
                  return ChoiceChip(
                    label: Text(filter == 'ALL' ? 'All Matters' : filter),
                    selected: isSelected,
                    onSelected: (_) => setState(() => _selectedStatusFilter = filter),
                    selectedColor: AppColors.primaryNavy,
                    backgroundColor: Colors.white,
                    labelStyle: GoogleFonts.poppins(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: isSelected ? Colors.white : AppColors.textSecondary,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(20),
                      side: BorderSide(
                        color: isSelected ? AppColors.champagneGold : AppColors.borderLight,
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 10),

            // Case List Content
            Expanded(
              child: filteredCases.isEmpty
                  ? EmptyStateView(
                      title: 'No Matching Cases Found',
                      message: 'Try adjusting your search criteria or register a new case matter.',
                      icon: Icons.gavel_rounded,
                      actionLabel: 'Add New Case',
                      onActionPressed: () => context.push('/add-case'),
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(16, 4, 16, 80),
                      itemCount: filteredCases.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 12),
                      itemBuilder: (context, index) {
                        final item = filteredCases[index];
                        return _buildCaseCard(item);
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCaseCard(CaseModel c) {
    Color statusBg = AppColors.champagneGold.withValues(alpha: 0.15);
    Color statusFg = AppColors.champagneGoldDark;
    if (c.status == AppConstants.statusHearingScheduled) {
      statusBg = AppColors.statusInfo.withValues(alpha: 0.12);
      statusFg = AppColors.statusInfo;
    } else if (c.status == AppConstants.statusJudgment) {
      statusBg = AppColors.statusSuccess.withValues(alpha: 0.12);
      statusFg = AppColors.statusSuccess;
    }

    return LuxuryCard(
      onTap: () => context.push('/case-detail', extra: c),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Flexible(
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.primaryNavyLight.withValues(alpha: 0.08),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    c.caseType,
                    style: GoogleFonts.poppins(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.primaryNavy,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: statusBg,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  c.status,
                  style: GoogleFonts.poppins(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: statusFg,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            c.caseNumber,
            style: GoogleFonts.poppins(
              fontSize: 16,
              fontWeight: FontWeight.w700,
              color: AppColors.primaryNavy,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            'CNR: ${c.cnrNumber}',
            style: GoogleFonts.poppins(
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: AppColors.champagneGoldDark,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            '${c.clientName} v. ${c.opponentName}',
            style: GoogleFonts.poppins(
              fontSize: 13.5,
              fontWeight: FontWeight.w600,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              const Icon(Icons.account_balance_outlined, size: 14, color: AppColors.textSecondary),
              const SizedBox(width: 4),
              Expanded(
                child: Text(
                  c.court,
                  style: GoogleFonts.poppins(fontSize: 12, color: AppColors.textSecondary),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const Divider(height: 18, color: AppColors.dividerColor),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              if (c.nextHearingDate != null)
                Expanded(
                  child: Row(
                    children: [
                      const Icon(Icons.event_rounded, size: 14, color: AppColors.statusError),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(
                          'Next Hearing: ${DateFormat('dd MMM yyyy').format(c.nextHearingDate!)}',
                          style: GoogleFonts.poppins(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                            color: AppColors.statusError,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                )
              else
                Expanded(
                  child: Text(
                    'Filing: ${DateFormat('dd MMM yyyy').format(c.filingDate)}',
                    style: GoogleFonts.poppins(fontSize: 11.5, color: AppColors.textMuted),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              const SizedBox(width: 8),
              const Icon(Icons.arrow_forward_ios, size: 12, color: AppColors.textMuted),
            ],
          ),
        ],
      ),
    );
  }
}
