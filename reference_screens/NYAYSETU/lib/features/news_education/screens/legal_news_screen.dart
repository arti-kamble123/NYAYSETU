import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_news_model.dart';

class LegalNewsScreen extends StatefulWidget {
  const LegalNewsScreen({super.key});

  @override
  State<LegalNewsScreen> createState() => _LegalNewsScreenState();
}

class _LegalNewsScreenState extends State<LegalNewsScreen> {
  final List<LegalNewsModel> _newsList = [
    LegalNewsModel(
      id: 'news-1',
      title: 'Supreme Court directs nationwide standardization of electronic evidence certificates under BSA 2023',
      summary:
          'A three-judge bench of the Supreme Court has framed guidelines for compliance with Section 61 of the Bharatiya Sakshya Adhiniyam, 2023, regarding digital forensics and hash values.',
      category: 'Supreme Court',
      publishedDate: DateTime.now().subtract(const Duration(hours: 6)),
      source: 'Supreme Court of India (Registry Press Release)',
      officialUrl: 'https://main.sci.gov.in',
    ),
    LegalNewsModel(
      id: 'news-2',
      title: 'Bombay High Court expands digital paperless benches to all 29 District Courts in Maharashtra',
      summary:
          'Under the eCourts Phase III mission, all commercial and civil filings will operate paperless with integrated barcode and QR code verification.',
      category: 'High Courts',
      publishedDate: DateTime.now().subtract(const Duration(days: 1)),
      source: 'High Court of Judicature at Bombay',
      officialUrl: 'https://bombayhighcourt.nic.in',
    ),
    LegalNewsModel(
      id: 'news-3',
      title: 'Law Commission issues consultation paper on simplifying pre-litigation commercial mediation',
      summary:
          'Proposed reforms to reduce pendency by mandating online mediation facilities across Tier 2 and Tier 3 cities under the Mediation Act, 2023.',
      category: 'Government',
      publishedDate: DateTime.now().subtract(const Duration(days: 3)),
      source: 'Department of Legal Affairs, Govt. of India',
      officialUrl: 'https://legalaffairs.gov.in',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Indian Legal News & Gazettes'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: ListView.separated(
          padding: const EdgeInsets.all(16),
          itemCount: _newsList.length,
          separatorBuilder: (_, __) => const SizedBox(height: 12),
          itemBuilder: (context, index) {
            final news = _newsList[index];
            return LuxuryCard(
              onTap: () async {
                final uri = Uri.parse(news.officialUrl);
                if (await canLaunchUrl(uri)) launchUrl(uri);
              },
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: AppColors.primaryNavy.withOpacity(0.08),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          news.category,
                          style: GoogleFonts.poppins(fontSize: 10.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                        ),
                      ),
                      Text(
                        DateFormat('dd MMM yyyy').format(news.publishedDate),
                        style: GoogleFonts.poppins(fontSize: 11, color: AppColors.textMuted),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    news.title,
                    style: GoogleFonts.poppins(fontSize: 14.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    news.summary,
                    style: GoogleFonts.poppins(fontSize: 12.5, color: AppColors.textSecondary, height: 1.4),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          'Source: ${news.source}',
                          style: GoogleFonts.poppins(fontSize: 10.5, fontStyle: FontStyle.italic, color: AppColors.champagneGoldDark),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      const SizedBox(width: 8),
                      const Icon(Icons.open_in_new, size: 14, color: AppColors.champagneGoldDark),
                    ],
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}
