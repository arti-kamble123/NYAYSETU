import 'dart:typed_data';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

class PdfService {
  PdfService._();

  /// Generates a formal Indian Legal Notice PDF
  static Future<Uint8List> generateLegalNoticePdf({
    required String noticeType,
    required String senderName,
    required String senderAddress,
    required String recipientName,
    required String recipientAddress,
    required String advocateName,
    required String barEnrollment,
    required String facts,
    required String claimAmount,
    required int curePeriodDays,
    required String date,
  }) async {
    final pdf = pw.Document();

    pdf.addPage(
      pw.Page(
        pageFormat: PdfPageFormat.a4,
        margin: const pw.EdgeInsets.all(36),
        build: (pw.Context context) {
          return pw.Column(
            crossAxisAlignment: pw.CrossAxisAlignment.start,
            children: [
              // Advocate Header / Letterhead
              pw.Container(
                alignment: pw.Alignment.center,
                padding: const pw.EdgeInsets.only(bottom: 12),
                decoration: const pw.BoxDecoration(
                  border: pw.Border(
                    bottom: pw.BorderSide(color: PdfColors.blue900, width: 2),
                  ),
                ),
                child: pw.Column(
                  children: [
                    pw.Text(
                      advocateName.toUpperCase(),
                      style: pw.TextStyle(
                        fontSize: 16,
                        fontWeight: pw.FontWeight.bold,
                        color: PdfColors.blue900,
                      ),
                    ),
                    pw.SizedBox(height: 3),
                    pw.Text(
                      'ADVOCATE • BAR COUNCIL ENROLLMENT NO: $barEnrollment',
                      style: const pw.TextStyle(fontSize: 9, color: PdfColors.grey700),
                    ),
                    pw.Text(
                      'HIGH COURT & SUBORDINATE COURTS OF INDIA',
                      style: const pw.TextStyle(fontSize: 8, color: PdfColors.grey600),
                    ),
                  ],
                ),
              ),

              pw.SizedBox(height: 16),
              // Dispatch mode & Date
              pw.Row(
                mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                children: [
                  pw.Text(
                    'BY SPEED POST A.D. / REGISTERED POST',
                    style: pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold, color: PdfColors.red800),
                  ),
                  pw.Text('Date: $date', style: const pw.TextStyle(fontSize: 10)),
                ],
              ),

              pw.SizedBox(height: 14),
              // Addressee
              pw.Text('TO,', style: pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold)),
              pw.Text(recipientName, style: pw.TextStyle(fontSize: 11, fontWeight: pw.FontWeight.bold)),
              pw.Text(recipientAddress, style: const pw.TextStyle(fontSize: 10)),

              pw.SizedBox(height: 14),
              // Subject
              pw.Container(
                width: double.infinity,
                padding: const pw.EdgeInsets.all(6),
                color: PdfColors.grey200,
                child: pw.Text(
                  'SUBJECT: LEGAL NOTICE UNDER INSTRUCTIONS OF MY CLIENT $senderName REGARDING $noticeType',
                  style: pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold),
                ),
              ),

              pw.SizedBox(height: 14),
              pw.Text('SIR / MADAM,', style: pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold)),
              pw.SizedBox(height: 8),

              pw.Text(
                'Under instructions and on behalf of my client $senderName, residing at $senderAddress (hereinafter referred to as "My Client"), I hereby serve upon you the present Legal Notice as follows:',
                style: const pw.TextStyle(fontSize: 10, lineSpacing: 1.4),
              ),

              pw.SizedBox(height: 8),
              pw.Text(
                '1. FACTUAL BACKGROUND:\n$facts',
                style: const pw.TextStyle(fontSize: 10, lineSpacing: 1.4),
              ),

              if (claimAmount.isNotEmpty && claimAmount != '0') ...[
                pw.SizedBox(height: 8),
                pw.Text(
                  '2. DEMAND & OUTSTANDING CLAIM:\nThat as on date, a sum of INR $claimAmount is legitimately due and payable by you to my client, which you have failed and neglected to pay despite repeated reminders.',
                  style: const pw.TextStyle(fontSize: 10, lineSpacing: 1.4),
                ),
              ],

              pw.SizedBox(height: 8),
              pw.Text(
                '3. FINAL REQUISITION:\nI hereby call upon you to comply with the requisitions of this notice and remit the said sum within $curePeriodDays days from receipt hereof, failing which my client has given me peremptory instructions to institute appropriate civil and/or criminal proceedings against you in the competent Court of Law entirely at your risk, cost, and consequences.',
                style: const pw.TextStyle(fontSize: 10, lineSpacing: 1.4),
              ),

              pw.Spacer(),

              // Sign-off
              pw.Row(
                mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                crossAxisAlignment: pw.CrossAxisAlignment.end,
                children: [
                  pw.Column(
                    crossAxisAlignment: pw.CrossAxisAlignment.start,
                    children: [
                      pw.Text('A copy of this notice is retained in my office', style: const pw.TextStyle(fontSize: 8, color: PdfColors.grey600)),
                      pw.Text('for record and further legal action.', style: const pw.TextStyle(fontSize: 8, color: PdfColors.grey600)),
                    ],
                  ),
                  pw.Column(
                    crossAxisAlignment: pw.CrossAxisAlignment.end,
                    children: [
                      pw.Text('Yours faithfully,', style: const pw.TextStyle(fontSize: 10)),
                      pw.SizedBox(height: 24),
                      pw.Text(advocateName, style: pw.TextStyle(fontSize: 10, fontWeight: pw.FontWeight.bold)),
                      pw.Text('Advocate for the Client', style: const pw.TextStyle(fontSize: 9)),
                    ],
                  ),
                ],
              ),

              pw.SizedBox(height: 12),
              // Statutory Disclaimers
              pw.Container(
                padding: const pw.EdgeInsets.all(6),
                decoration: pw.BoxDecoration(
                  border: pw.Border.all(color: PdfColors.grey400, width: 0.5),
                ),
                child: pw.Text(
                  'DISCLAIMER: Drafted via NYAYSETU Legal Technology Platform. Must be physically reviewed, signed, and served by an enrolled Advocate.',
                  style: const pw.TextStyle(fontSize: 7, color: PdfColors.grey700),
                  textAlign: pw.TextAlign.center,
                ),
              ),
            ],
          );
        },
      ),
    );

    return pdf.save();
  }

  /// Print or Export preview
  static Future<void> printOrSharePdf(Uint8List bytes, String filename) async {
    await Printing.layoutPdf(
      onLayout: (PdfPageFormat format) async => bytes,
      name: filename,
    );
  }
}
