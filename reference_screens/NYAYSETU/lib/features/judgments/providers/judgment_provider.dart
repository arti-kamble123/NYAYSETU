import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/judgment_model.dart';

final judgmentProvider = StateNotifierProvider<JudgmentNotifier, List<JudgmentModel>>((ref) {
  return JudgmentNotifier();
});

class JudgmentNotifier extends StateNotifier<List<JudgmentModel>> {
  JudgmentNotifier() : super(_initialJudgments);

  static final List<JudgmentModel> _initialJudgments = [
    JudgmentModel(
      id: 'jdg-1',
      caseName: 'Lalita Kumari v. Govt. of U.P. & Ors.',
      citation: '(2014) 2 SCC 1',
      court: 'Supreme Court of India (Constitution Bench)',
      bench: 'CJI P. Sathasivam, B.S. Chauhan, Ranjana Desai, Ranjan Gogoi, S.A. Bobde, JJ.',
      judgmentDate: DateTime(2013, 11, 12),
      summary:
          'Landmark Constitution Bench judgment mandating that registration of an FIR is compulsory if the information discloses commission of a cognizable offence.',
      issues: [
        'Whether a police officer is bound to register an FIR upon receiving information relating to commission of cognizable offence?',
        'Whether preliminary inquiry is permissible before FIR registration?',
      ],
      decision:
          'Held: Registration of FIR is mandatory under Section 154 of CrPC (now Section 173 BNSS) if the information discloses commission of a cognizable offence, and no preliminary inquiry is permissible in such cases.',
      relevantSections: ['BNSS 2023 Sec 173', 'CrPC 1973 Sec 154', 'Constitution Article 21'],
      officialSource: 'Supreme Court of India Judgments Repository (e-SCR)',
      sourceUrl: 'https://main.sci.gov.in',
    ),
    JudgmentModel(
      id: 'jdg-2',
      caseName: 'Justice K.S. Puttaswamy (Retd.) v. Union of India',
      citation: '(2017) 10 SCC 1',
      court: 'Supreme Court of India (9-Judge Constitution Bench)',
      bench: 'CJI J.S. Khehar, J. Chelameswar, S.A. Bobde, R.K. Agrawal, R.F. Nariman, A.M. Sapre, D.Y. Chandrachud, S.K. Kaul, S. Abdul Nazeer, JJ.',
      judgmentDate: DateTime(2017, 8, 24),
      summary:
          'Unanimous 9-Judge Bench ruling holding that Right to Privacy is a Fundamental Right guaranteed under Article 21 and Part III of the Constitution of India.',
      issues: [
        'Whether there is a Fundamental Right to Privacy under the Constitution of India?',
        'Whether M.P. Sharma (1954) and Kharak Singh (1962) correctly laid down the law?',
      ],
      decision:
          'Held: Right to privacy is an intrinsic part of the right to life and personal liberty under Article 21 and as a part of the freedoms guaranteed by Part III of the Constitution.',
      relevantSections: ['Constitution Article 21', 'Constitution Article 14', 'Constitution Article 19'],
      officialSource: 'Supreme Court of India Official Repository',
      sourceUrl: 'https://main.sci.gov.in',
    ),
    JudgmentModel(
      id: 'jdg-3',
      caseName: 'Arnesh Kumar v. State of Bihar',
      citation: '(2014) 8 SCC 273',
      court: 'Supreme Court of India',
      bench: 'Chandramauli Kumar Prasad, Pinaki Chandra Ghose, JJ.',
      judgmentDate: DateTime(2014, 7, 2),
      summary:
          'Guidelines to prevent mechanical and unnecessary arrests in offences punishable with imprisonment up to seven years, particularly in matrimonial disputes.',
      issues: [
        'Whether police officers should arrest accused persons mechanically upon lodging of FIR?',
        'Mandatory compliance with Section 41 CrPC (now Section 35 BNSS).',
      ],
      decision:
          'Held: No automatic arrest shall be made in offences where punishment is up to 7 years without satisfying checklist requirements under Section 41 CrPC and recording objective reasons.',
      relevantSections: ['BNSS 2023 Sec 35', 'BNS 2023 Sec 85 & 86', 'CrPC 1973 Sec 41'],
      officialSource: 'Supreme Court of India e-SCR Portal',
      sourceUrl: 'https://main.sci.gov.in',
    ),
  ];
}
