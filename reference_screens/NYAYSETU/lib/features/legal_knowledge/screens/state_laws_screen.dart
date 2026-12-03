import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_act_model.dart';
import '../models/legal_enums.dart';
import '../providers/legal_knowledge_provider.dart';

class StateLawsScreen extends ConsumerStatefulWidget {
  const StateLawsScreen({super.key});

  @override
  ConsumerState<StateLawsScreen> createState() => _StateLawsScreenState();
}

class _StateLawsScreenState extends ConsumerState<StateLawsScreen> {
  String _selectedStateCode = 'MH';
  String _selectedSubcategory = 'ALL'; // 'ALL', 'Land & Revenue', 'Rent & Housing', 'Police & Local'

  @override
  Widget build(BuildContext context) {
    final currentLocale = ref.watch(localeProvider);
    final langCode = currentLocale.languageCode;
    final supportedStates = ref.watch(supportedStatesProvider);
    final allActs = ref.watch(legalKnowledgeProvider);

    final activeState = supportedStates.firstWhere(
      (s) => s.stateCode == _selectedStateCode,
      orElse: () => supportedStates.first,
    );

    // Filter acts belonging strictly to the selected state (DO NOT MIX WITH CENTRAL LAWS)
    final stateActs = allActs.where((a) {
      if (a.jurisdiction != LegalJurisdiction.state) return false;
      if (a.stateCode != _selectedStateCode) return false;

      if (_selectedSubcategory == 'Land & Revenue') {
        return a.category.contains('Agricultural') || a.actNameEn.contains('Revenue');
      } else if (_selectedSubcategory == 'Rent & Housing') {
        return a.actNameEn.contains('Rent') || a.actNameEn.contains('Tenancy');
      } else if (_selectedSubcategory == 'Police & Local') {
        return a.actNameEn.contains('Police') || a.category.contains('Special');
      }

      return true;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(langCode == 'mr'
            ? 'घटकराज्य विधी डेटाबेस'
            : (langCode == 'hi' ? 'राज्य-स्तरीय विधिक डेटाबेस' : 'State Legal System')),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            // State Selector Carousel
            Container(
              color: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          langCode == 'mr' ? 'राज्य / केंद्रशासित प्रदेश निवडा' : 'Select State / Union Territory',
                          style: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                        ),
                        Text(
                          '${supportedStates.length} States Enacted',
                          style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 8),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Row(
                      children: supportedStates.map((st) {
                        final isSelected = st.stateCode == _selectedStateCode;
                        return Padding(
                          padding: const EdgeInsets.only(right: 8),
                          child: InkWell(
                            onTap: () => setState(() => _selectedStateCode = st.stateCode),
                            borderRadius: BorderRadius.circular(10),
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                              decoration: BoxDecoration(
                                color: isSelected ? AppColors.primaryNavy : AppColors.warmIvory,
                                borderRadius: BorderRadius.circular(10),
                                border: Border.all(
                                  color: isSelected ? AppColors.champagneGold : AppColors.borderGold,
                                ),
                              ),
                              child: Column(
                                children: [
                                  Text(
                                    st.getName(langCode),
                                    style: AppTypography.poppins(
                                      fontSize: 12,
                                      fontWeight: isSelected ? FontWeight.w700 : FontWeight.w600,
                                      color: isSelected ? Colors.white : AppColors.primaryNavy,
                                    ),
                                  ),
                                  Text(
                                    st.highCourt.replaceAll('High Court', 'HC'),
                                    style: AppTypography.poppins(
                                      fontSize: 9.5,
                                      color: isSelected ? AppColors.champagneGoldLight : AppColors.textMuted,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        );
                      }).toList(),
                    ),
                  ),
                ],
              ),
            ),

            // State Profile Header Card
            Container(
              margin: const EdgeInsets.all(16),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: AppColors.navyGradient,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: AppColors.champagneGold, width: 0.8),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        activeState.getName(langCode).toUpperCase(),
                        style: AppTypography.brandLatin(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                          color: AppColors.champagneGold,
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: Colors.teal.withValues(alpha: 0.25),
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(color: Colors.tealAccent),
                        ),
                        child: Text(
                          '${activeState.totalActs} State Acts',
                          style: AppTypography.poppins(fontSize: 10, fontWeight: FontWeight.w700, color: Colors.tealAccent),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'High Court: ${activeState.highCourt} | Capital: ${activeState.getCapital(langCode)}',
                    style: AppTypography.poppins(fontSize: 11, color: Colors.white70),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'Official Gazette: ${activeState.officialGazetteName}',
                    style: AppTypography.poppins(fontSize: 10.5, color: Colors.white60),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      langCode == 'mr'
                          ? 'सक्त ताकीद: घटकराज्य कायदे केंद्रीय कायद्यांशी मिसळले जात नाहीत. List II व List III अधिकृत वर्गीकरण.'
                          : 'Segregated state corpus: Governed strictly under Seventh Schedule (List II & List III).',
                      style: AppTypography.poppins(fontSize: 10, color: AppColors.champagneGoldLight),
                    ),
                  ),
                ],
              ),
            ),

