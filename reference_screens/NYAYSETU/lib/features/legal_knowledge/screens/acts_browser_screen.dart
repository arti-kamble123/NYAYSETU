import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/empty_state_view.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_act_model.dart';
import '../providers/legal_knowledge_provider.dart';

class ActsBrowserScreen extends ConsumerStatefulWidget {
  final String? initialQuery;

  const ActsBrowserScreen({super.key, this.initialQuery});

  @override
  ConsumerState<ActsBrowserScreen> createState() => _ActsBrowserScreenState();
}

class _ActsBrowserScreenState extends ConsumerState<ActsBrowserScreen> {
  late TextEditingController _searchController;
  String _selectedCategory = 'ALL';
  String _jurisdictionFilter = 'ALL'; // 'ALL', 'CENTRAL', 'STATE'
  String _statusFilter = 'ALL'; // 'ALL', 'CURRENT', 'HISTORICAL'
  String _selectedState = 'ALL'; // 'ALL', 'MH', 'KA', 'DL', etc.

  @override
  void initState() {
    super.initState();
    _searchController = TextEditingController(text: widget.initialQuery ?? '');
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final currentLocale = ref.watch(localeProvider);
    final langCode = currentLocale.languageCode;
    final l10n = AppLocalizations.of(context)!;
    final allActs = ref.watch(legalKnowledgeProvider);
    final categories = ref.watch(allLegalCategoriesProvider);
    final states = ref.watch(supportedStatesProvider);

    final filtered = allActs.where((act) {
      final q = _searchController.text.trim().toLowerCase();
      final matchesQuery = q.isEmpty ||
          act.titleEn.toLowerCase().contains(q) ||
          act.titleHi.toLowerCase().contains(q) ||
          act.titleMr.toLowerCase().contains(q) ||
          act.actNumber.toLowerCase().contains(q) ||
          act.category.toLowerCase().contains(q) ||
          act.sections.any((s) =>
              s.sectionNumber.toLowerCase().contains(q) ||
              s.sectionTitleEn.toLowerCase().contains(q) ||
              s.sectionTitleHi.toLowerCase().contains(q) ||
              s.sectionTitleMr.toLowerCase().contains(q) ||
              s.simpleExplanationEn.toLowerCase().contains(q) ||
              s.simpleExplanationHi.toLowerCase().contains(q) ||
              s.simpleExplanationMr.toLowerCase().contains(q));

      final matchesCat = _selectedCategory == 'ALL' || act.category == _selectedCategory;

      final matchesJurisdiction = _jurisdictionFilter == 'ALL' ||
          (_jurisdictionFilter == 'CENTRAL' && act.jurisdiction == LegalJurisdiction.central) ||
          (_jurisdictionFilter == 'STATE' && act.jurisdiction == LegalJurisdiction.state);

      final matchesStatus = _statusFilter == 'ALL' ||
          (_statusFilter == 'CURRENT' && !act.isRepealed) ||
          (_statusFilter == 'HISTORICAL' && act.isRepealed);

      final matchesState = _selectedState == 'ALL' || act.stateCode == _selectedState;

      return matchesQuery && matchesCat && matchesJurisdiction && matchesStatus && matchesState;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(l10n.indianLawsAndActs),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.hub_outlined, color: AppColors.champagneGold),
            tooltip: 'Legal Hub',
            onPressed: () => context.push('/legal-hub'),
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            // Search Bar & Filter Header
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              color: Colors.white,
              child: Column(
                children: [
                  TextField(
                    controller: _searchController,
                    onChanged: (val) => setState(() {}),
                    decoration: InputDecoration(
                      hintText: langCode == 'mr'
                          ? 'कायदा, कलम, विषय शोधा (उदा. BNS, खून, मालमत्ता)...'
                          : (langCode == 'hi'
                              ? 'अधिनियम, धारा, विषय खोजें (उदा. BNS, हत्या, संपत्ति)...'
                              : 'Search Acts, Sections, Topics (e.g. BNS, Murder, Property)...'),
                      prefixIcon: const Icon(Icons.search, color: AppColors.primaryNavy),
                      suffixIcon: _searchController.text.isNotEmpty
                          ? IconButton(
                              icon: const Icon(Icons.clear, size: 18),
                              onPressed: () {
                                _searchController.clear();
                                setState(() {});
                              },
                            )
                          : null,
                      filled: true,
                      fillColor: AppColors.warmIvory,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: const BorderSide(color: AppColors.borderGold),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: const BorderSide(color: AppColors.borderGold),
                      ),
                      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                    ),
                  ),
                  const SizedBox(height: 10),

                  // Quick Scope Filter Chips (All, Central, State, Historical)
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        _buildFilterScopeChip(
                          label: langCode == 'mr' ? 'सर्व कायदे' : (langCode == 'hi' ? 'सभी विधि' : 'All Laws'),
                          isSelected: _jurisdictionFilter == 'ALL' && _statusFilter == 'ALL',
                          onTap: () => setState(() {
                            _jurisdictionFilter = 'ALL';
                            _statusFilter = 'ALL';
                            _selectedState = 'ALL';
                          }),
                        ),
                        _buildFilterScopeChip(
                          label: langCode == 'mr' ? 'केंद्रीय कायदे' : (langCode == 'hi' ? 'केंद्रीय अधिनियम' : 'Central Acts'),
                          isSelected: _jurisdictionFilter == 'CENTRAL',
                          onTap: () => setState(() {
                            _jurisdictionFilter = 'CENTRAL';
                            _selectedState = 'ALL';
                          }),
                        ),
                        _buildFilterScopeChip(
                          label: langCode == 'mr' ? 'घटकराज्य कायदे' : (langCode == 'hi' ? 'राज्य विधियां' : 'State Acts'),
                          isSelected: _jurisdictionFilter == 'STATE',
                          onTap: () => setState(() {
                            _jurisdictionFilter = 'STATE';
                          }),
                        ),
                        _buildFilterScopeChip(
                          label: langCode == 'mr' ? 'वर्तमान लागू कायदे' : (langCode == 'hi' ? 'वर्तमान विधि' : 'Current Laws'),
                          isSelected: _statusFilter == 'CURRENT',
                          onTap: () => setState(() {
                            _statusFilter = 'CURRENT';
                          }),
                        ),
                        _buildFilterScopeChip(
                          label: langCode == 'mr' ? 'ऐतिहासिक / रद्दबातल' : (langCode == 'hi' ? 'ऐतिहासिक / निरसित' : 'Historical / Repealed'),
                          isSelected: _statusFilter == 'HISTORICAL',
                          onTap: () => setState(() {
                            _statusFilter = 'HISTORICAL';
                          }),
                        ),
                      ],
                    ),
                  ),

