import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import 'package:share_plus/share_plus.dart';
import 'package:uuid/uuid.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/services/pdf_service.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../../documents/models/document_model.dart';
import '../../documents/providers/document_provider.dart';
import '../models/legal_notice_model.dart';

class NoticePreviewScreen extends ConsumerWidget {
  final LegalNoticeModel notice;

  const NoticePreviewScreen({super.key, required this.notice});

  void _exportPdf(BuildContext context) async {
    try {
      final dateStr = DateFormat('dd/MM/yyyy').format(notice.createdDate);
      final pdfBytes = await PdfService.generateLegalNoticePdf(
        noticeType: notice.noticeType,
        senderName: notice.senderName,
        senderAddress: notice.senderAddress,
        recipientName: notice.recipientName,
        recipientAddress: notice.recipientAddress,
        advocateName: notice.advocateName,
        barEnrollment: notice.barEnrollment,
        facts: notice.facts,
        claimAmount: notice.claimAmount,
        curePeriodDays: notice.curePeriodDays,
        date: dateStr,
      );

      await PdfService.printOrSharePdf(pdfBytes, 'Legal_Notice_${notice.id}.pdf');
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Failed to generate PDF: $e')),
      );
    }
  }

  void _saveToVault(BuildContext context, WidgetRef ref) {
    final doc = DocumentModel(
      id: const Uuid().v4(),
      title: 'Notice - ${notice.noticeType} (${notice.recipientName}).pdf',
      category: 'Legal Notices',
      fileType: 'pdf',
      fileSizeBytes: 950000,
      uploadDate: DateTime.now(),
      isEncrypted: true,
      downloadUrl: 'https://vault.nyaysetu.in/secure/notice-${notice.id}.pdf',
    );

    ref.read(documentProvider.notifier).addDocument(doc);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Legal Notice saved to your secure encrypted Vault!'),
        backgroundColor: AppColors.statusSuccess,
      ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final dateStr = DateFormat('dd MMMM yyyy').format(notice.createdDate);

    return Scaffold(
      backgroundColor: Colors.grey.shade100,
      appBar: AppBar(
        title: const Text('Formal Legal Notice Draft'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.picture_as_pdf_rounded, color: AppColors.champagneGold),
            tooltip: 'Export PDF',
            onPressed: () => _exportPdf(context),
          ),
          IconButton(
            icon: const Icon(Icons.share_outlined, color: AppColors.champagneGold),
            tooltip: 'Share Draft',
            onPressed: () {
              Share.share('Draft Legal Notice under instructions of ${notice.senderName} to ${notice.recipientName}. Formally prepared via NYAYSETU Legal Platform.');
            },
          ),
        ],
      ),
      bottomNavigationBar: Container(
        padding: const EdgeInsets.all(16),
        decoration: const BoxDecoration(
          color: Colors.white,
          border: Border(top: BorderSide(color: AppColors.borderGold, width: 0.8)),
        ),
        child: Row(
          children: [
            Expanded(
              child: OutlinedButton.icon(
                onPressed: () => _saveToVault(context, ref),
                icon: const Icon(Icons.folder_special_rounded, size: 18),
                label: const Text('Save to Vault'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: ElevatedButton.icon(
                onPressed: () => _exportPdf(context),
                icon: const Icon(Icons.print_rounded, size: 18),
                label: const Text('Print / Export PDF'),
              ),
            ),
          ],
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 750,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              // Notice Document Sheet
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.grey.shade300),
                  boxShadow: [
                    BoxShadow(color: Colors.black.withOpacity(0.06), blurRadius: 14, offset: const Offset(0, 4)),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Letterhead
                    Center(
                      child: Column(
                        children: [
                          Text(
                            notice.advocateName.toUpperCase(),
                            style: AppTypography.poppins(
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                              color: AppColors.primaryNavy,
                              height: 1.3,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'ADVOCATE • BAR COUNCIL ENROLMENT NO: ${notice.barEnrollment}',
                            style: GoogleFonts.poppins(fontSize: 10, fontWeight: FontWeight.w600, color: AppColors.textSecondary),
                          ),
                          Text(
                            'HIGH COURT & SUBORDINATE COURTS OF INDIA',
                            style: GoogleFonts.poppins(fontSize: 9, color: AppColors.textMuted),
                          ),
                          const SizedBox(height: 10),
                          const Divider(thickness: 1.5, color: AppColors.primaryNavy),
                        ],
                      ),
                    ),
                    const SizedBox(height: 12),

                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'REGISTERED A.D. / SPEED POST',
                          style: GoogleFonts.poppins(fontSize: 10, fontWeight: FontWeight.w700, color: AppColors.statusError),
                        ),
                        Text('Date: $dateStr', style: GoogleFonts.poppins(fontSize: 11)),
                      ],
                    ),
                    const SizedBox(height: 14),

                    Text('TO,', style: GoogleFonts.poppins(fontSize: 11, fontWeight: FontWeight.w700)),
                    Text(notice.recipientName, style: GoogleFonts.poppins(fontSize: 12, fontWeight: FontWeight.w700)),
                    Text(notice.recipientAddress, style: GoogleFonts.poppins(fontSize: 11.5, color: Colors.black87)),
                    const SizedBox(height: 14),

                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(8),
                      color: Colors.grey.shade200,
                      child: Text(
                        'SUBJECT: LEGAL NOTICE UNDER INSTRUCTIONS OF MY CLIENT ${notice.senderName.toUpperCase()} REGARDING ${notice.noticeType.toUpperCase()}',
                        style: GoogleFonts.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                      ),
                    ),
                    const SizedBox(height: 14),

                    Text('SIR / MADAM,', style: GoogleFonts.poppins(fontSize: 11, fontWeight: FontWeight.w700)),
                    const SizedBox(height: 8),

                    Text(
                      'Under instructions and on behalf of my client ${notice.senderName}, residing at ${notice.senderAddress} (hereinafter referred to as "My Client"), I hereby serve upon you the present Legal Notice as follows:',
                      style: GoogleFonts.poppins(fontSize: 11.5, height: 1.5),
                    ),
                    const SizedBox(height: 10),

                    Text(
                      '1. STATEMENT OF FACTS:\n${notice.facts}',
                      style: GoogleFonts.poppins(fontSize: 11.5, height: 1.5),
                    ),
                    const SizedBox(height: 10),

                    if (notice.claimAmount.isNotEmpty && notice.claimAmount != '0') ...[
                      Text(
                        '2. OUTSTANDING MONETARY DEMAND:\nThat a liquidated sum of INR ${notice.claimAmount}/- is legitimately due and payable by you to my client on account of the aforesaid default, which you have failed and neglected to pay despite repeated requisitions.',
                        style: GoogleFonts.poppins(fontSize: 11.5, height: 1.5),
                      ),
                      const SizedBox(height: 10),
                    ],

                    Text(
                      '3. PEREMPTORY REQUISITION:\nI hereby call upon you to make the payment / comply with the aforesaid requisition within a period of ${notice.curePeriodDays} days from the date of receipt of this notice, failing which my client has given me peremptory instructions to initiate appropriate Civil and/or Criminal proceedings against you before the Court of competent jurisdiction, entirely at your risk, cost and consequences.',
                      style: GoogleFonts.poppins(fontSize: 11.5, height: 1.5),
                    ),
                    const SizedBox(height: 24),

                    Align(
                      alignment: Alignment.centerRight,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text('Yours faithfully,', style: GoogleFonts.poppins(fontSize: 11)),
                          const SizedBox(height: 24),
                          Text(notice.advocateName, style: GoogleFonts.poppins(fontSize: 12, fontWeight: FontWeight.w700)),
                          Text('Advocate for the Client', style: GoogleFonts.poppins(fontSize: 11, color: AppColors.textSecondary)),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),

                    const VerifiedSourceBadge(
                      sourceName: 'Statutory Template Verified under Indian Civil Practice & Procedure',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 30),
            ],
          ),
        ),
      ),
    );
  }
}
