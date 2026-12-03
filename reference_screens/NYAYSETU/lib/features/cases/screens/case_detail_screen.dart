import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:share_plus/share_plus.dart';
import 'package:uuid/uuid.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/services/ecourts_service.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/case_model.dart';
import '../providers/case_provider.dart';

class CaseDetailScreen extends ConsumerStatefulWidget {
  final CaseModel initialCase;

  const CaseDetailScreen({super.key, required this.initialCase});

  @override
  ConsumerState<CaseDetailScreen> createState() => _CaseDetailScreenState();
}

class _CaseDetailScreenState extends ConsumerState<CaseDetailScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;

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

  void _shareCaseDetails(CaseModel c) {
    final text = 'NYAYSETU Case Details:\n'
        'Case No: ${c.caseNumber}\n'
        'CNR: ${c.cnrNumber}\n'
        'Matter: ${c.clientName} v. ${c.opponentName}\n'
        'Court: ${c.court}\n'
        'Status: ${c.status}\n'
        'Next Hearing: ${c.nextHearingDate != null ? DateFormat('dd MMM yyyy').format(c.nextHearingDate!) : "N/A"}\n'
        'Verified on NyaySetu Legal Platform';
    Share.share(text, subject: 'Case Details: ${c.caseNumber}');
  }

  void _showAddTimelineDialog(BuildContext context, CaseModel c) {
    final titleController = TextEditingController();
    final descController = TextEditingController();
    String eventType = 'Hearing';

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: Text('Add Timeline Event', style: GoogleFonts.poppins(fontWeight: FontWeight.w700)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: titleController,
                decoration: const InputDecoration(labelText: 'Event Title (e.g. Evidence Tendered)'),
              ),
              const SizedBox(height: 12),
              DropdownButtonFormField<String>(
                value: eventType,
                decoration: const InputDecoration(labelText: 'Type'),
                items: ['Hearing', 'Order', 'Filing', 'Notice', 'Evidence', 'Judgment']
                    .map((t) => DropdownMenuItem(value: t, child: Text(t)))
                    .toList(),
                onChanged: (val) => setDialogState(() => eventType = val!),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: descController,
                maxLines: 2,
                decoration: const InputDecoration(labelText: 'Proceedings / Bench Observation'),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                if (titleController.text.trim().isEmpty) return;
                final newEvent = CaseTimelineEvent(
                  id: const Uuid().v4(),
                  title: titleController.text.trim(),
                  description: descController.text.trim(),
                  date: DateTime.now(),
                  eventType: eventType,
                );
                ref.read(caseProvider.notifier).addTimelineEvent(c.id, newEvent);
                Navigator.pop(ctx);
              },
              child: const Text('Add Event'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final allCases = ref.watch(caseProvider);
    final c = allCases.firstWhere(
      (item) => item.id == widget.initialCase.id,
      orElse: () => widget.initialCase,
    );

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(c.caseNumber),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_outlined, color: AppColors.champagneGold, size: 20),
            tooltip: 'Share Case Summary',
            onPressed: () => _shareCaseDetails(c),
          ),
          IconButton(
            icon: const Icon(Icons.edit_outlined, color: AppColors.champagneGold, size: 20),
            tooltip: 'Edit Case',
            onPressed: () => context.push('/edit-case', extra: c),
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            // Header Card
            Container(
              margin: const EdgeInsets.fromLTRB(16, 16, 16, 8),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: AppColors.navyGradient,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppColors.champagneGold, width: 0.8),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.primaryNavy.withOpacity(0.2),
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
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppColors.champagneGold.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: AppColors.champagneGold.withOpacity(0.5)),
                        ),
                        child: Text(
                          c.status.toUpperCase(),
                          style: GoogleFonts.poppins(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: AppColors.champagneGoldLight,
                          ),
                        ),
                      ),
                      InkWell(
                        onTap: () => ECourtsService.openOfficialPortal(cnr: c.cnrNumber),
                        child: Row(
                          children: [
                            const Icon(Icons.open_in_new, size: 13, color: AppColors.champagneGoldLight),
                            const SizedBox(width: 4),
                            Text(
                              'eCourts Portal',
                              style: GoogleFonts.poppins(
                                fontSize: 11.5,
                                fontWeight: FontWeight.w600,
                                color: AppColors.champagneGoldLight,
                                decoration: TextDecoration.underline,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(
                    '${c.clientName} v. ${c.opponentName}',
                    style: GoogleFonts.poppins(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'CNR: ${c.cnrNumber}',
                    style: GoogleFonts.poppins(
                      fontSize: 12,
                      fontWeight: FontWeight.w500,
                      color: AppColors.champagneGoldLight,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    c.court,
                    style: GoogleFonts.poppins(
                      fontSize: 12,
                      color: Colors.white70,
                    ),
                  ),
                ],
              ),
            ),

            // Tab Bar
            TabBar(
              controller: _tabController,
              labelColor: AppColors.primaryNavy,
              unselectedLabelColor: AppColors.textSecondary,
              indicatorColor: AppColors.champagneGold,
              indicatorWeight: 3,
              labelStyle: GoogleFonts.poppins(fontSize: 13, fontWeight: FontWeight.w600),
              tabs: const [
                Tab(text: 'Overview'),
                Tab(text: 'Timeline'),
                Tab(text: 'Acts / Law'),
                Tab(text: 'Documents'),
              ],
            ),

            // Tab Views
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  _buildOverviewTab(c),
                  _buildTimelineTab(c),
                  _buildActsTab(c),
                  _buildDocumentsTab(c),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOverviewTab(CaseModel c) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          LuxuryCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildDataRow('Case Type', c.caseType),
                _buildDataRow('Filing Date', DateFormat('dd MMMM yyyy').format(c.filingDate)),
                _buildDataRow(
                  'Next Hearing',
                  c.nextHearingDate != null
                      ? DateFormat('dd MMMM yyyy').format(c.nextHearingDate!)
                      : 'Not Scheduled',
                  highlight: true,
                ),
                _buildDataRow('Petitioner / Client', '${c.clientName} (${c.clientContact})'),
                _buildDataRow('Respondent / Opponent', c.opponentName),
                _buildDataRow('Opponent Advocate', c.opponentAdvocate.isNotEmpty ? c.opponentAdvocate : 'N/A'),
                _buildDataRow('Jurisdiction', '${c.district}, ${c.state}'),
              ],
            ),
          ),
          const SizedBox(height: 12),
          if (c.description.isNotEmpty)
            LuxuryCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Matter Summary & Relief',
                    style: GoogleFonts.poppins(fontWeight: FontWeight.w700, fontSize: 13, color: AppColors.primaryNavy),
                  ),
                  const SizedBox(height: 6),
                  Text(c.description, style: GoogleFonts.poppins(fontSize: 13, color: AppColors.textSecondary, height: 1.4)),
                ],
              ),
            ),
          const SizedBox(height: 12),
          if (c.notes.isNotEmpty)
            LuxuryCard(
              backgroundColor: AppColors.champagneGold.withOpacity(0.06),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.lock_rounded, size: 14, color: AppColors.champagneGoldDark),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          'Advocate Strategy & Notes (Confidential)',
                          style: GoogleFonts.poppins(fontWeight: FontWeight.w700, fontSize: 13, color: AppColors.champagneGoldDark),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(c.notes, style: GoogleFonts.poppins(fontSize: 13, color: AppColors.textPrimary, height: 1.4)),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildTimelineTab(CaseModel c) {
    final sortedTimeline = [...c.timeline]..sort((a, b) => b.date.compareTo(a.date));

    return Scaffold(
      backgroundColor: Colors.transparent,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showAddTimelineDialog(context, c),
        backgroundColor: AppColors.primaryNavy,
        icon: const Icon(Icons.add, color: AppColors.champagneGold, size: 18),
        label: Text('Add Event', style: GoogleFonts.poppins(color: Colors.white, fontSize: 12)),
      ),
      body: sortedTimeline.isEmpty
          ? Center(
              child: Text(
                'No timeline events logged yet.',
                style: GoogleFonts.poppins(color: AppColors.textMuted),
              ),
            )
          : ListView.builder(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 80),
              itemCount: sortedTimeline.length,
              itemBuilder: (context, index) {
                final ev = sortedTimeline[index];
                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Column(
                      children: [
                        Container(
                          width: 14,
                          height: 14,
                          decoration: const BoxDecoration(
                            shape: BoxShape.circle,
                            color: AppColors.champagneGold,
                          ),
                        ),
                        if (index < sortedTimeline.length - 1)
                          Container(
                            width: 2,
                            height: 70,
                            color: AppColors.champagneGold.withOpacity(0.4),
                          ),
                      ],
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 16),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: AppColors.borderLight),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Expanded(
                                  child: Text(
                                    ev.title,
                                    style: GoogleFonts.poppins(
                                      fontSize: 13.5,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.primaryNavy,
                                    ),
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  DateFormat('dd MMM yyyy').format(ev.date),
                                  style: GoogleFonts.poppins(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w500,
                                    color: AppColors.textMuted,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text(
                              ev.description,
                              style: GoogleFonts.poppins(fontSize: 12, color: AppColors.textSecondary),
                            ),
                            if (ev.judgeNotes != null) ...[
                              const SizedBox(height: 4),
                              Text(
                                'Note: ${ev.judgeNotes}',
                                style: GoogleFonts.poppins(
                                  fontSize: 11,
                                  fontStyle: FontStyle.italic,
                                  color: AppColors.champagneGoldDark,
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  ],
                );
              },
            ),
    );
  }

  Widget _buildActsTab(CaseModel c) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: c.actsAndSections.length,
      separatorBuilder: (_, __) => const SizedBox(height: 10),
      itemBuilder: (context, index) {
        final act = c.actsAndSections[index];
        return LuxuryCard(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppColors.primaryNavy.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Icon(Icons.menu_book_rounded, size: 20, color: AppColors.primaryNavy),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Text(
                  act,
                  style: GoogleFonts.poppins(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primaryNavy,
                  ),
                ),
              ),
              const Icon(Icons.arrow_forward_ios, size: 12, color: AppColors.textMuted),
            ],
          ),
        );
      },
    );
  }

  Widget _buildDocumentsTab(CaseModel c) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: c.documents.length,
      separatorBuilder: (_, __) => const SizedBox(height: 10),
      itemBuilder: (context, index) {
        final doc = c.documents[index];
        return LuxuryCard(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              const Icon(Icons.picture_as_pdf_rounded, color: AppColors.statusError, size: 24),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      doc,
                      style: GoogleFonts.poppins(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                    ),
                    Text(
                      'Encrypted • Verified Court Document',
                      style: GoogleFonts.poppins(fontSize: 11, color: AppColors.textMuted),
                    ),
                  ],
                ),
              ),
              IconButton(
                icon: const Icon(Icons.download_rounded, size: 20, color: AppColors.primaryNavy),
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Downloading $doc securely...')),
                  );
                },
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildDataRow(String label, String value, {bool highlight = false}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            flex: 2,
            child: Text(
              label,
              style: GoogleFonts.poppins(fontSize: 12, color: AppColors.textMuted),
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            flex: 3,
            child: Text(
              value,
              style: GoogleFonts.poppins(
                fontSize: 13,
                fontWeight: highlight ? FontWeight.w700 : FontWeight.w600,
                color: highlight ? AppColors.statusError : AppColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
