class JudgmentModel {
  final String id;
  final String caseName;
  final String citation;
  final String court;
  final String bench;
  final String judges;
  final DateTime judgmentDate;
  final String caseNumber;
  final List<String> actsInvolved;
  final List<String> sectionsInvolved;
  final String summaryEn;
  final String summaryHi;
  final String summaryMr;
  final String decisionEn;
  final String decisionHi;
  final String decisionMr;
  final List<String> issues;
  final String officialPdf;
  final String officialSource;
  final String sourceUrl;
  final String language;
  final String lastVerifiedDate;
  final String verificationStatus;

  JudgmentModel({
    required this.id,
    required this.caseName,
    required this.citation,
    required this.court,
    required this.bench,
    this.judges = '',
    required this.judgmentDate,
    this.caseNumber = '',
    this.actsInvolved = const [],
    List<String>? sectionsInvolved,
    List<String>? relevantSections,
    String? summaryEn,
    String? summary,
    this.summaryHi = '',
    this.summaryMr = '',
    String? decisionEn,
    String? decision,
    this.decisionHi = '',
    this.decisionMr = '',
    this.issues = const [],
    this.officialPdf = '',
    this.officialSource = 'Supreme Court of India (e-SCR Portal)',
    this.sourceUrl = 'https://main.sci.gov.in',
    this.language = 'English / Hindi / Regional Records',
    this.lastVerifiedDate = '15/10/2026',
    this.verificationStatus = 'Verified (e-SCR Official Record)',
  })  : summaryEn = summaryEn ?? summary ?? '',
        decisionEn = decisionEn ?? decision ?? '',
        sectionsInvolved = sectionsInvolved ?? relevantSections ?? const [];

  // Backward-compatibility getters
  String get summary => summaryEn;
  String get decision => decisionEn;
  List<String> get relevantSections => sectionsInvolved;

  String getSummary(String langCode) {
    if (langCode == 'mr' && summaryMr.isNotEmpty) return summaryMr;
    if (langCode == 'hi' && summaryHi.isNotEmpty) return summaryHi;
    return summaryEn;
  }

  String getDecision(String langCode) {
    if (langCode == 'mr' && decisionMr.isNotEmpty) return decisionMr;
    if (langCode == 'hi' && decisionHi.isNotEmpty) return decisionHi;
    return decisionEn;
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'caseName': caseName,
      'citation': citation,
      'court': court,
      'bench': bench,
      'judges': judges,
      'judgmentDate': judgmentDate.toIso8601String(),
      'caseNumber': caseNumber,
      'actsInvolved': actsInvolved,
      'sectionsInvolved': sectionsInvolved,
      'summaryEn': summaryEn,
      'summaryHi': summaryHi,
      'summaryMr': summaryMr,
      'decisionEn': decisionEn,
      'decisionHi': decisionHi,
      'decisionMr': decisionMr,
      'issues': issues,
      'officialPdf': officialPdf,
      'officialSource': officialSource,
      'sourceUrl': sourceUrl,
      'language': language,
      'lastVerifiedDate': lastVerifiedDate,
      'verificationStatus': verificationStatus,
    };
  }

  factory JudgmentModel.fromJson(Map<String, dynamic> json) {
    return JudgmentModel(
      id: json['id'] as String,
      caseName: json['caseName'] as String,
      citation: json['citation'] as String,
      court: json['court'] as String,
      bench: json['bench'] as String,
      judges: json['judges'] as String? ?? '',
      judgmentDate: DateTime.parse(json['judgmentDate'] as String),
      caseNumber: json['caseNumber'] as String? ?? '',
      actsInvolved: (json['actsInvolved'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      sectionsInvolved: (json['sectionsInvolved'] as List<dynamic>?)?.map((e) => e.toString()).toList() ??
          (json['relevantSections'] as List<dynamic>?)?.map((e) => e.toString()).toList() ??
          const [],
      summaryEn: json['summaryEn'] as String? ?? json['summary'] as String? ?? '',
      summaryHi: json['summaryHi'] as String? ?? '',
      summaryMr: json['summaryMr'] as String? ?? '',
      decisionEn: json['decisionEn'] as String? ?? json['decision'] as String? ?? '',
      decisionHi: json['decisionHi'] as String? ?? '',
      decisionMr: json['decisionMr'] as String? ?? '',
      issues: (json['issues'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      officialPdf: json['officialPdf'] as String? ?? '',
      officialSource: json['officialSource'] as String? ?? 'Supreme Court Reports (e-SCR)',
      sourceUrl: json['sourceUrl'] as String? ?? 'https://judgments.ecourts.gov.in',
      language: json['language'] as String? ?? 'English',
      lastVerifiedDate: json['lastVerifiedDate'] as String? ?? '15/10/2026',
      verificationStatus: json['verificationStatus'] as String? ?? 'Verified',
    );
  }
}
