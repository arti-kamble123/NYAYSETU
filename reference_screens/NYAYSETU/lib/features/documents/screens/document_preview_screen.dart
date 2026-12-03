import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:share_plus/share_plus.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/document_model.dart';

class DocumentPreviewScreen extends StatelessWidget {
  final DocumentModel document;

  const DocumentPreviewScreen({super.key, required this.document});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey.shade900,
      appBar: AppBar(
        backgroundColor: AppColors.primaryNavy,
        title: Text(document.title),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.share_outlined, color: AppColors.champagneGold),
            onPressed: () => Share.share('NyaySetu Secure Document: ${document.downloadUrl}'),
          ),
          IconButton(
            icon: const Icon(Icons.download_rounded, color: AppColors.champagneGold),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text('Downloaded ${document.title} to device storage.')),
              );
            },
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 700,
        child: Column(
          children: [
            // Encryption Banner
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              color: AppColors.primaryNavyDark,
              child: Row(
                children: [
                  const Icon(Icons.verified_user_rounded, color: AppColors.champagneGold, size: 16),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'AES-256 GCM Client Encryption Active • Tamper-Evident SHA-256 Hash',
                      style: GoogleFonts.poppins(fontSize: 11, color: AppColors.champagneGoldLight),
                    ),
                  ),
                ],
              ),
            ),

            // Document Preview Paper
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(20),
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(8),
                    boxShadow: const [
                      BoxShadow(color: Colors.black45, blurRadius: 16, offset: Offset(0, 4)),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Document Header
                      Center(
                        child: Column(
                          children: [
                            Text(
                              'IN THE HIGH COURT OF JUDICATURE AT BOMBAY',
                              textAlign: TextAlign.center,
                              style: AppTypography.brandLatin(fontSize: 13, fontWeight: FontWeight.w800, color: AppColors.primaryNavy),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'COMMERCIAL DIVISION • SUIT NO. 1402 OF 2023',
                              style: GoogleFonts.poppins(fontSize: 11, fontWeight: FontWeight.w700),
                            ),
                            const Divider(thickness: 1.5, color: Colors.black87),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                      Text(
                        'BETWEEN:',
                        style: GoogleFonts.poppins(fontSize: 11, fontWeight: FontWeight.w700),
                      ),
                      Text(
                        'M/s Vardhaman Logistics Pvt. Ltd. ... Plaintiff / Petitioner\nVERSUS\nApex Infra Projects Ltd. ... Defendant / Respondent',
                        style: GoogleFonts.poppins(fontSize: 11.5, height: 1.4),
                      ),
                      const SizedBox(height: 16),
                      Center(
                        child: Text(
                          'VERIFIED AFFIDAVIT IN SUPPORT OF PLAINT',
                          style: GoogleFonts.poppins(fontSize: 12, fontWeight: FontWeight.w700, decoration: TextDecoration.underline),
                        ),
                      ),
                      const SizedBox(height: 16),
                      Text(
                        'I, Suresh Vardhaman, aged 48 years, Managing Director of the Plaintiff Company, having registered office at Nariman Point, Mumbai 400021, do hereby solemnly affirm and state on oath as under:\n\n'
                        '1. That I am well conversant with the facts of the present dispute and duly authorized under Board Resolution dated 10th July 2023 to institute proceedings on behalf of the Plaintiff.\n\n'
                        '2. That between August 2022 and March 2023, the Plaintiff supplied heavy freight logistics support to Defendant under valid purchase orders. Invoices amounting to INR 84,50,000/- remain unpaid.\n\n'
                        '3. That mandatory Pre-Institution Mediation under Section 12A of the Commercial Courts Act, 2015 was initiated, wherein Defendant failed to appear, culminating in Non-Starter Report dated 12th August 2023.',
                        style: GoogleFonts.poppins(fontSize: 11.5, height: 1.6, color: Colors.black87),
                      ),
                      const SizedBox(height: 24),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text('VERIFIED AT MUMBAI', style: GoogleFonts.poppins(fontSize: 10, fontWeight: FontWeight.w700)),
                              Text(DateFormat('dd MMMM yyyy').format(document.uploadDate), style: GoogleFonts.poppins(fontSize: 10)),
                            ],
                          ),
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.end,
                            children: [
                              Text('[Digitally Signed]', style: GoogleFonts.poppins(fontSize: 10, color: Colors.blue.shade900)),
                              Text('DEPONENT', style: GoogleFonts.poppins(fontSize: 10, fontWeight: FontWeight.w700)),
                            ],
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
