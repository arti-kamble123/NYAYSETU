import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/empty_state_view.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/judgment_model.dart';
import '../providers/judgment_provider.dart';

class JudgmentLibraryScreen extends ConsumerStatefulWidget {
  const JudgmentLibraryScreen({super.key});

  @override
  ConsumerState<JudgmentLibraryScreen> createState() => _JudgmentLibraryScreenState();
}

class _JudgmentLibraryScreenState extends ConsumerState<JudgmentLibraryScreen> {
  String _searchQuery = '';

  @override
  Widget build(BuildContext context) {
    final judgments = ref.watch(judgmentProvider);

    final filtered = judgments.where((j) {
      final q = _searchQuery.toLowerCase();
      return q.isEmpty ||
          j.caseName.toLowerCase().contains(q) ||
          j.citation.toLowerCase().contains(q) ||
          j.bench.toLowerCase().contains(q) ||
          j.relevantSections.any((s) => s.toLowerCase().contains(q));
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Judgments & Precedents (निवाडे)'),
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: TextField(
                onChanged: (val) => setState(() => _searchQuery = val),
                decoration: InputDecoration(
                  hintText: 'Search by Case Name, Citation (e.g. SCC), Act, or Bench...',
                  prefixIcon: const Icon(Icons.search, color: AppColors.primaryNavy),
                  suffixIcon: _searchQuery.isNotEmpty
                      ? IconButton(icon: const Icon(Icons.clear, size: 18), onPressed: () => setState(() => _searchQuery = ''))
                      : null,
                ),
              ),
            ),
            Expanded(
              child: filtered.isEmpty
                  ? const EmptyStateView(
                      title: 'No Judgments Found',
                      message: 'Search by landmark case name, Supreme Court citation, or section.',
                      icon: Icons.history_edu_rounded,
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(16, 0, 16, 40),
                      itemCount: filtered.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 12),
                      itemBuilder: (context, index) {
                        final j = filtered[index];
                        return _buildJudgmentCard(j);
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildJudgmentCard(JudgmentModel j) {
    return LuxuryCard(
      onTap: () => context.push('/judgment-detail', extra: j),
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
                    color: AppColors.champagneGold.withOpacity(0.18),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    j.citation,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.champagneGoldDark, height: 1.2),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Text(
                DateFormat('dd MMM yyyy').format(j.judgmentDate),
                style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted, height: 1.2),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            j.caseName,
            style: AppTypography.poppins(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.25),
          ),
          const SizedBox(height: 4),
          Text(
            j.court,
            style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w500, color: AppColors.royalBlue, height: 1.25),
          ),
          const SizedBox(height: 6),
          Text(
            j.summary,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.poppins(fontSize: 12.5, color: AppColors.textSecondary, height: 1.4),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              const Icon(Icons.gavel_rounded, size: 14, color: AppColors.champagneGoldDark),
              const SizedBox(width: 6),
              Expanded(
                child: Text(
                  'Sections: ${j.relevantSections.join(", ")}',
                  style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted, height: 1.2),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const Icon(Icons.arrow_forward_ios, size: 12, color: AppColors.textMuted),
            ],
          ),
        ],
      ),
    );
  }
}