            // Subcategory Filter Chips
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    _buildSubcatChip('ALL', langCode == 'mr' ? 'सर्व राज्य कायदे' : 'All State Laws'),
                    _buildSubcatChip('Land & Revenue', langCode == 'mr' ? 'जमीन व महसूल (7/12)' : 'Land & Revenue'),
                    _buildSubcatChip('Rent & Housing', langCode == 'mr' ? 'भाडे नियंत्रण व घरे' : 'Rent & Tenancy'),
                    _buildSubcatChip('Police & Local', langCode == 'mr' ? 'पोलीस व स्थानिक नियम' : 'Police & Local'),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 10),

            // State Acts List
            Expanded(
              child: stateActs.isEmpty
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            const Icon(Icons.menu_book, size: 40, color: AppColors.textMuted),
                            const SizedBox(height: 8),
                            Text(
                              langCode == 'mr'
                                  ? '${activeState.getName(langCode)} मधील कायदे लवकरच अपडेट केले जातील'
                                  : 'Statutory entries for ${activeState.getName(langCode)} being loaded via India Code API.',
                              style: AppTypography.poppins(fontSize: 12.5, color: AppColors.textMuted),
                              textAlign: TextAlign.center,
                            ),
                          ],
                        ),
                      ),
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(16, 4, 16, 30),
                      itemCount: stateActs.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 10),
                      itemBuilder: (context, index) {
                        final act = stateActs[index];
                        return LuxuryCard(
                          onTap: () => context.push('/act-detail', extra: act),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                    decoration: BoxDecoration(
                                      color: Colors.teal.withValues(alpha: 0.12),
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Text(
                                      act.actNumber,
                                      style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w700, color: Colors.teal.shade800),
                                    ),
                                  ),
                                  Text(
                                    'Commenced: ${act.commencementDate}',
                                    style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 8),
                              Text(
                                act.getTitle(langCode),
                                style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                act.getSummary(langCode),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary, height: 1.35),
                              ),
                              const SizedBox(height: 8),
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    'Verified: ${act.lastVerifiedDate}',
                                    style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted),
                                  ),
                                  Text(
                                    '${act.sections.length} ${langCode == 'mr' ? "कलमे" : "Sections"} →',
                                    style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSubcatChip(String key, String label) {
    final isSelected = _selectedSubcategory == key;
    return Padding(
      padding: const EdgeInsets.only(right: 6),
      child: FilterChip(
        selected: isSelected,
        label: Text(label),
        labelStyle: AppTypography.poppins(
          fontSize: 11,
          fontWeight: FontWeight.w600,
          color: isSelected ? Colors.white : AppColors.primaryNavy,
        ),
        selectedColor: AppColors.primaryNavy,
        backgroundColor: Colors.white,
        side: const BorderSide(color: AppColors.borderGold),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        onSelected: (_) => setState(() => _selectedSubcategory = key),
      ),
    );
  }
}
