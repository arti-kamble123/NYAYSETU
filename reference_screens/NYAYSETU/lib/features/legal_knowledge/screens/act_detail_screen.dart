import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_act_model.dart';

class ActDetailScreen extends ConsumerStatefulWidget {
  final LegalActModel act;

  const ActDetailScreen({super.key, required this.act});

  @override
  ConsumerState<ActDetailScreen> createState() => _ActDetailScreenState();
}

class _ActDetailScreenState extends ConsumerState<ActDetailScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  String _sectionQuery = '';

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

  void _openOfficialGazette() async {
    final uri = Uri.parse(widget.act.sourceUrl);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }

  @override
  Widget build(BuildContext context) {
    final currentLocale = ref.watch(localeProvider);
    final langCode = currentLocale.languageCode;
    final act = widget.act;

    final filteredSections = act.sections.where((s) {
      final q = _sectionQuery.toLowerCase().trim();
      return q.isEmpty ||
          s.sectionNumber.toLowerCase().contains(q) ||
          s.sectionTitleEn.toLowerCase().contains(q) ||
          s.sectionTitleHi.toLowerCase().contains(q) ||
          s.sectionTitleMr.toLowerCase().contains(q) ||
          s.simpleExplanationEn.toLowerCase().contains(q) ||
          s.simpleExplanationHi.toLowerCase().contains(q) ||
          s.simpleExplanationMr.toLowerCase().contains(q);
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(
          act.getTitle(langCode),
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.open_in_new, color: AppColors.champagneGold),
            tooltip: 'View Official India Code Portal',
            onPressed: _openOfficialGazette,
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            // Act Overview Card
            Container(
              margin: const EdgeInsets.fromLTRB(16, 12, 16, 8),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: AppColors.navyGradient,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: act.isRepealed ? Colors.deepOrange : AppColors.champagneGold,
                  width: 0.8,
                ),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.primaryNavy.withValues(alpha: 0.15),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: act.isRepealed
                              ? Colors.deepOrange.withValues(alpha: 0.25)
                              : AppColors.champagneGold.withValues(alpha: 0.25),
                          borderRadius: BorderRadius.circular(6),
                          border: Border.all(
                            color: act.isRepealed ? Colors.deepOrange : AppColors.champagneGold,
                          ),
                        ),
                        child: Text(
                          act.getStatusLabel(langCode),
                          style: AppTypography.poppins(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: act.isRepealed ? Colors.orangeAccent : AppColors.champagneGoldLight,
                          ),
                        ),
                      ),
                      Text(
                        'Commencement: ${act.commencementDate}',
                        style: AppTypography.poppins(fontSize: 10.5, color: Colors.white70),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    act.getTitle(langCode),
                    style: AppTypography.poppins(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                      height: 1.3,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    '${act.actNumber} • ${act.ministry}',
                    style: AppTypography.poppins(fontSize: 10.5, color: Colors.white70),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    act.getSummary(langCode),
                    style: AppTypography.poppins(
                      fontSize: 12,
                      color: Colors.white.withValues(alpha: 0.88),
                      height: 1.35,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          const Icon(Icons.verified, size: 13, color: AppColors.statusSuccess),
                          const SizedBox(width: 4),
                          Text(
                            'Source: ${act.officialSource}',
                            style: AppTypography.poppins(fontSize: 10, color: Colors.white70),
                          ),
                        ],
                      ),
                      Text(
                        'Verified: ${act.lastVerifiedDate}',
                        style: AppTypography.poppins(fontSize: 10, fontWeight: FontWeight.w600, color: AppColors.champagneGold),
                      ),
                    ],
                  ),
                  if (act.isRepealed) ...[
                    const SizedBox(height: 8),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(
                        color: Colors.deepOrange.withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(6),
                        border: Border.all(color: Colors.deepOrange),
                      ),
                      child: Text(
                        langCode == 'mr'
                            ? '⚠️ सूचना: हा कायदा रद्दबातल (Repealed) आहे. नवीन तरतुदींसाठी BNS / BNSS पहा.'
                            : (langCode == 'hi'
                                ? '⚠️ सूचना: यह कानून निरसित (Repealed) है। वर्तमान प्रावधानों हेतु बीएनएस देखें।'
                                : '⚠️ NOTICE: REPEALED LAW. Governs pre-July 2024 incidents only.'),
                        style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w600, color: Colors.orangeAccent),
                      ),
                    ),
                  ],
                ],
              ),
            ),

            // Tab Bar: Sections, Chapters, Versions & Amendments
            Container(
              color: Colors.white,
              child: TabBar(
                controller: _tabController,
                indicatorColor: AppColors.champagneGold,
                indicatorWeight: 3,
                labelColor: AppColors.primaryNavy,
                unselectedLabelColor: AppColors.textSecondary,
                labelStyle: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700),
                tabs: [
                  Tab(text: '${langCode == 'mr' ? "कलमे" : "Sections"} (${act.sections.length})'),
                  Tab(text: langCode == 'mr' ? 'प्रकरणे' : 'Chapters'),
                  Tab(text: langCode == 'mr' ? 'आवृत्ती व दुरुस्त्या' : 'Versions & Amendments'),
                ],
              ),
            ),

            // Tab View Content
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  // Tab 1: Sections
                  Column(
                    children: [
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 10, 16, 6),
                        child: TextField(
                          onChanged: (val) => setState(() => _sectionQuery = val),
                          decoration: InputDecoration(
                            hintText: langCode == 'mr'
                                ? 'या कायद्यातील कलमे शोधा (उदा. 103, Bail, FIR)...'
                                : 'Search sections (e.g. 103, murder, bail)...',
                            hintStyle: AppTypography.poppins(fontSize: 12, color: AppColors.textMuted),
                            prefixIcon: const Icon(Icons.search, size: 18, color: AppColors.primaryNavy),
                            filled: true,
                            fillColor: Colors.white,
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(10),
                              borderSide: const BorderSide(color: AppColors.borderGold),
                            ),
                            enabledBorder: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(10),
                              borderSide: const BorderSide(color: AppColors.borderGold),
                            ),
                            contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                          ),
                        ),
                      ),
                      Expanded(
                        child: filteredSections.isEmpty
                            ? Center(
                                child: Text(
                                  langCode == 'mr' ? 'कोणतेही कलम सापडले नाही' : 'No sections matched your query.',
                                  style: AppTypography.poppins(fontSize: 12, color: AppColors.textMuted),
                                ),
                              )
                            : ListView.separated(
                                padding: const EdgeInsets.fromLTRB(16, 6, 16, 30),
                                itemCount: filteredSections.length,
                                separatorBuilder: (_, __) => const SizedBox(height: 8),
                                itemBuilder: (context, index) {
                                  final sec = filteredSections[index];
                                  final punishment = sec.getPunishment(langCode);

                                  return LuxuryCard(
                                    onTap: () => context.push('/section-detail', extra: sec),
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
                                                sec.sectionNumber,
                                                style: AppTypography.poppins(
                                                  fontSize: 11.5,
                                                  fontWeight: FontWeight.w700,
                                                  color: AppColors.primaryNavy,
                                                ),
                                              ),
                                            ),
                                            const SizedBox(width: 8),
                                            Flexible(
                                              child: Text(
                                                sec.chapter,
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                                style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted),
                                              ),
                                            ),
                                          ],
                                        ),
                                        const SizedBox(height: 6),
                                        Text(
                                          sec.getTitle(langCode),
                                          style: AppTypography.poppins(
                                            fontSize: 13.5,
                                            fontWeight: FontWeight.w700,
                                            color: AppColors.primaryNavy,
                                            height: 1.3,
                                          ),
                                        ),
                                        const SizedBox(height: 4),
                                        Text(
                                          sec.getExplanation(langCode),
                                          maxLines: 2,
                                          overflow: TextOverflow.ellipsis,
                                          style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary, height: 1.35),
                                        ),
                                        if (punishment != null) ...[
                                          const SizedBox(height: 6),
                                          Row(
                                            children: [
                                              const Icon(Icons.gavel, size: 12, color: Colors.deepOrange),
                                              const SizedBox(width: 4),
                                              Expanded(
                                                child: Text(
                                                  punishment,
                                                  maxLines: 1,
                                                  overflow: TextOverflow.ellipsis,
                                                  style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w600, color: Colors.deepOrange),
                                                ),
                                              ),
                                            ],
                                          ),
                                        ],
                                      ],
                                    ),
                                  );
                                },
                              ),
                      ),
                    ],
                  ),

                  // Tab 2: Chapters & Structure
                  ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: act.chapters.isNotEmpty ? act.chapters.length : 1,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (context, idx) {
                      if (act.chapters.isEmpty) {
                        return Container(
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10)),
                          child: Text(
                            langCode == 'mr' ? 'प्रकरणांची माहिती उपलब्ध आहे' : 'Chapters structured under Bare Act.',
                            style: AppTypography.poppins(fontSize: 12),
                          ),
                        );
                      }
                      final ch = act.chapters[idx];
                      return Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: AppColors.borderGold),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.folder_open, size: 18, color: AppColors.primaryNavy),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                ch,
                                style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                              ),
                            ),
                          ],
                        ),
                      );
                    },
                  ),

                  // Tab 3: Versions & Amendments
                  ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.borderGold),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Current Registered Version: ${act.version}',
                              style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Enacted Date: ${act.enactmentDate} | Commenced: ${act.commencementDate}',
                              style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted),
                            ),
                            if (act.isRepealed) ...[
                              const SizedBox(height: 6),
                              Text(
                                'Repealed Date: ${act.repealedDate ?? "01/07/2024"} by ${act.repealedBy ?? "Parliament"}',
                                style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.deepOrange),
                              ),
                            ],
                            const Divider(height: 16),
                            Text(
                              'Official Gazette Reference: ${act.officialSource}',
                              style: AppTypography.poppins(fontSize: 11, color: AppColors.textSecondary),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Last Verified against Legislative Department: ${act.lastVerifiedDate}',
                              style: AppTypography.poppins(fontSize: 11, color: AppColors.statusSuccess, fontWeight: FontWeight.w600),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      if (act.versions.isNotEmpty) ...[
                        Text(
                          'Version History Audit',
                          style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                        ),
                        const SizedBox(height: 8),
                        ...act.versions.map((v) => Container(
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
                                      Text(
                                        v.versionNumber,
                                        style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                                      ),
                                      Text(
                                        'Effective: ${v.effectiveFrom}',
                                        style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    v.getChangeDescription(langCode),
                                    style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textPrimary),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    'Ref: ${v.gazetteNotificationRef}',
                                    style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted),
                                  ),
                                ],
                              ),
                            )),
                      ],
                    ],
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
