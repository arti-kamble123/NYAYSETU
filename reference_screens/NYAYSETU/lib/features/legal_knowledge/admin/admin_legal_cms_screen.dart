import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:uuid/uuid.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_act_model.dart';
import '../providers/legal_knowledge_provider.dart';

class AdminLegalCmsScreen extends ConsumerStatefulWidget {
  const AdminLegalCmsScreen({super.key});

  @override
  ConsumerState<AdminLegalCmsScreen> createState() => _AdminLegalCmsScreenState();
}

class _AdminLegalCmsScreenState extends ConsumerState<AdminLegalCmsScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  String _activeFilter = 'ALL'; // 'ALL', 'CENTRAL', 'STATE', 'CURRENT', 'HISTORICAL', 'REPEALED', 'NEEDS_REVIEW'
  String _selectedActForSections = 'act-bns';

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _showAddActDialog() {
    final titleEnController = TextEditingController();
    final titleHiController = TextEditingController();
    final titleMrController = TextEditingController();
    final actNumberController = TextEditingController();
    final yearController = TextEditingController(text: '2024');
    final ministryController = TextEditingController(text: 'Ministry of Law and Justice');
    final categoryController = TextEditingController(text: 'Criminal Law');
    final sourceUrlController = TextEditingController(text: 'https://www.indiacode.nic.in');
    final summaryController = TextEditingController();
    LegalJurisdiction jurisdiction = LegalJurisdiction.central;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) => AlertDialog(
          title: Text(
            'Add New Statute / Act (India Code)',
            style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
          ),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: titleEnController,
                  decoration: const InputDecoration(labelText: 'Act Name (English) *'),
                ),
                TextField(
                  controller: titleHiController,
                  decoration: const InputDecoration(labelText: 'Act Name (Hindi)'),
                ),
                TextField(
                  controller: titleMrController,
                  decoration: const InputDecoration(labelText: 'Act Name (Marathi)'),
                ),
                TextField(
                  controller: actNumberController,
                  decoration: const InputDecoration(labelText: 'Act Number (e.g. Act No. 48 of 2024) *'),
                ),
                TextField(
                  controller: categoryController,
                  decoration: const InputDecoration(labelText: 'Category (from 42 Categories)'),
                ),
                TextField(
                  controller: ministryController,
                  decoration: const InputDecoration(labelText: 'Ministry / Department'),
                ),
                DropdownButtonFormField<LegalJurisdiction>(
                  value: jurisdiction,
                  items: const [
                    DropdownMenuItem(value: LegalJurisdiction.central, child: Text('Central Act')),
                    DropdownMenuItem(value: LegalJurisdiction.state, child: Text('State Act')),
                  ],
                  onChanged: (val) {
                    if (val != null) setModalState(() => jurisdiction = val);
                  },
                  decoration: const InputDecoration(labelText: 'Jurisdiction'),
                ),
                TextField(
                  controller: sourceUrlController,
                  decoration: const InputDecoration(labelText: 'Official Source URL (India Code) *'),
                ),
                TextField(
                  controller: summaryController,
                  maxLines: 2,
                  decoration: const InputDecoration(labelText: 'Summary / Preamble Purpose'),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.primaryNavy),
              onPressed: () {
                if (titleEnController.text.trim().isEmpty || actNumberController.text.trim().isEmpty) {
                  return;
                }

                final newAct = LegalActModel(
                  id: 'act-${const Uuid().v4().substring(0, 8)}',
                  actNameEn: titleEnController.text.trim(),
                  actNameHi: titleHiController.text.trim().isNotEmpty ? titleHiController.text.trim() : titleEnController.text.trim(),
                  actNameMr: titleMrController.text.trim().isNotEmpty ? titleMrController.text.trim() : titleEnController.text.trim(),
                  shortTitleEn: titleEnController.text.trim(),
                  shortTitleHi: titleHiController.text.trim().isNotEmpty ? titleHiController.text.trim() : titleEnController.text.trim(),
                  shortTitleMr: titleMrController.text.trim().isNotEmpty ? titleMrController.text.trim() : titleEnController.text.trim(),
                  actNumber: actNumberController.text.trim(),
                  year: yearController.text.trim(),
                  ministry: ministryController.text.trim(),
                  category: categoryController.text.trim(),
                  jurisdiction: jurisdiction,
                  enactmentDate: '01/01/2024',
                  commencementDate: '01/07/2024',
                  status: LegalStatus.current,
                  summaryEn: summaryController.text.trim().isNotEmpty ? summaryController.text.trim() : 'Enacted statute.',
                  summaryHi: 'संसदीय अधिनियम।',
                  summaryMr: 'अधिकृत संमत कायदा.',
                  sourceUrl: sourceUrlController.text.trim(),
                  officialSource: 'India Code Official Portal',
                  lastVerifiedDate: DateTime.now().toString().split(' ')[0],
                  verificationStatus: VerificationStatus.verified,
                );

                ref.read(legalKnowledgeProvider.notifier).addAct(newAct, updatedBy: 'Admin Legal Registrar');
                Navigator.pop(ctx);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Act successfully published to Live Knowledge Database!'), backgroundColor: AppColors.statusSuccess),
                );
              },
              child: const Text('Publish Act', style: TextStyle(color: Colors.white)),
            ),
          ],
        ),
      ),
    );
  }

  void _showAddSectionDialog(String actId) {
    final secNumController = TextEditingController(text: 'Section ');
    final titleEnController = TextEditingController();
    final titleHiController = TextEditingController();
    final titleMrController = TextEditingController();
    final chapterController = TextEditingController(text: 'General Provisions');
    final officialTextController = TextEditingController();
    final explanationController = TextEditingController();
    final punishmentController = TextEditingController();
    BailableStatus bailable = BailableStatus.bailable;
    CognizableStatus cognizable = CognizableStatus.cognizable;
    CompoundableStatus compoundable = CompoundableStatus.compoundable;

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (context, setModalState) => AlertDialog(
          title: Text(
            'Add Section to Act',
            style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
          ),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(controller: secNumController, decoration: const InputDecoration(labelText: 'Section Number *')),
                TextField(controller: titleEnController, decoration: const InputDecoration(labelText: 'Section Title (English) *')),
                TextField(controller: titleHiController, decoration: const InputDecoration(labelText: 'Section Title (Hindi)')),
                TextField(controller: titleMrController, decoration: const InputDecoration(labelText: 'Section Title (Marathi)')),
                TextField(controller: chapterController, decoration: const InputDecoration(labelText: 'Chapter')),
                TextField(controller: officialTextController, maxLines: 3, decoration: const InputDecoration(labelText: 'Official Bare Act Text *')),
                TextField(controller: explanationController, maxLines: 2, decoration: const InputDecoration(labelText: 'Simplified Citizen Explanation *')),
                TextField(controller: punishmentController, decoration: const InputDecoration(labelText: 'Punishment (if applicable)')),
                DropdownButtonFormField<BailableStatus>(
                  value: bailable,
                  items: const [
                    DropdownMenuItem(value: BailableStatus.bailable, child: Text('Bailable')),
                    DropdownMenuItem(value: BailableStatus.nonBailable, child: Text('Non-Bailable')),
                    DropdownMenuItem(value: BailableStatus.notApplicable, child: Text('N/A')),
                  ],
                  onChanged: (val) {
                    if (val != null) setModalState(() => bailable = val);
                  },
                  decoration: const InputDecoration(labelText: 'Bail Status'),
                ),
                DropdownButtonFormField<CognizableStatus>(
                  value: cognizable,
                  items: const [
                    DropdownMenuItem(value: CognizableStatus.cognizable, child: Text('Cognizable')),
                    DropdownMenuItem(value: CognizableStatus.nonCognizable, child: Text('Non-Cognizable')),
                    DropdownMenuItem(value: CognizableStatus.notApplicable, child: Text('N/A')),
                  ],
                  onChanged: (val) {
                    if (val != null) setModalState(() => cognizable = val);
                  },
                  decoration: const InputDecoration(labelText: 'Cognizable Status'),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
            ElevatedButton(
              style: ElevatedButton.styleFrom(backgroundColor: AppColors.primaryNavy),
              onPressed: () {
                if (secNumController.text.trim().isEmpty || titleEnController.text.trim().isEmpty) return;

                final newSec = LegalSectionModel(
                  id: 'sec-${const Uuid().v4().substring(0, 8)}',
                  actId: actId,
                  sectionNumber: secNumController.text.trim(),
                  sectionTitleEn: titleEnController.text.trim(),
                  sectionTitleHi: titleHiController.text.trim().isNotEmpty ? titleHiController.text.trim() : titleEnController.text.trim(),
                  sectionTitleMr: titleMrController.text.trim().isNotEmpty ? titleMrController.text.trim() : titleEnController.text.trim(),
                  chapter: chapterController.text.trim(),
                  officialTextEn: officialTextController.text.trim(),
                  officialTextHi: '',
                  officialTextMr: '',
                  simpleExplanationEn: explanationController.text.trim(),
                  simpleExplanationHi: '',
                  simpleExplanationMr: '',
                  punishmentEn: punishmentController.text.trim().isNotEmpty ? punishmentController.text.trim() : null,
                  bailableStatus: bailable,
                  cognizableStatus: cognizable,
                  compoundableStatus: compoundable,
                  effectiveDate: '01/07/2024',
                  source: 'India Code Official Statutory Gazette',
                  sourceUrl: 'https://www.indiacode.nic.in',
                  lastVerifiedDate: DateTime.now().toString().split(' ')[0],
                  verificationStatus: VerificationStatus.verified,
                );

                ref.read(legalKnowledgeProvider.notifier).addSection(actId, newSec, updatedBy: 'Admin Legal Registrar');
                Navigator.pop(ctx);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Section provision published successfully!'), backgroundColor: AppColors.statusSuccess),
                );
              },
              child: const Text('Add Section', style: TextStyle(color: Colors.white)),
            ),
          ],
        ),
      ),
    );
  }

  void _showMarkRepealedDialog(LegalActModel act) {
    final repealedByController = TextEditingController(text: 'Bharatiya Nyaya Sanhita, 2023');
    final repealedDateController = TextEditingController(text: '01/07/2024');

    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          'Mark Law as Repealed (Version Control)',
          style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: Colors.deepOrange),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Act: ${act.titleEn}', style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600)),
            const SizedBox(height: 10),
            TextField(controller: repealedByController, decoration: const InputDecoration(labelText: 'Repealed by Act / Notification *')),
            TextField(controller: repealedDateController, decoration: const InputDecoration(labelText: 'Effective Repeal Date *')),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.deepOrange),
            onPressed: () {
              ref.read(legalKnowledgeProvider.notifier).markActRepealed(
                    act.id,
                    repealedByAct: repealedByController.text.trim(),
                    repealedDate: repealedDateController.text.trim(),
                    updatedBy: 'Chief Legislative Officer',
                  );
              Navigator.pop(ctx);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Law marked as Repealed with audit version history.'), backgroundColor: Colors.deepOrange),
              );
            },
            child: const Text('Confirm Repeal', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final acts = ref.watch(legalKnowledgeProvider);
    final articles = ref.watch(constitutionArticlesProvider);
    final judgments = ref.watch(landmarkJudgmentsProvider);
    final auditLogs = ref.watch(legalAuditLogsProvider);

    // Compute Dashboard Statistics
    final totalActs = acts.length;
    final totalSections = acts.fold<int>(0, (sum, a) => sum + a.sections.length);
    final totalArticles = articles.length;
    final totalJudgments = judgments.length;
    final stateLawsCount = acts.where((a) => a.jurisdiction == LegalJurisdiction.state).length;
    final repealedCount = acts.where((a) => a.isRepealed).length;
    final pendingCount = acts.where((a) => a.verificationStatus == VerificationStatus.needsReview).length;

    // Filter acts based on selected filter
    final filteredActs = acts.where((a) {
      if (_activeFilter == 'CENTRAL') return a.jurisdiction == LegalJurisdiction.central && !a.isRepealed;
      if (_activeFilter == 'STATE') return a.jurisdiction == LegalJurisdiction.state;
      if (_activeFilter == 'CURRENT') return !a.isRepealed;
      if (_activeFilter == 'HISTORICAL' || _activeFilter == 'REPEALED') return a.isRepealed;
      if (_activeFilter == 'NEEDS_REVIEW') return a.verificationStatus == VerificationStatus.needsReview;
      return true;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Legal Database Management CMS'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline, color: AppColors.champagneGold),
            tooltip: 'Add Act',
            onPressed: _showAddActDialog,
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 900,
        child: Column(
          children: [
            // Admin Dashboard Statistics Cards
            Container(
              padding: const EdgeInsets.all(14),
              color: Colors.white,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'LEGAL CORPUS LIVE DASHBOARD',
                        style: AppTypography.brandLatin(fontSize: 12, fontWeight: FontWeight.w800, color: AppColors.primaryNavy, letterSpacing: 0.6),
                      ),
                      Text('Dynamic Update Engine', style: AppTypography.poppins(fontSize: 10.5, color: AppColors.statusSuccess, fontWeight: FontWeight.w700)),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      _buildMetricCard('$totalActs', 'Total Acts', Icons.menu_book, AppColors.primaryNavy),
                      const SizedBox(width: 8),
                      _buildMetricCard('$totalSections', 'Sections', Icons.article, AppColors.royalBlue),
                      const SizedBox(width: 8),
                      _buildMetricCard('$totalArticles', 'Articles', Icons.account_balance, AppColors.champagneGoldDark),
                      const SizedBox(width: 8),
                      _buildMetricCard('$totalJudgments', 'Judgments', Icons.gavel, Colors.teal),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      _buildMetricCard('$stateLawsCount', 'State Laws', Icons.map, Colors.indigo),
                      const SizedBox(width: 8),
                      _buildMetricCard('${auditLogs.length}', 'Audit Logs', Icons.history, AppColors.royalBlue),
                      const SizedBox(width: 8),
                      _buildMetricCard('$pendingCount', 'Needs Review', Icons.pending_actions, Colors.amber.shade900),
                      const SizedBox(width: 8),
                      _buildMetricCard('$repealedCount', 'Repealed', Icons.remove_circle_outline, Colors.deepOrange),
                    ],
                  ),
                ],
              ),
            ),

            // Tab Bar: Acts, Sections, Rules, Audit Trail
            Container(
              color: Colors.white,
              child: TabBar(
                controller: _tabController,
                isScrollable: true,
                tabAlignment: TabAlignment.start,
                labelColor: AppColors.primaryNavy,
                unselectedLabelColor: AppColors.textSecondary,
                indicatorColor: AppColors.champagneGold,
                indicatorWeight: 3,
                labelStyle: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700),
                tabs: const [
                  Tab(text: 'Acts & Statutes'),
                  Tab(text: 'Sections & Provisions'),
                  Tab(text: 'Rules & Notifications'),
                  Tab(text: 'Audit Trail & Verification'),
                ],
              ),
            ),

            // Tab View
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  // Tab 1: Acts Manager
                  Column(
                    children: [
                      // Filter Bar
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        child: Row(
                          children: [
                            _buildFilterPill('ALL', 'All (${acts.length})'),
                            _buildFilterPill('CENTRAL', 'Central'),
                            _buildFilterPill('STATE', 'State ($stateLawsCount)'),
                            _buildFilterPill('CURRENT', 'Current In Force'),
                            _buildFilterPill('HISTORICAL', 'Historical ($repealedCount)'),
                            _buildFilterPill('NEEDS_REVIEW', 'Needs Review ($pendingCount)'),
                          ],
                        ),
                      ),
                      Expanded(
                        child: ListView.separated(
                          padding: const EdgeInsets.all(16),
                          itemCount: filteredActs.length,
                          separatorBuilder: (_, __) => const SizedBox(height: 10),
                          itemBuilder: (context, idx) {
                            final act = filteredActs[idx];
                            return _buildActManagementCard(act);
                          },
                        ),
                      ),
                    ],
                  ),

                  // Tab 2: Sections Manager
                  Column(
                    children: [
                      // Select Act Dropdown
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        color: Colors.white,
                        child: DropdownButtonFormField<String>(
                          value: _selectedActForSections,
                          decoration: const InputDecoration(labelText: 'Select Act to manage sections'),
                          items: acts
                              .map((a) => DropdownMenuItem(
                                    value: a.id,
                                    child: Text(
                                      '${a.shortTitleEn} (${a.sections.length} sec)',
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: AppTypography.poppins(fontSize: 12),
                                    ),
                                  ))
                              .toList(),
                          onChanged: (val) {
                            if (val != null) setState(() => _selectedActForSections = val);
                          },
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text('Sections Directory', style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy)),
                            ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(backgroundColor: AppColors.primaryNavy, padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6)),
                              icon: const Icon(Icons.add, size: 16, color: Colors.white),
                              label: const Text('Add Section', style: TextStyle(fontSize: 11, color: Colors.white)),
                              onPressed: () => _showAddSectionDialog(_selectedActForSections),
                            ),
                          ],
                        ),
                      ),
                      Expanded(
                        child: _buildSectionsListForAct(_selectedActForSections),
                      ),
                    ],
                  ),

                  // Tab 3: Rules & Notifications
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
                            Text('Central & State Legal Notifications Engine', style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy)),
                            const SizedBox(height: 4),
                            Text('Sync official statutory S.O. and G.S.R. notifications directly from egazette.gov.in', style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted)),
                            const SizedBox(height: 12),
                            ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(backgroundColor: AppColors.royalBlue),
                              icon: const Icon(Icons.upload_file, size: 16, color: Colors.white),
                              label: const Text('Add Gazette Notification Ref', style: TextStyle(color: Colors.white)),
                              onPressed: () {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(content: Text('Notification sync connected to Legislative Department endpoint.')),
                                );
                              },
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      _buildNotificationItem('MHA Notification S.O. 850(E)', 'Ministry of Home Affairs', 'Commencement of BNS, BNSS, BSA from 1 July 2024', '23/02/2024'),
                      _buildNotificationItem('MeitY Notification G.S.R. 139(E)', 'Ministry of Electronics & IT', 'Information Technology (Intermediary Guidelines) Rules 2021', '25/02/2021'),
                      _buildNotificationItem('Consumer Protection Rules G.S.R. 462(E)', 'Department of Consumer Affairs', 'Consumer Protection (E-Commerce) Rules 2020', '23/07/2020'),
                    ],
                  ),

                  // Tab 4: Audit Trail
                  ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: auditLogs.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (context, idx) {
                      final log = auditLogs[idx];
                      return Container(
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
                                    color: log.action == 'REPEAL' ? Colors.deepOrange.withValues(alpha: 0.1) : AppColors.primaryNavy.withValues(alpha: 0.1),
                                    borderRadius: BorderRadius.circular(4),
                                  ),
                                  child: Text(
                                    '${log.action} • ${log.entityType}',
                                    style: AppTypography.poppins(fontSize: 10, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                                  ),
                                ),
                                Text(
                                  log.updatedAt.toString().split('.')[0],
                                  style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text(log.entityTitle, style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy)),
                            const SizedBox(height: 2),
                            Text(log.changeDescription, style: AppTypography.poppins(fontSize: 11, color: AppColors.textPrimary)),
                            const SizedBox(height: 6),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('By: ${log.updatedBy}', style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted)),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                  decoration: BoxDecoration(color: AppColors.statusSuccess.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(4)),
                                  child: Text(log.reviewStatus, style: AppTypography.poppins(fontSize: 9.5, fontWeight: FontWeight.w700, color: AppColors.statusSuccess)),
                                ),
                              ],
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricCard(String value, String label, IconData icon, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.08),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Column(
          children: [
            Icon(icon, size: 16, color: color),
            const SizedBox(height: 2),
            Text(value, style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w800, color: color)),
            Text(label, style: AppTypography.poppins(fontSize: 9, color: AppColors.textMuted), maxLines: 1, overflow: TextOverflow.ellipsis),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterPill(String filterKey, String label) {
    final isSelected = _activeFilter == filterKey;
    return Padding(
      padding: const EdgeInsets.only(right: 6),
      child: FilterChip(
        selected: isSelected,
        label: Text(label),
        labelStyle: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w600, color: isSelected ? Colors.white : AppColors.primaryNavy),
        selectedColor: AppColors.primaryNavy,
        backgroundColor: Colors.white,
        side: const BorderSide(color: AppColors.borderGold),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        onSelected: (_) => setState(() => _activeFilter = filterKey),
      ),
    );
  }

  Widget _buildActManagementCard(LegalActModel act) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: act.isRepealed ? Colors.deepOrange : AppColors.borderGold),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  act.titleEn,
                  style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(
                  color: act.isRepealed ? Colors.deepOrange.withValues(alpha: 0.15) : AppColors.statusSuccess.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  act.isRepealed ? 'Repealed' : 'Verified',
                  style: AppTypography.poppins(
                    fontSize: 9.5,
                    fontWeight: FontWeight.w700,
                    color: act.isRepealed ? Colors.deepOrange : AppColors.statusSuccess,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 2),
          Text('${act.actNumber} • ${act.category} • ${act.sections.length} Sections', style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted)),
          const SizedBox(height: 6),
          Row(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              if (!act.isRepealed)
                TextButton(
                  onPressed: () => _showMarkRepealedDialog(act),
                  child: const Text('Mark Repealed', style: TextStyle(color: Colors.deepOrange, fontSize: 11)),
                ),
              TextButton(
                onPressed: () {
                  ref.read(legalKnowledgeProvider.notifier).verifyContent(act.id, verifiedBy: 'Chief Registrar');
                  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Content verified!')));
                },
                child: const Text('Verify & Approve', style: TextStyle(color: AppColors.statusSuccess, fontSize: 11)),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildSectionsListForAct(String actId) {
    final acts = ref.watch(legalKnowledgeProvider);
    final act = acts.firstWhere((a) => a.id == actId, orElse: () => acts.first);

    if (act.sections.isEmpty) {
      return Center(
        child: Text('No sections configured yet for ${act.shortTitleEn}.', style: AppTypography.poppins(fontSize: 12, color: AppColors.textMuted)),
      );
    }

    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: act.sections.length,
      separatorBuilder: (_, __) => const SizedBox(height: 8),
      itemBuilder: (context, idx) {
        final sec = act.sections[idx];
        return Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10), border: Border.all(color: AppColors.borderGold)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(sec.sectionNumber, style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primaryNavy)),
                  Text('Ver: ${sec.version}', style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted)),
                ],
              ),
              const SizedBox(height: 4),
              Text(sec.titleEn, style: AppTypography.poppins(fontSize: 12.5, fontWeight: FontWeight.w600, color: AppColors.primaryNavy)),
              const SizedBox(height: 2),
              Text(sec.simpleExplanationEn, maxLines: 2, overflow: TextOverflow.ellipsis, style: AppTypography.poppins(fontSize: 11, color: AppColors.textSecondary)),
            ],
          ),
        );
      },
    );
  }

  Widget _buildNotificationItem(String number, String authority, String title, String date) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(10), border: Border.all(color: AppColors.borderGold)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(number, style: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy)),
              Text(date, style: AppTypography.poppins(fontSize: 10.5, color: AppColors.textMuted)),
            ],
          ),
          const SizedBox(height: 2),
          Text(authority, style: AppTypography.poppins(fontSize: 10.5, color: AppColors.royalBlue)),
          const SizedBox(height: 4),
          Text(title, style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textPrimary)),
        ],
      ),
    );
  }
}
