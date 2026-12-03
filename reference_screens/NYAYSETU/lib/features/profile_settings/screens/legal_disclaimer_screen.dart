import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/nyaysetu_emblem.dart';
import '../../../core/widgets/responsive_layout.dart';

class LegalDisclaimerScreen extends StatelessWidget {
  const LegalDisclaimerScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Legal Terms & Statutory Disclaimer'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              const NyaySetuEmblem(size: 70),
              const SizedBox(height: 16),
              Text(
                'NYAYSETU STATUTORY NOTICE',
                textAlign: TextAlign.center,
                style: AppTypography.brandLatin(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.primaryNavy),
              ),
              const SizedBox(height: 4),
              Text(
                'Pursuant to Advocates Act, 1961 & Bar Council of India Rules',
                style: GoogleFonts.poppins(fontSize: 11.5, color: AppColors.champagneGoldDark),
              ),
              const SizedBox(height: 20),

              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '1. Informational & Workflow Purpose Only',
                      style: GoogleFonts.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      AppConstants.legalDisclaimerText,
                      style: GoogleFonts.poppins(fontSize: 13, height: 1.6, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: 16),

                    Text(
                      '2. Bar Council of India Rule Compliance',
                      style: GoogleFonts.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'In accordance with Rule 36 of Bar Council of India Rules, this platform does not solicit work, advertise, or promote legal professionals. The advocate directory provides factual credentials, bar enrolment numbers, and verified areas of practice solely for the convenience of litigants seeking representation.',
                      style: GoogleFonts.poppins(fontSize: 13, height: 1.6, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: 16),

                    Text(
                      '3. Authenticity of Primary Statutory Sources',
                      style: GoogleFonts.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'All Bare Acts, Central Statutes, and Constitutional Articles rendered on NyaySetu are retrieved and cross-verified against official gazettes published on India Code (indiacode.nic.in) and the Legislative Department of the Ministry of Law and Justice. In the event of any typographical or interpretation ambiguity, the official printed Gazette of India shall prevail.',
                      style: GoogleFonts.poppins(fontSize: 13, height: 1.6, color: AppColors.textPrimary),
                    ),
                    const SizedBox(height: 16),

                    const VerifiedSourceBadge(
                      sourceName: 'Gazette of India • India Code • Supreme Court e-SCR',
                      date: 'Oct 2026',
                    ),
                  ],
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