                  // State Selector Dropdown if State filter active
                  if (_jurisdictionFilter == 'STATE') ...[
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12),
                      decoration: BoxDecoration(
                        color: AppColors.warmIvory,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: AppColors.borderGold),
                      ),
                      child: DropdownButtonHideUnderline(
                        child: DropdownButton<String>(
                          value: _selectedState,
                          isExpanded: true,
                          items: [
                            DropdownMenuItem(
                              value: 'ALL',
                              child: Text(
                                langCode == 'mr' ? 'सर्व राज्ये' : (langCode == 'hi' ? 'सभी राज्य' : 'All States'),
                                style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                              ),
                            ),
                            ...states.map((s) => DropdownMenuItem(
                                  value: s.stateCode,
                                  child: Text(
                                    '${s.getName(langCode)} (${s.highCourt})',
                                    style: AppTypography.poppins(fontSize: 12, color: AppColors.primaryNavy),
                                  ),
                                )),
                          ],
                          onChanged: (val) {
                            if (val != null) setState(() => _selectedState = val);
                          },
                        ),
                      ),
                    ),
                  ],

                  const SizedBox(height: 10),

                  // 42 Categories Filter Chips
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        FilterChip(
                          selected: _selectedCategory == 'ALL',
                          label: Text(l10n.allCategories),
                          labelStyle: AppTypography.poppins(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: _selectedCategory == 'ALL' ? Colors.white : AppColors.primaryNavy,
                          ),
                          selectedColor: AppColors.primaryNavy,
                          backgroundColor: AppColors.warmIvory,
                          side: const BorderSide(color: AppColors.borderGold),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                          onSelected: (_) => setState(() => _selectedCategory = 'ALL'),
                        ),
                        const SizedBox(width: 6),
                        ...categories.map((cat) {
                          final isSelected = _selectedCategory == cat.nameEn;
                          return Padding(
                            padding: const EdgeInsets.only(right: 6),
                            child: FilterChip(
                              selected: isSelected,
                              label: Text(cat.getName(langCode)),
                              labelStyle: AppTypography.poppins(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: isSelected ? Colors.white : AppColors.primaryNavy,
                              ),
                              selectedColor: AppColors.primaryNavy,
                              backgroundColor: AppColors.warmIvory,
                              side: const BorderSide(color: AppColors.borderGold),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                              onSelected: (_) => setState(() => _selectedCategory = cat.nameEn),
                            ),
                          );
                        }),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            const Divider(height: 1, color: AppColors.borderGold),

            // Acts List or Empty View
            Expanded(
              child: filtered.isEmpty
                  ? EmptyStateView(
                      icon: Icons.search_off_rounded,
                      title: l10n.somethingWentWrong,
                      message: langCode == 'mr'
                          ? 'या निकषांसाठी कोणताही अधिकृत कायदा सापडला नाही.'
                          : 'No verified Acts matching your query or active category filters.',
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: filtered.length,
                      itemBuilder: (context, index) {
                        final act = filtered[index];
                        return _buildActCard(context, act, langCode);
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterScopeChip({
    required String label,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return Padding(
      padding: const EdgeInsets.only(right: 6),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(8),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
          decoration: BoxDecoration(
            color: isSelected ? AppColors.champagneGold : Colors.transparent,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: isSelected ? AppColors.champagneGoldDark : AppColors.borderGold),
          ),
          child: Text(
            label,
            style: AppTypography.poppins(
              fontSize: 10.5,
              fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
              color: isSelected ? AppColors.primaryNavy : AppColors.textPrimary,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildActCard(BuildContext context, LegalActModel act, String langCode) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: act.isRepealed ? Colors.deepOrange.withValues(alpha: 0.6) : AppColors.borderGold,
        ),
        boxShadow: [
          BoxShadow(
            color: AppColors.primaryNavy.withValues(alpha: 0.04),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: () => context.push('/act-detail', extra: act),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
                                decoration: BoxDecoration(
                                  color: act.isRepealed
                                      ? Colors.deepOrange.withValues(alpha: 0.15)
                                      : AppColors.primaryNavy.withValues(alpha: 0.08),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  act.getStatusLabel(langCode),
                                  style: AppTypography.poppins(
                                    fontSize: 9.5,
                                    fontWeight: FontWeight.w700,
                                    color: act.isRepealed ? Colors.deepOrange : AppColors.primaryNavy,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2.5),
                                decoration: BoxDecoration(
                                  color: act.jurisdiction == LegalJurisdiction.state
                                      ? Colors.teal.withValues(alpha: 0.12)
                                      : AppColors.royalBlue.withValues(alpha: 0.1),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  act.jurisdiction == LegalJurisdiction.state
                                      ? (act.stateName ?? 'State Act')
                                      : 'Central Act',
                                  style: AppTypography.poppins(
                                    fontSize: 9.5,
                                    fontWeight: FontWeight.w600,
                                    color: act.jurisdiction == LegalJurisdiction.state
                                        ? Colors.teal.shade800
                                        : AppColors.royalBlue,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 6),
                          Text(
                            act.getTitle(langCode),
                            style: AppTypography.poppins(
                              fontSize: 14,
                              fontWeight: FontWeight.w700,
                              color: AppColors.primaryNavy,
                            ),
                          ),
                          Text(
                            act.actNumber,
                            style: AppTypography.poppins(
                              fontSize: 10.5,
                              color: AppColors.textMuted,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const Icon(Icons.arrow_forward_ios, size: 14, color: AppColors.champagneGoldDark),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  act.getSummary(langCode),
                  style: AppTypography.poppins(
                    fontSize: 11.5,
                    color: AppColors.textPrimary,
                    height: 1.35,
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 10),
                const Divider(height: 1, color: AppColors.dividerColor),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.verified, size: 13, color: AppColors.statusSuccess),
                        const SizedBox(width: 4),
                        Text(
                          'Verified: ${act.lastVerifiedDate}',
                          style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted),
                        ),
                      ],
                    ),
                    Text(
                      '${act.sections.length} ${langCode == 'mr' ? "कलमे समाविष्ट" : "Sections"}',
                      style: AppTypography.poppins(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                        color: AppColors.primaryNavy,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
