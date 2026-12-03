import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/empty_state_view.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/lawyer_model.dart';
import '../providers/directory_provider.dart';

class LawyerDirectoryScreen extends ConsumerStatefulWidget {
  const LawyerDirectoryScreen({super.key});

  @override
  ConsumerState<LawyerDirectoryScreen> createState() => _LawyerDirectoryScreenState();
}

class _LawyerDirectoryScreenState extends ConsumerState<LawyerDirectoryScreen> {
  String _searchQuery = '';
  String _selectedPracticeArea = 'ALL';

  final List<String> _practiceAreas = [
    'ALL',
    'Criminal',
    'Civil',
    'Constitutional',
    'Corporate',
    'Family',
    'Property',
    'Cyber',
    'Consumer',
  ];

  String _getAreaLabel(String area, String langCode, AppLocalizations l10n) {
    if (area == 'ALL') {
      return langCode == 'mr' ? 'सर्व कायदेशीर क्षेत्रे' : (langCode == 'hi' ? 'सभी कानूनी क्षेत्र' : 'All Practice Areas');
    }
    if (langCode == 'mr') {
      switch (area) {
        case 'Criminal':
          return 'फौजदारी';
        case 'Civil':
          return 'दिवाणी';
        case 'Constitutional':
          return 'संविधान';
        case 'Corporate':
          return 'कॉर्पोरेट';
        case 'Family':
          return 'कौटुंबिक';
        case 'Property':
          return 'मालमत्ता';
        case 'Cyber':
          return 'सायबर';
        case 'Consumer':
          return 'ग्राहक';
        default:
          return area;
      }
    } else if (langCode == 'hi') {
      switch (area) {
        case 'Criminal':
          return 'आपराधिक';
        case 'Civil':
          return 'दीवानी';
        case 'Constitutional':
          return 'संवैधानिक';
        case 'Corporate':
          return 'कॉर्पोरेट';
        case 'Family':
          return 'पारिवारिक';
        case 'Property':
          return 'संपत्ति';
        case 'Cyber':
          return 'साइबर';
        case 'Consumer':
          return 'उपभोक्ता';
        default:
          return area;
      }
    }
    return area;
  }

  @override
  Widget build(BuildContext context) {
    final lawyers = ref.watch(directoryProvider);
    final l10n = AppLocalizations.of(context)!;
    final langCode = ref.watch(localeProvider).languageCode;

    final filtered = lawyers.where((lawyer) {
      final matchesQuery = _searchQuery.isEmpty ||
          lawyer.name.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          lawyer.court.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          lawyer.location.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          lawyer.practiceAreas.any((p) => p.toLowerCase().contains(_searchQuery.toLowerCase()));

      final matchesArea = _selectedPracticeArea == 'ALL' || lawyer.practiceAreas.contains(_selectedPracticeArea);

      return matchesQuery && matchesArea;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(l10n.findLawyers),
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            // Search Input
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
              child: TextField(
                onChanged: (val) => setState(() => _searchQuery = val),
                decoration: InputDecoration(
                  hintText: l10n.searchLawyersHint,
                  prefixIcon: const Icon(Icons.search, color: AppColors.primaryNavy),
                  suffixIcon: _searchQuery.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear, size: 18),
                          onPressed: () => setState(() => _searchQuery = ''),
                        )
                      : null,
                ),
              ),
            ),

            // Practice Area Chips
            SizedBox(
              height: 44,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _practiceAreas.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final area = _practiceAreas[index];
                  final isSelected = _selectedPracticeArea == area;
                  return ChoiceChip(
                    label: Text(_getAreaLabel(area, langCode, l10n)),
                    selected: isSelected,
                    onSelected: (_) => setState(() => _selectedPracticeArea = area),
                    selectedColor: AppColors.primaryNavy,
                    backgroundColor: Colors.white,
                    labelStyle: AppTypography.poppins(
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

            // Lawyer List
            Expanded(
              child: filtered.isEmpty
                  ? EmptyStateView(
                      title: l10n.noDataFound,
                      message: l10n.searchLawyersHint,
                      icon: Icons.person_search_rounded,
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(16, 4, 16, 80),
                      itemCount: filtered.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 12),
                      itemBuilder: (context, index) {
                        final lawyer = filtered[index];
                        return _buildLawyerCard(context, lawyer, langCode, l10n);
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLawyerCard(BuildContext context, LawyerModel lawyer, String langCode, AppLocalizations l10n) {
    return LuxuryCard(
      onTap: () => context.push('/lawyer-profile', extra: lawyer),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Avatar
              Container(
                width: 58,
                height: 58,
                decoration: BoxDecoration(
                  color: AppColors.primaryNavyLight,
                  shape: BoxShape.circle,
                  border: Border.all(color: AppColors.champagneGold, width: 1.5),
                ),
                child: const Center(
                  child: Icon(Icons.person, color: AppColors.champagneGold, size: 34),
                ),
              ),
              const SizedBox(width: 14),
              // Details
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Flexible(
                          child: Text(
                            lawyer.name,
                            style: AppTypography.poppins(
                              fontSize: 15.5,
                              fontWeight: FontWeight.w700,
                              color: AppColors.primaryNavy,
                            ),
                          ),
                        ),
                        if (lawyer.isVerified) ...[
                          const SizedBox(width: 4),
                          const Icon(Icons.verified, color: AppColors.champagneGoldDark, size: 16),
                        ],
                      ],
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${lawyer.experienceYears} ${l10n.years} ${l10n.experience} • ${lawyer.location}',
                      style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary),
                    ),
                    Text(
                      lawyer.court,
                      style: AppTypography.poppins(
                        fontSize: 11.5,
                        fontWeight: FontWeight.w500,
                        color: AppColors.royalBlue,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
              // Rating Badge
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.champagneGold.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.star_rounded, color: AppColors.champagneGoldDark, size: 14),
                    const SizedBox(width: 2),
                    Text(
                      '${lawyer.rating}',
                      style: AppTypography.poppins(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: AppColors.champagneGoldDark,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Practice Area Badges
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: lawyer.practiceAreas
                .take(3)
                .map((area) => Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: AppColors.primaryNavy.withValues(alpha: 0.06),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        _getAreaLabel(area, langCode, l10n),
                        style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                      ),
                    ))
                .toList(),
          ),
          const Divider(height: 18, color: AppColors.dividerColor),

          // Fee & Action Buttons
          Wrap(
            alignment: WrapAlignment.spaceBetween,
            crossAxisAlignment: WrapCrossAlignment.center,
            spacing: 12,
            runSpacing: 10,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(l10n.fee, style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted)),
                  Text(
                    '₹${lawyer.consultationFee.toInt()}',
                    style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                  ),
                ],
              ),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  OutlinedButton(
                    onPressed: () => context.push('/lawyer-profile', extra: lawyer),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                      textStyle: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600),
                    ),
                    child: Text(l10n.viewProfile),
                  ),
                  const SizedBox(width: 8),
                  ElevatedButton(
                    onPressed: () => context.push('/book-consultation', extra: lawyer),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primaryNavy,
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                      textStyle: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600),
                    ),
                    child: Text(l10n.bookConsultation),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }
}
