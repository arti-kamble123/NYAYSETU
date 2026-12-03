class TemporalApplicabilityResult {
  final DateTime incidentDate;
  final bool isNewCriminalLawApplicable; // on or after 1 July 2024
  final String substantiveLawName; // BNS 2023 or IPC 1860
  final String proceduralLawName; // BNSS 2023 or CrPC 1973
  final String evidenceLawName; // BSA 2023 or IEA 1872
  final String statusLabelEn;
  final String statusLabelHi;
  final String statusLabelMr;
  final String constitutionalPrincipleEn;
  final String constitutionalPrincipleHi;
  final String constitutionalPrincipleMr;
  final List<SectionTransitionPair> transitions;

  const TemporalApplicabilityResult({
    required this.incidentDate,
    required this.isNewCriminalLawApplicable,
    required this.substantiveLawName,
    required this.proceduralLawName,
    required this.evidenceLawName,
    required this.statusLabelEn,
    required this.statusLabelHi,
    required this.statusLabelMr,
    required this.constitutionalPrincipleEn,
    required this.constitutionalPrincipleHi,
    required this.constitutionalPrincipleMr,
    required this.transitions,
  });
}

class SectionTransitionPair {
  final String oldProvision; // e.g. "Section 302 IPC"
  final String newProvision; // e.g. "Section 103 BNS"
  final String subjectEn;
  final String subjectHi;
  final String subjectMr;
  final String notes;

  const SectionTransitionPair({
    required this.oldProvision,
    required this.newProvision,
    required this.subjectEn,
    required this.subjectHi,
    required this.subjectMr,
    required this.notes,
  });
}

class LegalTemporalEngine {
  /// Commencement date of New Criminal Laws (BNS, BNSS, BSA): 1 July 2024
  static final DateTime newLawsCommencementDate = DateTime(2024, 7, 1);

