import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';

class LegalEducationScreen extends StatelessWidget {
  const LegalEducationScreen({super.key});

  final List<Map<String, dynamic>> _courses = const [
    {
      'title': 'Citizen Fundamental Rights & Remedies',
      'titleMr': 'नागरिकांचे मूलभूत हक्क व घटनात्मक उपाय',
      'level': 'Beginner',
      'duration': '4 Modules • 45 Mins',
      'desc': 'Understand Articles 14, 19, 21, and how to approach the High Court or Supreme Court through Writs under Article 32 & 226.',
      'icon': Icons.account_balance,
    },
    {
      'title': 'New Criminal Laws 2024 (BNS, BNSS & BSA)',
      'titleMr': 'नवीन फौजदारी कायदे २०२४',
      'level': 'Intermediate',
      'duration': '6 Modules • 1.5 Hours',
      'desc': 'Clear comparison of IPC to BNS, mandatory zero FIR rules, digital forensics under BSA, and bail timelines.',
      'icon': Icons.gavel,
    },
    {
      'title': 'Right to Information (RTI) Masterclass',
      'titleMr': 'माहिती अधिकार (RTI) परिपूर्ण मार्गदर्शन',
      'level': 'Citizen Practical',
      'duration': '3 Modules • 30 Mins',
      'desc': 'Drafting effective Section 6 applications, first appeals, timelines, and exemptions under Section 8 of the RTI Act.',
      'icon': Icons.description,
    },
    {
      'title': 'Women & Child Safety Legal Protections',
      'titleMr': 'महिला व बाल सुरक्षा कायदेविषयक तरतुदी',
      'level': 'Essential',
      'duration': '5 Modules • 50 Mins',
      'desc': 'Protection of Women from Domestic Violence Act (PWDVA), POCSO guidelines, zero FIR, and 24x7 legal aid helplines.',
      'icon': Icons.shield,
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Legal Literacy & Education (विधी साक्षरता)'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Banner Card with Glossary button
              LuxuryCard(
                backgroundColor: AppColors.primaryNavy,
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: AppColors.champagneGold.withOpacity(0.2),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.menu_book_rounded, color: AppColors.champagneGold, size: 30),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Legal Terms Glossary',
                            style: AppTypography.poppins(fontSize: 15, fontWeight: FontWeight.w700, color: Colors.white),
                          ),
                          Text(
                            'Decode complex legal terms in Marathi, Hindi & English',
                            style: AppTypography.poppins(fontSize: 11.5, color: AppColors.champagneGoldLight),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton(
                      onPressed: () => context.push('/legal-glossary'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.champagneGold,
                        foregroundColor: AppColors.primaryNavy,
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                      ),
                      child: const Text('Explore'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              Text(
                'Self-Paced Legal Literacy Courses',
                style: AppTypography.poppins(fontSize: 15, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
              ),
              const SizedBox(height: 12),

              ..._courses.map((course) => Padding(
                    padding: const EdgeInsets.only(bottom: 12),
                    child: LuxuryCard(
                      onTap: () {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Opening module: ${course["title"]}')),
                        );
                      },
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.all(10),
                                decoration: BoxDecoration(
                                  color: AppColors.primaryNavy.withOpacity(0.08),
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: Icon(course['icon'] as IconData, color: AppColors.primaryNavy, size: 22),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      course['title'] as String,
                                      style: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                                    ),
                                    Text(
                                      course['titleMr'] as String,
                                      style: AppTypography.poppins(fontSize: 11.5, color: AppColors.champagneGoldDark, height: 1.3),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Text(
                            course['desc'] as String,
                            style: AppTypography.poppins(fontSize: 12, color: AppColors.textSecondary, height: 1.4),
                          ),
                          const SizedBox(height: 10),
                          Wrap(
                            alignment: WrapAlignment.spaceBetween,
                            crossAxisAlignment: WrapCrossAlignment.center,
                            spacing: 8,
                            runSpacing: 6,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: AppColors.champagneGold.withOpacity(0.12),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Text(
                                  '${course["level"]} • ${course["duration"]}',
                                  style: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w600, color: AppColors.champagneGoldDark),
                                ),
                              ),
                              Text(
                                'Start Free Course →',
                                style: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w700, color: AppColors.royalBlue),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  )),
            ],
          ),
        ),
      ),
    );
  }
}
