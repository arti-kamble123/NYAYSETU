import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/legal_news_model.dart';

class LegalGlossaryScreen extends StatefulWidget {
  const LegalGlossaryScreen({super.key});

  @override
  State<LegalGlossaryScreen> createState() => _LegalGlossaryScreenState();
}

class _LegalGlossaryScreenState extends State<LegalGlossaryScreen> {
  String _searchQuery = '';

  final List<LegalTermModel> _terms = [
    const LegalTermModel(
      termEn: 'Vakalatnama',
      termHi: 'वकालतनामा',
      termMr: 'वकिलीपत्र / वकालतनामा',
      simpleMeaning: 'A written document appointing an advocate to represent the client in court.',
      detailedExplanation:
          'A formal legal document authorizing an Advocate to appear, plead, and act on behalf of a litigant before a Court of Law under the Advocates Act, 1961.',
      example: 'Sunil signed a Vakalatnama empowering Adv. Rao to argue his summary suit in Bombay High Court.',
      relevantAct: 'Advocates Act, 1961 - Section 30 & CPC Order III Rule 4',
    ),
    const LegalTermModel(
      termEn: 'Bail (Anticipatory & Regular)',
      termHi: 'जमानत (अग्रिम एवं नियमित)',
      termMr: 'जामीन (अटकपूर्व व नियमित जामीन)',
      simpleMeaning: 'Temporary release of an accused person awaiting trial upon security deposit.',
      detailedExplanation:
          'Under BNSS, Anticipatory Bail (Sec 482) is sought prior to arrest when apprehension exists; Regular Bail is granted after arrest.',
      example: 'The Sessions Court granted interim anticipatory protection directing no coercive steps.',
      relevantAct: 'Bharatiya Nagarik Suraksha Sanhita, 2023 - Section 480 & 482',
    ),
    const LegalTermModel(
      termEn: 'Caveat Petition',
      termHi: 'कैविएट याचिका',
      termMr: 'कॅव्हिएट अर्ज',
      simpleMeaning: 'A formal warning to the court not to pass ex-parte orders without hearing the party.',
      detailedExplanation:
          'Under Section 148A of CPC, a person expecting an adverse legal proceeding can file a caveat requiring mandatory notice before any interim order is granted.',
      example: 'The developer filed a caveat to prevent an ex-parte stay order on the construction project.',
      relevantAct: 'Code of Civil Procedure, 1908 - Section 148A',
    ),
    const LegalTermModel(
      termEn: 'Cognizable Offence',
      termHi: 'संज्ञेय अपराध',
      termMr: 'दखलपात्र गुन्हा',
      simpleMeaning: 'A serious crime where police can arrest without warrant and must register an FIR.',
      detailedExplanation:
          'Offences classified in the First Schedule of BNSS (such as murder, robbery, rape) where police have statutory power to investigate without magistrate sanction.',
      example: 'Theft of property is a cognizable offence requiring immediate FIR registration under BNSS 173.',
      relevantAct: 'Bharatiya Nagarik Suraksha Sanhita, 2023 - Section 2(1)(g)',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final filtered = _terms.where((t) {
      final q = _searchQuery.toLowerCase();
      return q.isEmpty ||
          t.termEn.toLowerCase().contains(q) ||
          t.termHi.toLowerCase().contains(q) ||
          t.termMr.toLowerCase().contains(q) ||
          t.simpleMeaning.toLowerCase().contains(q);
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Legal Glossary (विधी शब्दकोश)'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: TextField(
                onChanged: (val) => setState(() => _searchQuery = val),
                decoration: const InputDecoration(
                  hintText: 'Search legal terms in English, Hindi, or Marathi...',
                  prefixIcon: Icon(Icons.search),
                ),
              ),
            ),
            Expanded(
              child: ListView.separated(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 40),
                itemCount: filtered.length,
                separatorBuilder: (_, __) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final item = filtered[index];
                  return LuxuryCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Wrap(
                          alignment: WrapAlignment.spaceBetween,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          spacing: 8,
                          runSpacing: 6,
                          children: [
                            Text(
                              item.termEn,
                              style: GoogleFonts.poppins(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: AppColors.champagneGold.withOpacity(0.15),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: Text(
                                '${item.termHi} • ${item.termMr}',
                                style: GoogleFonts.poppins(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.champagneGoldDark, height: 1.35),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          item.simpleMeaning,
                          style: GoogleFonts.poppins(fontSize: 13, fontWeight: FontWeight.w500, color: AppColors.textPrimary),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          item.detailedExplanation,
                          style: GoogleFonts.poppins(fontSize: 12, color: AppColors.textSecondary, height: 1.4),
                        ),
                        const Divider(height: 16, color: AppColors.dividerColor),
                        Text(
                          'Example: ${item.example}',
                          style: GoogleFonts.poppins(fontSize: 11.5, fontStyle: FontStyle.italic, color: AppColors.royalBlue),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          'Act: ${item.relevantAct}',
                          style: GoogleFonts.poppins(fontSize: 10.5, color: AppColors.textMuted),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
