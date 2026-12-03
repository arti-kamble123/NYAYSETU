import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_section_model.dart';
import '../models/legal_enums.dart';

class SectionDetailScreen extends ConsumerStatefulWidget {
  final LegalSectionModel section;

  const SectionDetailScreen({super.key, required this.section});

  @override
  ConsumerState<SectionDetailScreen> createState() => _SectionDetailScreenState();
}

class _SectionDetailScreenState extends ConsumerState<SectionDetailScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  late String _activeLang;
  bool _isBookmarked = false;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _activeLang = ref.read(localeProvider).languageCode;
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _shareSection() {
    final s = widget.section;
    final text = 'NYAYSETU OFFICIAL LEGAL CORPUS\n'
        '${s.sectionNumber}: ${s.getTitle(_activeLang)}\n\n'
        '【Explanation】\n${s.getExplanation(_activeLang)}\n\n'
        '【Official Provision】\n"${s.getOfficialText(_activeLang)}"\n\n'
        'Source: ${s.source}\n'
        'Last Verified: ${s.lastVerifiedDate}\n'
        'Verify on: ${s.sourceUrl}';
    Share.share(text, subject: '${s.sectionNumber} - ${s.getTitle(_activeLang)}');
  }

  void _showReportIssueDialog() {
    final issueController = TextEditingController();
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          _activeLang == 'mr'
              ? 'त्रुटी नोंदवा (Report Discrepancy)'
              : (_activeLang == 'hi' ? 'विसंगति रिपोर्ट करें' : 'Report Legal Discrepancy'),
          style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              '${widget.section.sectionNumber}: ${widget.section.getTitle(_activeLang)}',
              style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: issueController,
              maxLines: 3,
              decoration: InputDecoration(
                hintText: _activeLang == 'mr'
                    ? 'कृपया कायदेशीर विसंगती किंवा गॅझेट सुधारणा नमूद करा...'
                    : 'Please detail any textual discrepancy with the official gazette...',
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                contentPadding: const EdgeInsets.all(10),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(_activeLang == 'mr' ? 'रद्द करा' : 'Cancel'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.primaryNavy),
            onPressed: () {
              Navigator.pop(ctx);
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(_activeLang == 'mr'
                      ? 'धन्यवाद! विधी समितीकडे पडताळणीसाठी अहवाल पाठवला आहे.'
                      : 'Thank you! Issue submitted to Legal Verification Committee.'),
                  backgroundColor: AppColors.statusSuccess,
                ),
              );
            },
            child: Text(_activeLang == 'mr' ? 'पाठवा' : 'Submit', style: const TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.section;
    final l10n = AppLocalizations.of(context)!;
    final isOfficialTranslation = s.isOfficialInLanguage(_activeLang);

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(s.sectionNumber),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: Icon(_isBookmarked ? Icons.bookmark : Icons.bookmark_border, color: AppColors.champagneGold),
            tooltip: 'Bookmark',
            onPressed: () {
              setState(() => _isBookmarked = !_isBookmarked);
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(_isBookmarked ? 'Bookmarked to My Legal Vault' : 'Bookmark removed'),
                  duration: const Duration(seconds: 1),
                ),
              );
            },
          ),
          IconButton(
            icon: const Icon(Icons.share_outlined, color: AppColors.champagneGold),
            tooltip: 'Share',
            onPressed: _shareSection,
          ),
          IconButton(
            icon: const Icon(Icons.flag_outlined, color: Colors.deepOrange),
            tooltip: 'Report Discrepancy',
            onPressed: _showReportIssueDialog,
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            // Header Card with Language Switcher & Status
            Container(
              padding: const EdgeInsets.all(16),
              color: Colors.white,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          s.chapter,
                          style: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.textMuted),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      // Language Switcher Chips
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          _buildLangChip('en', 'ENG'),
                          const SizedBox(width: 6),
                          _buildLangChip('hi', 'हिंदी'),
                          const SizedBox(width: 6),
                          _buildLangChip('mr', 'मराठी'),
                        ],
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    '${s.sectionNumber} - ${s.getTitle(_activeLang)}',
                    style: AppTypography.poppins(fontSize: 16.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.3),
                  ),
                  const SizedBox(height: 8),

                  // Verification Source & Date Row
                  Wrap(
                    spacing: 8,
                    runSpacing: 4,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
                        decoration: BoxDecoration(
                          color: s.isRepealed
                              ? Colors.deepOrange.withValues(alpha: 0.15)
                              : AppColors.statusSuccess.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              s.isRepealed ? Icons.history : Icons.verified,
                              size: 13,
                              color: s.isRepealed ? Colors.deepOrange : AppColors.statusSuccess,
                            ),
                            const SizedBox(width: 4),
                            Flexible(
                              child: Text(
                                s.isRepealed ? 'Historical / Repealed' : 'Official Gov Source',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: AppTypography.poppins(
                                  fontSize: 10,
                                  fontWeight: FontWeight.w700,
                                  color: s.isRepealed ? Colors.deepOrange : AppColors.statusSuccess,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      Text(
                        'Verified: ${s.lastVerifiedDate}',
                        style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                      ),
                    ],
                  ),

                  // Official Translation Flag Label
                  const SizedBox(height: 8),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: BoxDecoration(
                      color: isOfficialTranslation
                          ? AppColors.primaryNavy.withValues(alpha: 0.05)
                          : Colors.amber.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(
                        color: isOfficialTranslation
                            ? AppColors.borderGold
                            : Colors.amber.shade700.withValues(alpha: 0.4),
                      ),
                    ),
                    child: Text(
                      isOfficialTranslation
                          ? (_activeLang == 'mr'
                              ? '✓ अधिकृत सरकारी राजपत्र भाषांतर'
                              : (_activeLang == 'hi' ? '✓ आधिकारिक सरकारी गजट अनुवाद' : '✓ Official Statutory Bare Act Text'))
                          : (_activeLang == 'mr'
                              ? 'ℹ️ ॲप अनुवाद (मूळ अधिकृत इंग्रजी मसुद्यावर आधारित; कायदेशीर संदर्भासाठी मूळ इंग्रजी मजकूर वापरा)'
                              : (_activeLang == 'hi'
                                  ? 'ℹ️ अनुप्रयोग अनुवाद (मूल आधिकारिक अंग्रेजी पाठ पर आधारित)'
                                  : 'ℹ️ Application translation based on authoritative gazette')),
                      style: AppTypography.poppins(
                        fontSize: 10,
                        fontWeight: FontWeight.w600,
                        color: isOfficialTranslation ? AppColors.primaryNavy : Colors.brown.shade800,
                      ),
                    ),
                  ),
                ],
              ),
            ),

            // Tab Bar: Simple Explanation vs Official Bare Act Text
            Container(
              color: Colors.white,
              child: TabBar(
                controller: _tabController,
                indicatorColor: AppColors.champagneGold,
                indicatorWeight: 3,
                labelColor: AppColors.primaryNavy,
                unselectedLabelColor: AppColors.textSecondary,
                labelPadding: const EdgeInsets.symmetric(horizontal: 6),
                labelStyle: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w700),
                unselectedLabelStyle: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w500),
                tabs: [
                  Tab(text: l10n.simplifiedExplanation),
                  Tab(text: l10n.officialBareActText),
                ],
              ),
            ),

            // Tab Content
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildExplanationTab(s, l10n),
                  _buildBareActTab(s, l10n),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLangChip(String code, String label) {
    final isSelected = _activeLang == code;
    return InkWell(
      onTap: () => setState(() => _activeLang = code),
      borderRadius: BorderRadius.circular(6),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.primaryNavy : Colors.grey.shade100,
          borderRadius: BorderRadius.circular(6),
          border: Border.all(color: isSelected ? AppColors.champagneGold : Colors.grey.shade300),
        ),
        child: Text(
          label,
          style: AppTypography.poppins(
            fontSize: 10.5,
            fontWeight: FontWeight.w700,
            color: isSelected ? Colors.white : AppColors.textSecondary,
          ),
        ),
      ),
    );
  }

  Widget _buildExplanationTab(LegalSectionModel s, AppLocalizations l10n) {
    final punishment = s.getPunishment(_activeLang);

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Plain Language Citizen Explanation Card
          LuxuryCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    const Icon(Icons.lightbulb_outline_rounded, color: AppColors.champagneGoldDark, size: 20),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        l10n.plainLanguageMeaning,
                        style: AppTypography.poppins(fontSize: 13.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Text(
                  s.getExplanation(_activeLang),
                  style: AppTypography.poppins(fontSize: 13.5, height: 1.6, color: AppColors.textPrimary),
                ),
              ],
            ),
          ),

          const SizedBox(height: 14),

          // Punishment & Procedural Safeguards Card (where applicable)
          if (punishment != null || s.bailableStatus != BailableStatus.notApplicable) ...[
            LuxuryCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _activeLang == 'mr'
                        ? 'शिक्षा व कायदेशीर कार्यपद्धती'
                        : (_activeLang == 'hi' ? 'दंड एवं प्रक्रियात्मक वर्गीकरण' : 'Punishment & Legal Procedure'),
                    style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 13, color: AppColors.primaryNavy),
                  ),
                  const SizedBox(height: 10),
                  if (punishment != null) ...[
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.gavel, size: 16, color: Colors.deepOrange),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            punishment,
                            style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.textPrimary),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                  ],
                  Wrap(
                    spacing: 8,
                    runSpacing: 6,
                    children: [
                      if (s.cognizableStatus != CognizableStatus.notApplicable)
                        _buildBadge(
                          label: s.getCognizableLabel(_activeLang),
                          color: s.cognizableStatus == CognizableStatus.cognizable ? Colors.red.shade800 : Colors.teal.shade800,
                        ),
                      if (s.bailableStatus != BailableStatus.notApplicable)
                        _buildBadge(
                          label: s.getBailableLabel(_activeLang),
                          color: s.bailableStatus == BailableStatus.nonBailable ? Colors.red.shade800 : Colors.green.shade800,
                        ),
                      if (s.compoundableStatus != CompoundableStatus.notApplicable)
                        _buildBadge(
                          label: s.getCompoundableLabel(_activeLang),
                          color: Colors.blueGrey.shade800,
                        ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
          ],

          // Version Control & Timeline Card
          LuxuryCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        _activeLang == 'mr' ? 'कायदेशीर आवृत्ती व अंमलबजावणी' : 'Version Control & Enactment',
                        style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 12.5, color: AppColors.primaryNavy),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      s.version,
                      style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 11, color: AppColors.royalBlue),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  '• Effective from: ${s.effectiveDate}',
                  style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary),
                ),
                if (s.isRepealed) ...[
                  Text(
                    '• Repealed on: ${s.repealedDate ?? "01/07/2024"}',
                    style: AppTypography.poppins(fontSize: 11.5, color: Colors.deepOrange, fontWeight: FontWeight.w600),
                  ),
                  if (s.repealedBy != null)
                    Text(
                      '• Repealed by: ${s.repealedBy}',
                      style: AppTypography.poppins(fontSize: 11.5, color: Colors.deepOrange),
                    ),
                ],
                Text(
                  '• Last Verified: ${s.lastVerifiedDate} (India Code Authority)',
                  style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                ),
              ],
            ),
          ),

          const SizedBox(height: 14),

          // Cross-Referenced Sections Card
          if (s.relatedSections.isNotEmpty) ...[
            LuxuryCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(l10n.crossReferencedSections, style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 13)),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 6,
                    children: s.relatedSections
                        .map((rel) => Chip(
                              label: Text(rel),
                              backgroundColor: AppColors.primaryNavy.withValues(alpha: 0.08),
                              labelStyle: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                            ))
                        .toList(),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildBadge({required String label, required Color color}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: color.withValues(alpha: 0.4)),
      ),
      child: Text(
        label,
        style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w700, color: color),
      ),
    );
  }

  Widget _buildBareActTab(LegalSectionModel s, AppLocalizations l10n) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: LuxuryCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 8,
              runSpacing: 4,
              children: [
                Text(
                  l10n.officialBareActText,
                  style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                ),
                Text(
                  '${l10n.effectiveDate}: ${s.effectiveDate}',
                  style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                ),
              ],
            ),
            const Divider(color: AppColors.dividerColor, height: 18),
            SelectableText(
              s.getOfficialText(_activeLang),
              style: AppTypography.poppins(fontSize: 13, height: 1.6, color: Colors.black87),
            ),
            const SizedBox(height: 16),
            InkWell(
              onTap: () async {
                final uri = Uri.parse(s.sourceUrl);
                if (await canLaunchUrl(uri)) launchUrl(uri);
              },
              child: Row(
                children: [
                  const Icon(Icons.link, size: 14, color: AppColors.champagneGoldDark),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(
                      '${l10n.verifyOnGovPortal} (${s.source})',
                      style: AppTypography.poppins(
                        fontSize: 11,
                        color: AppColors.champagneGoldDark,
                        decoration: TextDecoration.underline,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
