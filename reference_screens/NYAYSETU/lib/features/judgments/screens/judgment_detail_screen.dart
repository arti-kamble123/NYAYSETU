import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/judgment_model.dart';

class JudgmentDetailScreen extends StatelessWidget {
  final JudgmentModel judgment;

  const JudgmentDetailScreen({super.key, required this.judgment});

  void _share() {
    Share.share('Landmark Precedent: ${judgment.caseName} [${judgment.citation}]\n\n'
        'Decision:\n${judgment.decision}\n\n'
        'Official Source: ${judgment.officialSource}\nVerified on NYAYSETU Legal Platform');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(judgment.citation),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_outlined, color: AppColors.champagneGold),
            onPressed: _share,
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header Card
              Container(
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  gradient: AppColors.navyGradient,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AppColors.champagneGold, width: 0.8),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.champagneGold.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        judgment.citation,
                        style: GoogleFonts.poppins(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.champagneGoldLight),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      judgment.caseName,
                      style: AppTypography.poppins(fontSize: 18, fontWeight: FontWeight.w700, color: Colors.white, height: 1.3),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      judgment.court,
                      style: GoogleFonts.poppins(fontSize: 13, color: AppColors.champagneGoldLight),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Decided on: ${DateFormat('dd MMMM yyyy').format(judgment.judgmentDate)}',
                      style: GoogleFonts.poppins(fontSize: 11.5, color: Colors.white70),
                    ),
                    const SizedBox(height: 10),
                    Text(
                      'Bench: ${judgment.bench}',
                      style: GoogleFonts.poppins(fontSize: 11.5, fontStyle: FontStyle.italic, color: Colors.white70),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Relevant Sections
              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Interpreted Statutes & Sections', style: GoogleFonts.poppins(fontWeight: FontWeight.w700, fontSize: 13.5)),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: judgment.relevantSections
                          .map((sec) => Chip(
                                label: Text(sec),
                                backgroundColor: AppColors.primaryNavy.withOpacity(0.08),
                                labelStyle: GoogleFonts.poppins(fontSize: 11.5, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                              ))
                          .toList(),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Issues Framed
              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Legal Issues Framed by Court', style: GoogleFonts.poppins(fontWeight: FontWeight.w700, fontSize: 13.5)),
                    const SizedBox(height: 8),
                    ...judgment.issues.map((issue) => Padding(
                          padding: const EdgeInsets.only(bottom: 6),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text('• ', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                              Expanded(child: Text(issue, style: GoogleFonts.poppins(fontSize: 13, color: AppColors.textPrimary))),
                            ],
                          ),
                        )),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Decision / Ratio Decidendi
              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Decision & Ratio Decidendi', style: GoogleFonts.poppins(fontWeight: FontWeight.w700, fontSize: 13.5, color: AppColors.primaryNavy)),
                    const SizedBox(height: 8),
                    Text(judgment.decision, style: GoogleFonts.poppins(fontSize: 13.5, height: 1.5, color: AppColors.textPrimary)),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Source
              InkWell(
                onTap: () async {
                  final uri = Uri.parse(judgment.sourceUrl);
                  if (await canLaunchUrl(uri)) launchUrl(uri);
                },
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.champagneGold.withOpacity(0.4)),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.account_balance, color: AppColors.primaryNavy, size: 20),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          'Official Repository: ${judgment.officialSource}',
                          style: GoogleFonts.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                        ),
                      ),
                      const Icon(Icons.open_in_new, size: 16, color: AppColors.champagneGoldDark),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}
