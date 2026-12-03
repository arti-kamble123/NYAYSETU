import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/nyaysetu_emblem.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/constitution_model.dart';
import '../models/legal_section_model.dart';
import '../providers/legal_knowledge_provider.dart';

class ConstitutionScreen extends ConsumerStatefulWidget {
  const ConstitutionScreen({super.key});

  @override
  ConsumerState<ConstitutionScreen> createState() => _ConstitutionScreenState();
}

class _ConstitutionScreenState extends ConsumerState<ConstitutionScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  String _articleQuery = '';
  String _selectedPartFilter = 'ALL';
  String _selectedSectionView = 'ARTICLES'; // ARTICLES, SCHEDULES, AMENDMENTS

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final currentLocale = ref.watch(localeProvider);
    final langCode = currentLocale.languageCode;
    final l10n = AppLocalizations.of(context)!;
    final acts = ref.watch(legalKnowledgeProvider);
    final constAct = acts.firstWhere((a) => a.id == 'act-const');
    final articles = ref.watch(constitutionArticlesProvider);
    final parts = ref.watch(constitutionPartsProvider);
    final schedules = ref.watch(constitutionSchedulesProvider);
    final amendments = ref.watch(constitutionAmendmentsProvider);
    final bodies = ref.watch(constitutionalBodiesProvider);
    final lists = ref.watch(legislativeListsProvider);
    final preamble = ref.watch(preambleDataProvider);

    final filteredArticles = articles.where((art) {
      final q = _articleQuery.trim().toLowerCase();
      final matchesQuery = q.isEmpty ||
          art.articleNumber.toLowerCase().contains(q) ||
          art.titleEn.toLowerCase().contains(q) ||
          art.titleHi.toLowerCase().contains(q) ||
          art.titleMr.toLowerCase().contains(q) ||
          art.simpleExplanationEn.toLowerCase().contains(q) ||
          art.simpleExplanationHi.toLowerCase().contains(q) ||
          art.simpleExplanationMr.toLowerCase().contains(q);

      final matchesPart = _selectedPartFilter == 'ALL' || art.part.contains(_selectedPartFilter);

      return matchesQuery && matchesPart;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(l10n.constitutionOfIndia),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            // Header Banner
            Container(
              margin: const EdgeInsets.fromLTRB(16, 12, 16, 8),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: AppColors.navyGradient,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.champagneGold, width: 1),
                boxShadow: [
                  BoxShadow(color: AppColors.primaryNavy.withValues(alpha: 0.2), blurRadius: 10, offset: const Offset(0, 4)),
                ],
              ),
              child: Row(
                children: [
                  const NyaySetuEmblem(size: 52, accentColor: AppColors.champagneGold),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          l10n.constitutionOfIndia.toUpperCase(),
                          style: AppTypography.poppins(
                            fontSize: 14,
                            fontWeight: FontWeight.w800,
                            color: AppColors.champagneGoldLight,
                            letterSpacing: 0.8,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Row(
                          children: [
                            const Icon(Icons.verified, size: 13, color: AppColors.statusSuccess),
                            const SizedBox(width: 4),
                            Expanded(
                              child: Text(
                                langCode == 'mr'
                                    ? 'विधी व न्याय मंत्रालय (विधान विभाग, भारत सरकार)'
                                    : (langCode == 'hi'
                                        ? 'विधि एवं न्याय मंत्रालय (विधायी विभाग, भारत सरकार)'
                                        : 'Legislative Dept, Ministry of Law & Justice (India Code)'),
                                style: AppTypography.poppins(fontSize: 10.5, color: Colors.white70),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            // Tab Bar - 3 core zero-overflow tabs fitting all viewports
            Container(
              color: Colors.white,
              child: TabBar(
                controller: _tabController,
                isScrollable: false,
                labelColor: AppColors.primaryNavy,
                unselectedLabelColor: AppColors.textSecondary,
                indicatorColor: AppColors.champagneGold,
                indicatorWeight: 3,
                labelStyle: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700),
                tabs: [
                  Tab(text: l10n.preamble),
                  Tab(text: l10n.fundamentalRights),
                  Tab(text: l10n.allArticles),
                ],
              ),
            ),

            // Tab Content
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  // Tab 1: Preamble with Pillars
                  _buildPreambleTab(preamble, langCode, l10n),

                  // Tab 2: Fundamental Rights
                  _buildFundamentalRightsTab(constAct.sections, articles, langCode, l10n),

                  // Tab 3: All Articles & Provisions (Articles, Schedules, Lists, Amendments, Bodies)
                  _buildProvisionsTab(filteredArticles, parts, schedules, lists, amendments, bodies, langCode, l10n),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPreambleTab(PreambleData preamble, String langCode, AppLocalizations l10n) {
    String preambleText = preamble.officialTextEn;
    String preambleTitle = l10n.preamble;

    if (langCode == 'mr') {
      preambleTitle = 'भारताच्या संविधानाची उद्देशिका';
      preambleText = preamble.officialTextMr;
    } else if (langCode == 'hi') {
      preambleTitle = 'भारत के संविधान की उद्देशिका';
      preambleText = preamble.officialTextHi;
    } else {
      preambleTitle = 'THE CONSTITUTION OF INDIA - PREAMBLE';
      preambleText = preamble.officialTextEn;
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          LuxuryCard(
            child: Column(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                  decoration: BoxDecoration(
                    color: AppColors.champagneGold.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppColors.champagneGold),
                  ),
                  child: Text(
                    preambleTitle,
                    style: AppTypography.poppins(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w800,
                      color: AppColors.primaryNavy,
                      height: 1.35,
                    ),
                  ),
                ),
                const SizedBox(height: 14),
                SelectableText(
                  preambleText,
                  textAlign: TextAlign.center,
                  style: AppTypography.poppins(
                    fontSize: 13,
                    height: 1.8,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 14),
                const Divider(color: AppColors.dividerColor),
                const SizedBox(height: 6),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.verified, size: 13, color: AppColors.statusSuccess),
                    const SizedBox(width: 4),
                    Flexible(
                      child: Text(
                        langCode == 'mr'
                            ? 'भारतीय संविधानाचा अधिकृत मराठी अनुवाद'
                            : (langCode == 'hi'
                                ? 'भारतीय संविधान का आधिकारिक हिंदी पाठ'
                                : 'Official Certified Texts of the Constitution of India'),
                        style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                        textAlign: TextAlign.center,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // 9 Foundational Pillars of the Constitution
          Align(
            alignment: Alignment.centerLeft,
            child: Text(
              langCode == 'mr'
                  ? 'उद्देशिकेचे ९ मूलभूत आधारस्तंभ'
                  : (langCode == 'hi' ? 'प्रस्तावना के 9 मूल आधार स्तंभ' : '9 FOUNDATIONAL PILLARS OF THE CONSTITUTION'),
              style: AppTypography.brandLatin(
                fontSize: 12,
                fontWeight: FontWeight.w800,
                color: AppColors.primaryNavy,
                letterSpacing: 0.6,
              ),
            ),
          ),
          const SizedBox(height: 10),

          ...preamble.pillars.map((p) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.borderGold),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: AppColors.primaryNavy.withValues(alpha: 0.08),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        p.getTerm(langCode),
                        style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        p.getMeaning(langCode),
                        style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textPrimary, height: 1.35),
                      ),
                    ),
                  ],
                ),
              )),
        ],
      ),
    );
  }

  Widget _buildFundamentalRightsTab(
    List<LegalSectionModel> constActSections,
    List<ConstitutionArticleModel> articles,
    String langCode,
    AppLocalizations l10n,
  ) {
    final frArticles = constActSections;

    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: frArticles.length,
      separatorBuilder: (_, __) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final sec = frArticles[index];
        return LuxuryCard(
          onTap: () => context.push('/section-detail', extra: sec),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: AppColors.primaryNavy.withValues(alpha: 0.08),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      sec.sectionNumber,
                      style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      sec.chapter,
                      textAlign: TextAlign.end,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                sec.getTitle(langCode),
                style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.35),
              ),
              const SizedBox(height: 4),
              Text(
                sec.getExplanation(langCode),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: AppTypography.poppins(fontSize: 12, color: AppColors.textSecondary, height: 1.4),
              ),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      '${l10n.source}: ${sec.source}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: AppTypography.poppins(fontSize: 10, fontStyle: FontStyle.italic, color: AppColors.champagneGoldDark),
                    ),
                  ),
                  const SizedBox(width: 8),
                  const Icon(Icons.arrow_forward_ios, size: 12, color: AppColors.textMuted),
                ],
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildProvisionsTab(
    List<ConstitutionArticleModel> articles,
    List<ConstitutionPartModel> parts,
    List<ConstitutionScheduleModel> schedules,
    List<LegislativeListEntryModel> lists,
    List<ConstitutionAmendmentModel> amendments,
    List<ConstitutionalBodyModel> bodies,
    String langCode,
    AppLocalizations l10n,
  ) {
    return Column(
      children: [
        // Sub-Navigation Pills for Articles, Schedules, Amendments
        Container(
          color: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildSubNavChip(
                  label: l10n.allArticles,
                  isSelected: _selectedSectionView == 'ARTICLES',
                  onTap: () => setState(() => _selectedSectionView = 'ARTICLES'),
                ),
                const SizedBox(width: 8),
                _buildSubNavChip(
                  label: langCode == 'mr'
                      ? 'अनुसूची १-१२ व अधिकार वाटप'
                      : (langCode == 'hi' ? 'अनुसूचियां १-१२ एवं सूचियां' : 'Schedules 1-12 & Lists'),
                  isSelected: _selectedSectionView == 'SCHEDULES',
                  onTap: () => setState(() => _selectedSectionView = 'SCHEDULES'),
                ),
                const SizedBox(width: 8),
                _buildSubNavChip(
                  label: langCode == 'mr'
                      ? 'घटनादुरुस्त्या व संस्था'
                      : (langCode == 'hi' ? 'संशोधन एवं संवैधानिक निकाय' : 'Amendments & Bodies'),
                  isSelected: _selectedSectionView == 'AMENDMENTS',
                  onTap: () => setState(() => _selectedSectionView = 'AMENDMENTS'),
                ),
              ],
            ),
          ),
        ),
        const Divider(height: 1, color: AppColors.dividerColor),

        // Section View Body
        Expanded(
          child: _selectedSectionView == 'SCHEDULES'
              ? _buildSchedulesAndListsTab(schedules, lists, langCode)
              : _selectedSectionView == 'AMENDMENTS'
                  ? _buildAmendmentsAndBodiesTab(amendments, bodies, langCode)
                  : _buildAllArticlesTab(articles, parts, langCode, l10n),
        ),
      ],
    );
  }

  Widget _buildSubNavChip({
    required String label,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primaryNavy : AppColors.warmIvory,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? AppColors.primaryNavy : AppColors.borderGold,
            width: 1,
          ),
        ),
        child: Text(
          label,
          style: AppTypography.poppins(
            fontSize: 11,
            fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
            color: isSelected ? Colors.white : AppColors.primaryNavy,
          ),
        ),
      ),
    );
  }

  Widget _buildAllArticlesTab(
    List<ConstitutionArticleModel> articles,
    List<ConstitutionPartModel> parts,
    String langCode,
    AppLocalizations l10n,
  ) {
    return Column(
      children: [
        // Search & Filter
        Container(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 6),
          color: Colors.white,
          child: Column(
            children: [
              TextField(
                onChanged: (val) => setState(() => _articleQuery = val),
                decoration: InputDecoration(
                  hintText: langCode == 'mr'
                      ? 'अनुच्छेद शोधा (उदा. Article 21, समता, स्वातंत्र्य)...'
                      : 'Search Articles (e.g. Article 21, equality, speech)...',
                  hintStyle: AppTypography.poppins(fontSize: 12, color: AppColors.textMuted),
                  prefixIcon: const Icon(Icons.search, size: 18, color: AppColors.primaryNavy),
                  filled: true,
                  fillColor: AppColors.warmIvory,
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide.none),
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                ),
              ),
              const SizedBox(height: 6),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    FilterChip(
                      selected: _selectedPartFilter == 'ALL',
                      label: Text(l10n.allArticles),
                      labelStyle: AppTypography.poppins(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w600,
                        color: _selectedPartFilter == 'ALL' ? Colors.white : AppColors.primaryNavy,
                      ),
                      selectedColor: AppColors.primaryNavy,
                      backgroundColor: AppColors.warmIvory,
                      onSelected: (_) => setState(() => _selectedPartFilter = 'ALL'),
                    ),
                    const SizedBox(width: 6),
                    FilterChip(
                      selected: _selectedPartFilter == 'Part III',
                      label: Text(langCode == 'mr' ? 'भाग ३: मूलभूत हक्क' : 'Part III: Rights'),
                      labelStyle: AppTypography.poppins(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w600,
                        color: _selectedPartFilter == 'Part III' ? Colors.white : AppColors.primaryNavy,
                      ),
                      selectedColor: AppColors.primaryNavy,
                      backgroundColor: AppColors.warmIvory,
                      onSelected: (_) => setState(() => _selectedPartFilter = 'Part III'),
                    ),
                    const SizedBox(width: 6),
                    FilterChip(
                      selected: _selectedPartFilter == 'Part IV',
                      label: Text(langCode == 'mr' ? 'भाग ४: मार्गदर्शक तत्त्वे' : 'Part IV: DPSPs'),
                      labelStyle: AppTypography.poppins(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w600,
                        color: _selectedPartFilter == 'Part IV' ? Colors.white : AppColors.primaryNavy,
                      ),
                      selectedColor: AppColors.primaryNavy,
                      backgroundColor: AppColors.warmIvory,
                      onSelected: (_) => setState(() => _selectedPartFilter = 'Part IV'),
                    ),
                    const SizedBox(width: 6),
                    FilterChip(
                      selected: _selectedPartFilter == 'Part IVA',
                      label: Text(langCode == 'mr' ? 'भाग ४A: मूलभूत कर्तव्ये' : 'Part IVA: Duties'),
                      labelStyle: AppTypography.poppins(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w600,
                        color: _selectedPartFilter == 'Part IVA' ? Colors.white : AppColors.primaryNavy,
                      ),
                      selectedColor: AppColors.primaryNavy,
                      backgroundColor: AppColors.warmIvory,
                      onSelected: (_) => setState(() => _selectedPartFilter = 'Part IVA'),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),

        // Articles List
        Expanded(
          child: articles.isEmpty
              ? Center(
                  child: Text(
                    langCode == 'mr' ? 'कोणताही अनुच्छेद सापडला नाही' : 'No articles matched your query.',
                    style: AppTypography.poppins(fontSize: 12, color: AppColors.textMuted),
                  ),
                )
              : ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: articles.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 10),
                  itemBuilder: (context, index) {
                    final art = articles[index];

                    // Convert to LegalSectionModel for detail screen navigation
                    final secModel = LegalSectionModel(
                      id: 'art-${art.articleNumber.replaceAll(' ', '')}',
                      actId: 'act-const',
                      sectionNumber: art.articleNumber,
                      sectionTitleEn: art.titleEn,
                      sectionTitleHi: art.titleHi,
                      sectionTitleMr: art.titleMr,
                      chapter: art.part,
                      officialTextEn: art.officialTextEn,
                      officialTextHi: art.officialTextHi,
                      officialTextMr: art.officialTextMr,
                      isOfficialTranslationEn: true,
                      isOfficialTranslationHi: art.isOfficialTranslationHi,
                      isOfficialTranslationMr: art.isOfficialTranslationMr,
                      simpleExplanationEn: art.simpleExplanationEn,
                      simpleExplanationHi: art.simpleExplanationHi,
                      simpleExplanationMr: art.simpleExplanationMr,
                      effectiveDate: art.effectiveDate,
                      source: art.source,
                      sourceUrl: art.sourceUrl,
                      lastVerifiedDate: art.lastVerifiedDate,
                      relatedSections: art.relatedArticles,
                    );

                    return LuxuryCard(
                      onTap: () => context.push('/section-detail', extra: secModel),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: AppColors.primaryNavy.withValues(alpha: 0.08),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  art.articleNumber,
                                  style: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                                ),
                              ),
                              Flexible(
                                child: Text(
                                  art.part,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 6),
                          Text(
                            art.getTitle(langCode),
                            style: AppTypography.poppins(fontSize: 13.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            art.getExplanation(langCode),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary, height: 1.35),
                          ),
                          const SizedBox(height: 8),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Verified: ${art.lastVerifiedDate}',
                                style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted),
                              ),
                              const Icon(Icons.arrow_forward_ios, size: 12, color: AppColors.textMuted),
                            ],
                          ),
                        ],
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildSchedulesAndListsTab(
    List<ConstitutionScheduleModel> schedules,
    List<LegislativeListEntryModel> lists,
    String langCode,
  ) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            langCode == 'mr' ? 'संविधानातील अनुसूच्या (Schedules)' : 'CONSTITUTIONAL SCHEDULES (1 TO 12)',
            style: AppTypography.brandLatin(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primaryNavy, letterSpacing: 0.6),
          ),
          const SizedBox(height: 10),
          ...schedules.map((s) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.borderGold),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            s.getTitle(langCode),
                            style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          s.articlesCovered,
                          style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      s.getSubject(langCode),
                      style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textPrimary, height: 1.3),
                    ),
                  ],
                ),
              )),
          const SizedBox(height: 18),
          Text(
            langCode == 'mr' ? '७ वी अनुसूची: अधिकार वाटप सूच्या' : '7TH SCHEDULE LEGISLATIVE LISTS (ARTICLE 246)',
            style: AppTypography.brandLatin(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primaryNavy, letterSpacing: 0.6),
          ),
          const SizedBox(height: 10),
          ...lists.map((entry) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.borderGold),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: entry.listType.contains('Union')
                                ? AppColors.primaryNavy.withValues(alpha: 0.1)
                                : (entry.listType.contains('State')
                                    ? Colors.teal.withValues(alpha: 0.1)
                                    : Colors.orange.withValues(alpha: 0.1)),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            entry.listType,
                            style: AppTypography.poppins(fontSize: 10, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                          ),
                        ),
                        Text('Entry ${entry.entryNumber}', style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted)),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      entry.getSubject(langCode),
                      style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      entry.detailsEn,
                      style: AppTypography.poppins(fontSize: 11, color: AppColors.textSecondary),
                    ),
                  ],
                ),
              )),
        ],
      ),
    );
  }

  Widget _buildAmendmentsAndBodiesTab(
    List<ConstitutionAmendmentModel> amendments,
    List<ConstitutionalBodyModel> bodies,
    String langCode,
  ) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            langCode == 'mr' ? 'स्वायत्त घटनात्मक संस्था' : 'PERMANENT CONSTITUTIONAL BODIES',
            style: AppTypography.brandLatin(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primaryNavy, letterSpacing: 0.6),
          ),
          const SizedBox(height: 10),
          ...bodies.map((b) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.borderGold),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            b.getName(langCode),
                            style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(color: AppColors.champagneGold.withValues(alpha: 0.2), borderRadius: BorderRadius.circular(6)),
                          child: Text(b.articleNumber, style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy)),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(b.getRole(langCode), style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textPrimary)),
                  ],
                ),
              )),
          const SizedBox(height: 18),
          Text(
            langCode == 'mr' ? 'ऐतिहासिक घटनादुरुस्त्या' : 'HISTORIC CONSTITUTIONAL AMENDMENTS',
            style: AppTypography.brandLatin(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primaryNavy, letterSpacing: 0.6),
          ),
          const SizedBox(height: 10),
          ...amendments.map((a) => Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.borderGold),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            a.getTitle(langCode),
                            style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                          ),
                        ),
                        Text(a.passedDate, style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted)),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(a.getObjective(langCode), style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textPrimary, height: 1.35)),
                  ],
                ),
              )),
        ],
      ),
    );
  }
}
