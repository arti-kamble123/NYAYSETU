import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/nyaysetu_emblem.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_act_model.dart';
import '../models/legal_enums.dart';
import '../providers/legal_knowledge_provider.dart';
import '../services/legal_search_engine.dart';

class LegalKnowledgeHubScreen extends ConsumerStatefulWidget {
  const LegalKnowledgeHubScreen({super.key});

  @override
  ConsumerState<LegalKnowledgeHubScreen> createState() => _LegalKnowledgeHubScreenState();
}

class _LegalKnowledgeHubScreenState extends ConsumerState<LegalKnowledgeHubScreen> {
  final TextEditingController _searchController = TextEditingController();
  List<LegalSearchResult> _liveSearchResults = [];
  bool _isSearching = false;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _onSearchChanged(String query) {
    if (query.trim().isEmpty) {
      setState(() {
        _isSearching = false;
        _liveSearchResults = [];
      });
      return;
    }

    final acts = ref.read(legalKnowledgeProvider);
    final articles = ref.read(constitutionArticlesProvider);
    final judgments = ref.read(landmarkJudgmentsProvider);

    final results = LegalSearchEngine.search(
      query: query,
      acts: acts,
      articles: articles,
      judgments: judgments,
    );

    setState(() {
      _isSearching = true;
      _liveSearchResults = results;
    });
  }

