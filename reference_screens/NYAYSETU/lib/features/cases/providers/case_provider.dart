import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/case_model.dart';
import '../../../core/constants/app_constants.dart';

final caseProvider = StateNotifierProvider<CaseNotifier, List<CaseModel>>((ref) {
  return CaseNotifier();
});

class CaseNotifier extends StateNotifier<List<CaseModel>> {
  CaseNotifier() : super(_initialCases);

  static final List<CaseModel> _initialCases = [
    CaseModel(
      id: 'case-101',
      caseNumber: 'CS/1402/2023',
      cnrNumber: 'MHCC010048292023',
      caseType: 'Commercial Summary Suit',
      court: 'High Court of Judicature at Bombay (Commercial Division)',
      state: 'Maharashtra',
      district: 'Mumbai',
      clientName: 'M/s Vardhaman Logistics Pvt Ltd',
      clientContact: '+91 98202 88472',
      opponentName: 'Apex Infra Projects Ltd',
      opponentAdvocate: 'Adv. M. K. Kothari & Co.',
      advocateName: 'Adv. Rajeshwar Rao',
      filingDate: DateTime(2023, 8, 14),
      nextHearingDate: DateTime(2026, 12, 10),
      status: AppConstants.statusHearingScheduled,
      actsAndSections: [
        'Commercial Courts Act, 2015 - Sec 12A',
        'CPC, 1908 - Order XXXVII Rule 2',
        'Indian Contract Act, 1872 - Sec 73',
      ],
      description: 'Suit for recovery of unpaid invoices amounting to INR 84,50,000/- with pendente lite interest.',
      notes: 'Pre-institution mediation certificate received under Sec 12A. Summons for judgment pending.',
      documents: ['plaint_verified.pdf', 'commercial_invoices.pdf', 'mediation_failure_report.pdf'],
      timeline: [
        CaseTimelineEvent(
          id: 'ev-1',
          title: 'Plaint Filed & Numbered',
          description: 'Commercial suit lodged with registry; verified by Solemn Affirmation.',
          date: DateTime(2023, 8, 14),
          eventType: 'Filing',
        ),
        CaseTimelineEvent(
          id: 'ev-2',
          title: 'Writ of Summons Served',
          description: 'Defendants served through Court bailiff and speed post with acknowledgment.',
          date: DateTime(2023, 9, 28),
          eventType: 'Notice',
        ),
        CaseTimelineEvent(
          id: 'ev-3',
          title: 'Written Statement Disputed',
          description: 'Defendants failed to file Leave to Defend within prescribed limitation.',
          date: DateTime(2024, 2, 18),
          eventType: 'Order',
          judgeNotes: 'Hon\'ble Bench placed matter on board for ex-parte decree considerations.',
        ),
        CaseTimelineEvent(
          id: 'ev-4',
          title: 'Final Arguments Scheduled',
          description: 'Listed before Commercial Bench 4 for conclusive adjudication.',
          date: DateTime(2026, 12, 10),
          eventType: 'Hearing',
        ),
      ],
    ),
    CaseModel(
      id: 'case-102',
      caseNumber: 'CRA/892/2024',
      cnrNumber: 'MHMU020081292024',
      caseType: 'Criminal Revision Application',
      court: 'Sessions Court, Greater Mumbai',
      state: 'Maharashtra',
      district: 'Mumbai',
      clientName: 'Prashant K. Sawant',
      clientContact: '+91 97690 12044',
      opponentName: 'State of Maharashtra & Anr.',
      opponentAdvocate: 'Public Prosecutor (APP)',
      advocateName: 'Adv. Rajeshwar Rao',
      filingDate: DateTime(2024, 3, 20),
      nextHearingDate: DateTime(2026, 11, 28),
      status: AppConstants.statusPending,
      actsAndSections: [
        'Bharatiya Nagarik Suraksha Sanhita, 2023 - Sec 438',
        'Bharatiya Nyaya Sanhita, 2023 - Sec 316 (Criminal Breach of Trust)',
        'Bharatiya Sakshya Adhiniyam, 2023 - Sec 61',
      ],
      description: 'Revision against rejection of discharge application in alleged corporate accounting dispute.',
      notes: 'Investigating Officer to produce certified ledger statements and forensic audit report.',
      documents: ['fir_copy.pdf', 'chargesheet_extract.pdf', 'revision_memo.pdf'],
      timeline: [
        CaseTimelineEvent(
          id: 'ev-201',
          title: 'Revision Lodged',
          description: 'Filed under Section 438 of BNSS challenging Magistrate order.',
          date: DateTime(2024, 3, 20),
          eventType: 'Filing',
        ),
        CaseTimelineEvent(
          id: 'ev-202',
          title: 'Interim Protection Granted',
          description: 'No coercive steps directed till the production of certified case diary.',
          date: DateTime(2024, 5, 12),
          eventType: 'Order',
        ),
      ],
    ),
    CaseModel(
      id: 'case-103',
      caseNumber: 'CC/318/2023',
      cnrNumber: 'MHPU040019232023',
      caseType: 'Negotiable Instruments Matter',
      court: 'Metropolitan Magistrate Court, Special NI Court 12',
      state: 'Maharashtra',
      district: 'Pune',
      clientName: 'Deepak V. Mehta',
      clientContact: '+91 99201 44109',
      opponentName: 'Rameshwar Builders LLP',
      opponentAdvocate: 'Adv. S. S. Deshmukh',
      advocateName: 'Adv. Rajeshwar Rao',
      filingDate: DateTime(2023, 11, 5),
      nextHearingDate: DateTime(2026, 12, 4),
      status: AppConstants.statusHearingScheduled,
      actsAndSections: [
        'Negotiable Instruments Act, 1881 - Sec 138 & 141',
        'BNSS, 2023 - Sec 223 (Examination of Complainant)',
      ],
      description: 'Dishonour of cheque for INR 18,00,000/- drawn on HDFC Bank on grounds of funds insufficient.',
      notes: 'Statutory 15-day notice served with postal tracking proof. Verification recorded.',
      documents: ['cheque_return_memo.pdf', 'statutory_demand_notice.pdf', 'postal_track_report.pdf'],
      timeline: [
        CaseTimelineEvent(
          id: 'ev-301',
          title: 'Complaint Verification Recorded',
          description: 'Complainant affidavit tendered in lieu of examination-in-chief.',
          date: DateTime(2023, 11, 15),
          eventType: 'Hearing',
        ),
        CaseTimelineEvent(
          id: 'ev-302',
          title: 'Process Issued',
          description: 'Bailable warrant issued against accused upon default in appearance.',
          date: DateTime(2024, 1, 22),
          eventType: 'Order',
        ),
      ],
    ),
    CaseModel(
      id: 'case-104',
      caseNumber: 'WP/4921/2022',
      cnrNumber: 'DLHC010098412022',
      caseType: 'Constitutional Writ Petition (Civil)',
      court: 'High Court of Delhi',
      state: 'Delhi',
      district: 'New Delhi',
      clientName: 'Citizens Forum for Clean Air',
      clientContact: '+91 98110 99421',
      opponentName: 'Union of India & Central Pollution Control Board',
      opponentAdvocate: 'Solicitor General of India (UOI)',
      advocateName: 'Adv. Rajeshwar Rao',
      filingDate: DateTime(2022, 10, 10),
      nextHearingDate: null,
      status: AppConstants.statusJudgment,
      actsAndSections: [
        'Constitution of India - Article 21 & Article 226',
        'Air (Prevention and Control of Pollution) Act, 1981 - Sec 16',
      ],
      description: 'PIL seeking enforcement of zero-emission transit corridors across NCR.',
      notes: 'Disposed with detailed compliance directions issued to CPCB and State Governments.',
      documents: ['writ_petition_final.pdf', 'cpcb_compliance_report.pdf', 'final_judgment.pdf'],
      timeline: [
        CaseTimelineEvent(
          id: 'ev-401',
          title: 'Judgment Delivered',
          description: 'Court issued continuing mandamus and created oversight committee.',
          date: DateTime(2024, 4, 30),
          eventType: 'Judgment',
          judgeNotes: 'Directions to file bi-annual compliance audit report.',
        ),
      ],
    ),
  ];

  void addCase(CaseModel newCase) {
    state = [newCase, ...state];
  }

  void updateCase(CaseModel updatedCase) {
    state = [
      for (final c in state)
        if (c.id == updatedCase.id) updatedCase else c,
    ];
  }

  void deleteCase(String id) {
    state = state.where((c) => c.id != id).toList();
  }

  void addTimelineEvent(String caseId, CaseTimelineEvent event) {
    state = [
      for (final c in state)
        if (c.id == caseId)
          c.copyWith(timeline: [...c.timeline, event])
        else
          c,
    ];
  }
}
