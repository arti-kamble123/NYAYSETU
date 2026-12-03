import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';

class AdminDashboardPreviewScreen extends StatelessWidget {
  const AdminDashboardPreviewScreen({super.key});

  final List<Map<String, dynamic>> _adminModules = const [
    {'title': 'Legal Acts & Codes', 'count': '42 Acts Verified', 'icon': Icons.menu_book, 'color': AppColors.primaryNavy},
    {'title': 'Sections & Rules Engine', 'count': '4,890 Sections', 'icon': Icons.article, 'color': AppColors.royalBlue},
    {'title': 'Constitution Articles', 'count': '395 Articles (106 Amend)', 'icon': Icons.account_balance, 'color': AppColors.champagneGoldDark},
    {'title': 'Landmark Judgments (e-SCR)', 'count': '1,240 Rulings', 'icon': Icons.gavel, 'color': AppColors.primaryNavy},
    {'title': 'Enrolled Advocates KYC', 'count': '8,420 Verified', 'icon': Icons.verified_user, 'color': AppColors.statusSuccess},
    {'title': 'Litigants & Citizen Users', 'count': '64,120 Registered', 'icon': Icons.people, 'color': AppColors.statusInfo},
    {'title': 'Registered Court Cases', 'count': '18,940 CNR Tracked', 'icon': Icons.folder_shared, 'color': AppColors.royalBlue},
    {'title': 'Gross Platform Volume', 'count': '₹1.84 Cr YTD', 'icon': Icons.payments, 'color': AppColors.statusSuccess},
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Admin Ecosystem Architecture'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Admin Overview Banner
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
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            'NYAYSETU ADMIN CORE',
                            style: AppTypography.brandLatin(fontSize: 15, fontWeight: FontWeight.w800, color: AppColors.champagneGoldLight),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: AppColors.statusSuccess.withOpacity(0.2),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            'SYSTEM ACTIVE',
                            style: GoogleFonts.poppins(fontSize: 10, fontWeight: FontWeight.w700, color: Colors.green.shade300),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(
                      'Cross-Platform Content Management & Compliance Hub',
                      style: GoogleFonts.poppins(fontSize: 14, fontWeight: FontWeight.w600, color: Colors.white),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Enables designated legal editors, Bar Council verifiers, and administrators to publish gazetted amendments, verify advocate enrolments, and monitor court syncing without client app rebuilds.',
                      style: GoogleFonts.poppins(fontSize: 12, color: Colors.white70, height: 1.4),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              Text(
                'Platform Telemetry & Database Modules',
                style: GoogleFonts.poppins(fontSize: 14.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
              ),
              const SizedBox(height: 12),

              LayoutBuilder(
                builder: (context, constraints) {
                  final crossAxisCount = constraints.maxWidth > 550 ? 4 : 2;
                  return GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _adminModules.length,
                    gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: crossAxisCount,
                      crossAxisSpacing: 10,
                      mainAxisSpacing: 10,
                      childAspectRatio: 1.2,
                    ),
                    itemBuilder: (context, index) {
                      final mod = _adminModules[index];
                      return LuxuryCard(
                        padding: const EdgeInsets.all(12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(mod['icon'] as IconData, color: mod['color'] as Color, size: 22),
                            const SizedBox(height: 8),
                            Text(
                              mod['count'] as String,
                              style: GoogleFonts.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                            ),
                            Text(
                              mod['title'] as String,
                              style: GoogleFonts.poppins(fontSize: 11, color: AppColors.textSecondary),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ],
                        ),
                      );
                    },
                  );
                },
              ),
              const SizedBox(height: 20),

              // Content Moderation & Statutory Pipeline Card
              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.verified, color: AppColors.champagneGoldDark, size: 20),
                        const SizedBox(width: 8),
                        Text(
                          'Statutory Content Import & Audit Trail',
                          style: GoogleFonts.poppins(fontSize: 13.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      '• India Code XML Parser: Synchronizes official Central and State gazetted amendments.\n'
                      '• Four-Eyes Editorial Review: Every statutory section change requires approval by a verified Advocate reviewer before public rollout.\n'
                      '• Immutable Audit Log: Tracks timestamp, reviewer credentials, gazette notification number, and effective date for every legal entry.',
                      style: GoogleFonts.poppins(fontSize: 12, color: AppColors.textPrimary, height: 1.5),
                    ),
                    const SizedBox(height: 12),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppColors.primaryNavy,
                          padding: const EdgeInsets.symmetric(vertical: 10),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                        ),
                        icon: const Icon(Icons.settings_suggest, size: 18, color: Colors.white),
                        label: Text(
                          'Open Live Legal CMS & Update Engine →',
                          style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white),
                        ),
                        onPressed: () => context.push('/admin-cms'),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
