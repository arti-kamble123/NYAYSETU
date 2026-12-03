import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/lawyer_model.dart';

class LawyerProfileScreen extends StatelessWidget {
  final LawyerModel lawyer;

  const LawyerProfileScreen({super.key, required this.lawyer});

  void _callAdvocate(BuildContext context) async {
    final uri = Uri.parse('tel:${lawyer.contactPhone}');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Contact: ${lawyer.contactPhone}')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(lawyer.name),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: Colors.white,
          border: const Border(top: BorderSide(color: AppColors.borderGold, width: 0.8)),
          boxShadow: [
            BoxShadow(
              color: AppColors.primaryNavy.withOpacity(0.08),
              blurRadius: 10,
              offset: const Offset(0, -3),
            ),
          ],
        ),
        child: LayoutBuilder(
          builder: (context, constraints) {
            final isNarrow = constraints.maxWidth < 360;
            if (isNarrow) {
              return Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      onPressed: () => _callAdvocate(context),
                      icon: const Icon(Icons.call_rounded, size: 18),
                      label: const Text('Direct Call'),
                    ),
                  ),
                  const SizedBox(height: 8),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () => context.push('/book-consultation', extra: lawyer),
                      icon: const Icon(Icons.calendar_month_rounded, size: 18),
                      label: const Text('Book Consultation'),
                    ),
                  ),
                ],
              );
            }
            return Row(
              children: [
                Expanded(
                  flex: 3,
                  child: OutlinedButton.icon(
                    onPressed: () => _callAdvocate(context),
                    icon: const Icon(Icons.call_rounded, size: 18),
                    label: const FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Text('Direct Call'),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  flex: 4,
                  child: ElevatedButton.icon(
                    onPressed: () => context.push('/book-consultation', extra: lawyer),
                    icon: const Icon(Icons.calendar_month_rounded, size: 18),
                    label: const FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Text('Book Consultation'),
                    ),
                  ),
                ),
              ],
            );
          },
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Hero Profile Card
              LuxuryCard(
                child: Column(
                  children: [
                    Container(
                      width: 80,
                      height: 80,
                      decoration: BoxDecoration(
                        color: AppColors.primaryNavy,
                        shape: BoxShape.circle,
                        border: Border.all(color: AppColors.champagneGold, width: 2),
                      ),
                      child: const Center(
                        child: Icon(Icons.person, color: AppColors.champagneGold, size: 48),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      lawyer.name,
                      style: AppTypography.poppins(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: AppColors.primaryNavy,
                        height: 1.25,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const VerifiedSourceBadge(sourceName: 'Bar Council of India Verified'),
                    const SizedBox(height: 8),
                    Text(
                      'Enrolment No: ${lawyer.barRegistrationNumber}',
                      style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.champagneGoldDark, height: 1.2),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      lawyer.court,
                      textAlign: TextAlign.center,
                      style: AppTypography.poppins(fontSize: 13, color: AppColors.textSecondary, height: 1.3),
                    ),
                    const SizedBox(height: 14),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceAround,
                      children: [
                        _buildStatCol('Experience', '${lawyer.experienceYears} Years'),
                        _buildStatCol('Rating', '★ ${lawyer.rating}'),
                        _buildStatCol('Fee', '₹${lawyer.consultationFee.toInt()}'),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Practice Bio
              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Advocate Profile & Bio', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 14, color: AppColors.primaryNavy)),
                    const SizedBox(height: 8),
                    Text(lawyer.bio, style: AppTypography.poppins(fontSize: 13, color: AppColors.textSecondary, height: 1.5)),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Practice Areas
              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Core Legal Specializations', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 14, color: AppColors.primaryNavy)),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: lawyer.practiceAreas
                          .map((area) => Chip(
                                label: Text(area),
                                backgroundColor: AppColors.primaryNavy.withOpacity(0.08),
                                labelStyle: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
                                side: BorderSide.none,
                              ))
                          .toList(),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Languages Spoken
              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Languages (भाषा)', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 14, color: AppColors.primaryNavy)),
                    const SizedBox(height: 8),
                    Text(lawyer.languages.join(' • '), style: AppTypography.poppins(fontSize: 13, color: AppColors.textPrimary, height: 1.35)),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Landmark Matters
              if (lawyer.landmarkCases.isNotEmpty) ...[
                LuxuryCard(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Notable Landmark Matters', style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 14, color: AppColors.primaryNavy)),
                      const SizedBox(height: 8),
                      ...lawyer.landmarkCases.map((c) => Padding(
                            padding: const EdgeInsets.symmetric(vertical: 4),
                            child: Row(
                              children: [
                                const Icon(Icons.check_circle_outline, size: 16, color: AppColors.statusSuccess),
                                const SizedBox(width: 8),
                                Expanded(child: Text(c, style: AppTypography.poppins(fontSize: 12.5, color: AppColors.textPrimary, height: 1.3))),
                              ],
                            ),
                          )),
                    ],
                  ),
                ),
              ],
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStatCol(String label, String value) {
    return Column(
      children: [
        Text(value, style: AppTypography.poppins(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.primaryNavy)),
        const SizedBox(height: 2),
        Text(label, style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textMuted)),
      ],
    );
  }
}