  @override
  Widget build(BuildContext context) {
    final currentLocale = ref.watch(localeProvider);
    final langCode = currentLocale.languageCode;
    final acts = ref.watch(legalKnowledgeProvider);
    final articles = ref.watch(constitutionArticlesProvider);
    final categories = ref.watch(allLegalCategoriesProvider);

    // Dynamic stats
    final totalActsCount = acts.length;
    final totalSectionsCount = acts.fold<int>(0, (sum, a) => sum + a.sections.length);
    final historicalCount = acts.where((a) => a.isRepealed).length;
    final stateActsCount = acts.where((a) => a.jurisdiction == LegalJurisdiction.state).length;

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(langCode == 'mr'
            ? 'भारतीय विधी ज्ञान केंद्र'
            : (langCode == 'hi' ? 'भारतीय विधिक ज्ञान कोष' : 'Indian Legal Knowledge Hub')),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.admin_panel_settings_outlined, color: AppColors.champagneGold),
            tooltip: 'Legal CMS Admin',
            onPressed: () => context.push('/admin-cms'),
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 900,
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hero Banner with Official Authority Accreditation
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  gradient: AppColors.navyGradient,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.champagneGold, width: 1),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.primaryNavy.withValues(alpha: 0.2),
                      blurRadius: 10,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const NyaySetuEmblem(size: 46, accentColor: AppColors.champagneGold),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                langCode == 'mr'
                                    ? 'अधिकृत भारतीय विधी कोष'
                                    : (langCode == 'hi'
                                        ? 'अधिकृत भारतीय विधिक ज्ञान भंडार'
                                        : 'OFFICIAL INDIAN LEGAL KNOWLEDGE CORPUS'),
                                style: AppTypography.brandLatin(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w800,
                                  color: AppColors.champagneGold,
                                  letterSpacing: 0.8,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                langCode == 'mr'
                                    ? 'भारत सरकार गॅझेट व इंडिया कोड अधिकृत स्रोत'
                                    : (langCode == 'hi'
                                        ? 'भारत का राजपत्र एवं इंडिया कोड अधिकृत स्रोत'
                                        : 'India Code & Legislative Dept Official Source'),
                                style: AppTypography.poppins(
                                  fontSize: 11,
                                  color: Colors.white70,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                          decoration: BoxDecoration(
                            color: AppColors.statusSuccess.withValues(alpha: 0.25),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: AppColors.statusSuccess),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.verified, color: AppColors.statusSuccess, size: 13),
                              const SizedBox(width: 4),
                              Text(
                                langCode == 'mr' ? 'पडताळणीकृत' : (langCode == 'hi' ? 'सत्यापित' : 'Verified'),
                                style: AppTypography.poppins(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: Colors.white,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    Text(
                      langCode == 'mr'
                          ? 'संविधान, केंद्रीय व राज्य कायदे, BNS २०२३, निकाल व सरकारी गॅझेटचा अधिकृत डेटाबेस.'
                          : (langCode == 'hi'
                              ? 'संविधान, केंद्रीय एवं राज्य अधिनियम, BNS 2023, निर्णय और सरकारी राजपत्र का संपूर्ण संग्रह।'
                              : 'Complete scalable repository of Constitution, Central & State Acts, BNS 2023, Judgments and Official Gazettes.'),
                      style: AppTypography.poppins(
                        fontSize: 12,
                        color: Colors.white.withValues(alpha: 0.9),
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // Global Legal Search Bar
              Container(
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: AppColors.champagneGold.withValues(alpha: 0.5)),
                  boxShadow: [
                    BoxShadow(
                      color: AppColors.primaryNavy.withValues(alpha: 0.05),
                      blurRadius: 8,
                      offset: const Offset(0, 2),
                    ),
                  ],
                ),
                child: TextField(
                  controller: _searchController,
                  onChanged: _onSearchChanged,
                  decoration: InputDecoration(
                    hintText: langCode == 'mr'
                        ? 'शोधा: "BNS 103", "Article 21", "खून", "मालमत्ता", "FIR"...'
                        : (langCode == 'hi'
                            ? 'खोजें: "BNS 103", "Article 21", "हत्या", "धोखाधड़ी", "FIR"...'
                            : 'Search: "BNS 103", "Article 21", "murder", "FIR", "7/12"...'),
                    hintStyle: AppTypography.poppins(fontSize: 12.5, color: AppColors.textMuted),
                    prefixIcon: const Icon(Icons.search, color: AppColors.primaryNavy),
                    suffixIcon: _searchController.text.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.clear, size: 18),
                            onPressed: () {
                              _searchController.clear();
                              _onSearchChanged('');
                            },
                          )
                        : null,
                    border: InputBorder.none,
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                  ),
                ),
              ),

              // Search Suggestions Pills
              if (!_isSearching) ...[
                const SizedBox(height: 10),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      _buildQuickPill('BNS 103', () {
                        _searchController.text = 'BNS 103';
                        _onSearchChanged('BNS 103');
                      }),
                      _buildQuickPill('Article 21', () {
                        _searchController.text = 'Article 21';
                        _onSearchChanged('Article 21');
                      }),
                      _buildQuickPill(langCode == 'mr' ? 'झिरो एफआयआर' : 'Zero FIR', () {
                        _searchController.text = 'Zero FIR';
                        _onSearchChanged('Zero FIR');
                      }),
                      _buildQuickPill('Section 138 (Cheque)', () {
                        _searchController.text = '138';
                        _onSearchChanged('138');
                      }),
                      _buildQuickPill(langCode == 'mr' ? 'मालमत्ता' : (langCode == 'hi' ? 'धोखाधड़ी' : 'Murder'), () {
                        final term = langCode == 'mr' ? 'मालमत्ता' : (langCode == 'hi' ? 'धोखाधड़ी' : 'murder');
                        _searchController.text = term;
                        _onSearchChanged(term);
                      }),
                      _buildQuickPill(langCode == 'mr' ? '७/१२ सातबारा' : '7/12 Satbara', () {
                        _searchController.text = '7/12';
                        _onSearchChanged('7/12');
                      }),
                    ],
                  ),
                ),
              ],

              // Live Search Results List
              if (_isSearching) ...[
                const SizedBox(height: 16),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      langCode == 'mr'
                          ? 'शोध निकाल (${_liveSearchResults.length})'
                          : (langCode == 'hi'
                              ? 'खोज परिणाम (${_liveSearchResults.length})'
                              : 'Search Results (${_liveSearchResults.length})'),
                      style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                    ),
                    TextButton(
                      onPressed: () {
                        _searchController.clear();
                        _onSearchChanged('');
                      },
                      child: Text(
                        langCode == 'mr' ? 'बंद करा' : (langCode == 'hi' ? 'बंद करें' : 'Clear'),
                        style: AppTypography.poppins(fontSize: 12, color: AppColors.royalBlue),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                if (_liveSearchResults.isEmpty)
                  Container(
                    padding: const EdgeInsets.all(24),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Column(
                      children: [
                        const Icon(Icons.search_off, size: 40, color: AppColors.textMuted),
                        const SizedBox(height: 8),
                        Text(
                          langCode == 'mr'
                              ? 'कोणतीही पडताळणीकृत विधी माहिती सापडली नाही'
                              : (langCode == 'hi'
                                  ? 'कोई सत्यापित विधिक जानकारी नहीं मिली'
                                  : 'Verified legal source is currently unavailable.'),
                          style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          langCode == 'mr'
                              ? 'न्यायसेतू केवळ अधिकृत सरकारी गॅझेट माहिती प्रदान करतो.'
                              : 'NyaySetu strictly adheres to official gazette records and never hallucinates unverified laws.',
                          style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                          textAlign: TextAlign.center,
                        ),
                      ],
                    ),
                  )
                else
                  ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _liveSearchResults.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (context, index) {
                      final item = _liveSearchResults[index];
                      return _buildSearchResultCard(item, langCode);
                    },
                  ),
              ],

              // Standard Hub Modules when not actively searching
              if (!_isSearching) ...[
                const SizedBox(height: 18),

                // Core Navigation Grid (Constitution, Current Criminal, Historical, State Laws, Judgments, etc.)
                Text(
                  langCode == 'mr' ? 'प्रमुख कायदेशीर विभाग' : (langCode == 'hi' ? 'प्रमुख विधिक प्रभाग' : 'LEGAL ECOSYSTEM MODULES'),
                  style: AppTypography.brandLatin(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w800,
                    color: AppColors.primaryNavy,
                    letterSpacing: 0.6,
                  ),
                ),
                const SizedBox(height: 12),

                // 2x2 Feature Modules Grid
                GridView.count(
                  crossAxisCount: 2,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                  childAspectRatio: 1.25,
                  children: [
                    _buildFeatureCard(
                      title: langCode == 'mr' ? 'भारताचे संविधान' : (langCode == 'hi' ? 'भारत का संविधान' : 'Constitution of India'),
                      subtitle: langCode == 'mr' ? 'उद्देशिका, मूलभूत हक्क, ३९५ कलमे' : (langCode == 'hi' ? 'प्रस्तावना, मौलिक अधिकार' : 'Preamble, Rights & Articles'),
                      badge: '106 Amend',
                      icon: Icons.account_balance,
                      accentColor: AppColors.primaryNavy,
                      onTap: () => context.push('/constitution'),
                    ),
                    _buildFeatureCard(
                      title: langCode == 'mr' ? 'नवे फौजदारी कायदे (२०२३)' : (langCode == 'hi' ? 'नवीन आपराधिक कानून (2023)' : 'Current Criminal Law'),
                      subtitle: 'BNS, BNSS, BSA (1 July 2024)',
                      badge: 'In Force',
                      icon: Icons.gavel,
                      accentColor: AppColors.royalBlue,
                      onTap: () => context.push('/acts-browser?cat=Criminal+Law'),
                    ),
                    _buildFeatureCard(
                      title: langCode == 'mr' ? 'ऐतिहासिक व जुने कायदे' : (langCode == 'hi' ? 'ऐतिहासिक एवं निरसित विधियां' : 'Historical & Repealed Laws'),
                      subtitle: langCode == 'mr' ? 'IPC १८६०, CrPC १९७३ (तुलना)' : (langCode == 'hi' ? 'IPC 1860, CrPC 1973' : 'IPC 1860, CrPC (Date Finder)'),
                      badge: 'Historical',
                      icon: Icons.history_edu,
                      accentColor: Colors.deepOrange,
                      onTap: () => context.push('/temporal-law-finder'),
                    ),
                    _buildFeatureCard(
                      title: langCode == 'mr' ? 'घटकराज्य कायदे' : (langCode == 'hi' ? 'राज्य-विशिष्ट विधियां' : 'State-Specific Laws'),
                      subtitle: langCode == 'mr' ? 'महाराष्ट्र, कर्नाटक, दिल्ली, गोवा' : (langCode == 'hi' ? 'महाराष्ट्र, दिल्ली, कर्नाटक' : 'MH, DL, KA Land & Rent'),
                      badge: '$stateActsCount States',
                      icon: Icons.map_outlined,
                      accentColor: Colors.teal.shade800,
                      onTap: () => context.push('/state-laws'),
                    ),
                  ],
                ),

                const SizedBox(height: 14),

                // Additional Quick Utility Row (Judgments, Statutory Forms, Legal Terms)
                Row(
                  children: [
                    Expanded(
                      child: _buildSecondaryTile(
                        icon: Icons.menu_book_rounded,
                        title: langCode == 'mr' ? 'सर्व कायदे' : (langCode == 'hi' ? 'सभी अधिनियम' : 'Central Acts'),
                        subtitle: '42 Categories',
                        onTap: () => context.push('/acts-browser'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: _buildSecondaryTile(
                        icon: Icons.balance_rounded,
                        title: langCode == 'mr' ? 'निकाल ग्रंथालय' : (langCode == 'hi' ? 'निर्णय पुस्तकालय' : 'Judgments'),
                        subtitle: 'e-SCR Supreme Court',
                        onTap: () => context.push('/judgments'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: _buildSecondaryTile(
                        icon: Icons.description_outlined,
                        title: langCode == 'mr' ? 'कायदेशीर नमुने' : (langCode == 'hi' ? 'विधिक प्रारूप' : 'Legal Forms'),
                        subtitle: 'Zero FIR & e-Daakhil',
                        onTap: () => context.push('/legal-forms'),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 22),

                // 42 Legal Categories Header
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      langCode == 'mr' ? 'सर्व ४२ कायदेशीर वर्गवाऱ्या' : (langCode == 'hi' ? 'सभी 42 विधिक श्रेणियां' : 'ALL 42 LEGAL CATEGORIES'),
                      style: AppTypography.brandLatin(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w800,
                        color: AppColors.primaryNavy,
                        letterSpacing: 0.6,
                      ),
                    ),
                    Text(
                      '${categories.length} Categories',
                      style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.textMuted),
                    ),
                  ],
                ),
                const SizedBox(height: 10),

                // Category Chips Carousel
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: categories.map((cat) {
                      return Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ActionChip(
                          avatar: Icon(cat.icon, size: 16, color: AppColors.primaryNavy),
                          label: Text(
                            cat.getName(langCode),
                            style: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                          ),
                          backgroundColor: Colors.white,
                          side: const BorderSide(color: AppColors.borderGold),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                          onPressed: () {
                            context.push('/acts-browser?cat=${Uri.encodeComponent(cat.nameEn)}');
                          },
                        ),
                      );
                    }).toList(),
                  ),
                ),

                const SizedBox(height: 22),

                // Live Legal Corpus Status & Stats Dashboard Preview
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: AppColors.borderGold),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            langCode == 'mr' ? 'डेटाबेस आकडेवारी' : (langCode == 'hi' ? 'डेटाबेस स्थिति' : 'Database Corpus Live Status'),
                            style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                          ),
                          InkWell(
                            onTap: () => context.push('/admin-cms'),
                            child: Text(
                              langCode == 'mr' ? 'व्यवस्थापन CMS →' : (langCode == 'hi' ? 'प्रबंधन CMS →' : 'Admin CMS →'),
                              style: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w700, color: AppColors.royalBlue),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          _buildStatBox('$totalActsCount', langCode == 'mr' ? 'कायदे' : 'Total Acts', AppColors.primaryNavy),
                          const SizedBox(width: 8),
                          _buildStatBox('$totalSectionsCount', langCode == 'mr' ? 'कलमे' : 'Sections', AppColors.royalBlue),
                          const SizedBox(width: 8),
                          _buildStatBox('${articles.length}', langCode == 'mr' ? 'संविधान' : 'Constitution', AppColors.champagneGoldDark),
                          const SizedBox(width: 8),
                          _buildStatBox('$historicalCount', langCode == 'mr' ? 'जुने कायदे' : 'Historical', Colors.deepOrange),
                        ],
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 24),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildQuickPill(String text, VoidCallback onTap) {
    return Padding(
      padding: const EdgeInsets.only(right: 6),
      child: ActionChip(
        label: Text(text, style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.primaryNavy)),
        backgroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(horizontal: 4),
        side: const BorderSide(color: AppColors.champagneGold, width: 0.8),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        onPressed: onTap,
      ),
    );
  }

  Widget _buildFeatureCard({
    required String title,
    required String subtitle,
    required String badge,
    required IconData icon,
    required Color accentColor,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppColors.borderGold),
          boxShadow: [
            BoxShadow(
              color: AppColors.primaryNavy.withValues(alpha: 0.04),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                CircleAvatar(
                  radius: 17,
                  backgroundColor: accentColor.withValues(alpha: 0.12),
                  child: Icon(icon, color: accentColor, size: 18),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: accentColor.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    badge,
                    style: AppTypography.poppins(fontSize: 9.5, fontWeight: FontWeight.w700, color: accentColor),
                  ),
                ),
              ],
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSecondaryTile({
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppColors.borderGold),
        ),
        child: Column(
          children: [
            Icon(icon, color: AppColors.primaryNavy, size: 20),
            const SizedBox(height: 4),
            Text(
              title,
              style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
            Text(
              subtitle,
              style: AppTypography.poppins(fontSize: 9.5, color: AppColors.textMuted),
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatBox(String value, String label, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.08),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Column(
          children: [
            Text(
              value,
              style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w800, color: color),
            ),
            Text(
              label,
              style: AppTypography.poppins(fontSize: 9.5, color: AppColors.textMuted),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSearchResultCard(LegalSearchResult result, String langCode) {
    final isSec = result.type == 'Section';
    final isArt = result.type == 'Article';
    final isAct = result.type == 'Act';

    return InkWell(
      onTap: () {
        if (isSec && result.entity is LegalSectionModel) {
          context.push('/section-detail', extra: result.entity);
        } else if (isAct && result.entity is LegalActModel) {
          context.push('/act-detail', extra: result.entity);
        } else if (isArt) {
          context.push('/constitution');
        } else {
          context.push('/judgments');
        }
      },
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: result.isHistorical ? Colors.deepOrange.withValues(alpha: 0.6) : AppColors.champagneGold,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    result.title,
                    style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: result.isHistorical
                        ? Colors.deepOrange.withValues(alpha: 0.15)
                        : AppColors.statusSuccess.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    result.isHistorical ? 'Historical' : result.type,
                    style: AppTypography.poppins(
                      fontSize: 10,
                      fontWeight: FontWeight.w700,
                      color: result.isHistorical ? Colors.deepOrange : AppColors.statusSuccess,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 2),
            Text(
              result.subtitle,
              style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
            ),
            const SizedBox(height: 6),
            Text(
              result.snippet,
              style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textPrimary, height: 1.3),
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    'Source: ${result.source}',
                    style: AppTypography.poppins(fontSize: 9.5, color: AppColors.textMuted),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Text(
                  'Verified: ${result.lastVerifiedDate}',
                  style: AppTypography.poppins(fontSize: 9.5, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