  /// Determine statutory applicability for any incident date
  static TemporalApplicabilityResult evaluateIncidentDate(DateTime incidentDate) {
    final isNew = incidentDate.isAfter(newLawsCommencementDate.subtract(const Duration(seconds: 1)));

    if (isNew) {
      return TemporalApplicabilityResult(
        incidentDate: incidentDate,
        isNewCriminalLawApplicable: true,
        substantiveLawName: 'Bharatiya Nyaya Sanhita, 2023 (BNS)',
        proceduralLawName: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)',
        evidenceLawName: 'Bharatiya Sakshya Adhiniyam, 2023 (BSA)',
        statusLabelEn: 'CURRENT CRIMINAL LAW APPLIES (BNS / BNSS / BSA)',
        statusLabelHi: 'वर्तमान आपराधिक कानून लागू (बीएनएस / बीएनएसएस / बीएसए)',
        statusLabelMr: 'सध्याचा नवा फौजदारी कायदा लागू (BNS / BNSS / BSA)',
        constitutionalPrincipleEn:
            'Incidents occurring on or after 1 July 2024 fall strictly under the new criminal statutes enacted by Parliament of India. FIRs, trials, and electronic evidence certificates must cite BNS, BNSS, and BSA.',
        constitutionalPrincipleHi:
            '1 जुलाई 2024 को या उसके बाद घटी घटनाओं पर अनिवार्य रूप से नए कानून लागू होंगे। एफआईआर, आरोप पत्र और अदालत में बहस बीएनएस, बीएनएसएस और बीएसए के तहत होगी।',
        constitutionalPrincipleMr:
            '१ जुलै २०२४ रोजी किंवा त्यानंतर घडलेल्या कोणत्याही घटनेसाठी नवा फौजदारी कायदा (BNS/BNSS/BSA) लागू आहे. पोलीस तक्रार व खटला नव्या कलमान्वयेच चालवला जाईल.',
        transitions: _keyTransitions,
      );
    } else {
      return TemporalApplicabilityResult(
        incidentDate: incidentDate,
        isNewCriminalLawApplicable: false,
        substantiveLawName: 'Indian Penal Code, 1860 (IPC) [HISTORICAL]',
        proceduralLawName: 'Code of Criminal Procedure, 1973 (CrPC) [HISTORICAL]',
        evidenceLawName: 'Indian Evidence Act, 1872 (IEA) [HISTORICAL]',
        statusLabelEn: 'HISTORICAL LAW APPLIES (IPC 1860 / CrPC 1973 / IEA 1872)',
        statusLabelHi: 'ऐतिहासिक कानून लागू (आईपीसी 1860 / सीआरपीसी 1973)',
        statusLabelMr: 'ऐतिहासिक जुना कायदा लागू (IPC १८६० / CrPC १९७३)',
        constitutionalPrincipleEn:
            'CONSTITUTIONAL SAFEGUARD (Article 20(1)): Under Article 20(1) of the Constitution of India, no person can be convicted of any offence except for violation of a law in force at the time of the commission of the act. Therefore, offences committed on or before 30 June 2024 MUST be charged and prosecuted under the Indian Penal Code, 1860, not BNS 2023.',
        constitutionalPrincipleHi:
            'संवैधानिक संरक्षण (अनुच्छेद 20(1)): संविधान का अनुच्छेद 20(1) भूतलक्षी प्रभाव वाले दंड कानून (Ex-post facto laws) पर रोक लगाता है। अतः 30 जून 2024 तक किए गए अपराधों पर भारतीय दंड संहिता 1860 ही लागू रहेगी, नया बीएनएस नहीं।',
        constitutionalPrincipleMr:
            'घटनात्मक संरक्षण (कलम २०(१)): संविधानाच्या कलम २०(१) नुसार गुन्हा घडला त्या दिवशी अमलात असलेल्या कायद्यानुसारच शिक्षा दिली जाऊ शकते. त्यामुळे ३० जून २०२४ पूर्वीच्या गुन्ह्यांवर केवळ जुने IPC १८६० व CrPC १९७३ च लागू राहील.',
        transitions: _keyTransitions,
      );
    }
  }

  static const List<SectionTransitionPair> _keyTransitions = [
    SectionTransitionPair(
      oldProvision: 'IPC Section 302',
      newProvision: 'BNS Section 103',
      subjectEn: 'Punishment for Murder',
      subjectHi: 'हत्या के लिए दंड',
      subjectMr: 'हत्येसाठी (खुनासाठी) शिक्षा',
      notes: 'BNS Section 103(2) explicitly adds Mob Lynching as a capital offence.',
    ),
    SectionTransitionPair(
      oldProvision: 'IPC Section 420',
      newProvision: 'BNS Section 318(4)',
      subjectEn: 'Cheating & Dishonestly Inducing Delivery',
      subjectHi: 'धोखाधड़ी एवं संपत्ति हड़पना',
      subjectMr: 'फसवणूक करून मालमत्ता हडपणे',
      notes: 'Now punishable up to 7 years imprisonment with fine under Section 318(4).',
    ),
    SectionTransitionPair(
      oldProvision: 'IPC Section 406',
      newProvision: 'BNS Section 316',
      subjectEn: 'Criminal Breach of Trust',
      subjectHi: 'आपराधिक विश्वासघात (अमानत में खयानत)',
      subjectMr: 'फौजदारी न्यासभंग (विश्वासघात)',
      notes: 'Applies to misappropriation of entrustment funds and employer defaults.',
    ),
    SectionTransitionPair(
      oldProvision: 'IPC Section 376',
      newProvision: 'BNS Section 64',
      subjectEn: 'Punishment for Rape',
      subjectHi: 'बलात्कार के लिए दंड',
      subjectMr: 'बलात्कारासाठी शिक्षा',
      notes: 'Preserves stringent mandatory minimum sentences of 10 years to life.',
    ),
    SectionTransitionPair(
      oldProvision: 'CrPC Section 154',
      newProvision: 'BNSS Section 173',
      subjectEn: 'First Information Report (FIR)',
      subjectHi: 'प्राथमिकी (एफआईआर)',
      subjectMr: 'प्रथम माहिती अहवाल (एफआयआर)',
      notes: 'BNSS 173 formally codifies e-FIR and nationwide Zero FIR in statutory text.',
    ),
    SectionTransitionPair(
      oldProvision: 'CrPC Section 41',
      newProvision: 'BNSS Section 35',
      subjectEn: 'Arrest without Warrant Safeguards',
      subjectHi: 'बिना वारंट गिरफ्तारी नियम',
      subjectMr: 'वारंटशिवाय अटक करण्याचे नियम',
      notes: 'Requires DSP prior permission before arresting infirm persons or citizens aged 60+ in minor crimes.',
    ),
    SectionTransitionPair(
      oldProvision: 'CrPC Section 482',
      newProvision: 'BNSS Section 528',
      subjectEn: 'Inherent Powers of High Court',
      subjectHi: 'उच्च न्यायालय की अंतर्निहित शक्तियां',
      subjectMr: 'उच्च न्यायालयाचे अंतर्भूत अधिकार',
      notes: 'Quashing of malicious FIRs and securing ends of justice.',
    ),
    SectionTransitionPair(
      oldProvision: 'IEA Section 65B',
      newProvision: 'BSA Section 63',
      subjectEn: 'Electronic Records Admissibility Certificate',
      subjectHi: 'इलेक्ट्रॉनिक साक्ष्य प्रमाण-पत्र',
      subjectMr: 'इलेक्ट्रॉनिक पुरावा कायदेशीर प्रमाणपत्र',
      notes: 'Streamlines digital device certificates for mobile chats and video evidence.',
    ),
  ];
}
