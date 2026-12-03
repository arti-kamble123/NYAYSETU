import 'legal_enums.dart';

class ConstitutionArticleModel {
  final String articleNumber; // e.g. "Article 14", "Article 21", "Article 32"
  final String titleEn;
  final String titleHi;
  final String titleMr;
  final String part; // e.g. "Part III - Fundamental Rights"
  final String? chapter;
  final String officialTextEn;
  final String officialTextHi;
  final String officialTextMr;
  final bool isOfficialTranslationHi;
  final bool isOfficialTranslationMr;
  final String simpleExplanationEn;
  final String simpleExplanationHi;
  final String simpleExplanationMr;
  final String source;
  final String sourceUrl;
  final String version;
  final String effectiveDate;
  final String lastVerifiedDate;
  final VerificationStatus verificationStatus;
  final List<String> relatedArticles;
  final List<String> landmarkJudgments;
  final List<String> amendments;

  const ConstitutionArticleModel({
    required this.articleNumber,
    required this.titleEn,
    required this.titleHi,
    required this.titleMr,
    required this.part,
    this.chapter,
    required this.officialTextEn,
    required this.officialTextHi,
    required this.officialTextMr,
    this.isOfficialTranslationHi = true,
    this.isOfficialTranslationMr = true,
    required this.simpleExplanationEn,
    required this.simpleExplanationHi,
    required this.simpleExplanationMr,
    required this.source,
    required this.sourceUrl,
    this.version = '106th Amendment Text',
    this.effectiveDate = '26/01/1950',
    required this.lastVerifiedDate,
    this.verificationStatus = VerificationStatus.verified,
    this.relatedArticles = const [],
    this.landmarkJudgments = const [],
    this.amendments = const [],
  });

  String getTitle(String langCode) {
    if (langCode == 'mr') return titleMr;
    if (langCode == 'hi') return titleHi;
    return titleEn;
  }

  String getOfficialText(String langCode) {
    if (langCode == 'mr') return officialTextMr;
    if (langCode == 'hi') return officialTextHi;
    return officialTextEn;
  }

  String getExplanation(String langCode) {
    if (langCode == 'mr') return simpleExplanationMr;
    if (langCode == 'hi') return simpleExplanationHi;
    return simpleExplanationEn;
  }

  bool isOfficialTranslation(String langCode) {
    if (langCode == 'mr') return isOfficialTranslationMr;
    if (langCode == 'hi') return isOfficialTranslationHi;
    return true; // English is authentic text
  }

  Map<String, dynamic> toJson() {
    return {
      'articleNumber': articleNumber,
      'titleEn': titleEn,
      'titleHi': titleHi,
      'titleMr': titleMr,
      'part': part,
      'chapter': chapter,
      'officialTextEn': officialTextEn,
      'officialTextHi': officialTextHi,
      'officialTextMr': officialTextMr,
      'isOfficialTranslationHi': isOfficialTranslationHi,
      'isOfficialTranslationMr': isOfficialTranslationMr,
      'simpleExplanationEn': simpleExplanationEn,
      'simpleExplanationHi': simpleExplanationHi,
      'simpleExplanationMr': simpleExplanationMr,
      'source': source,
      'sourceUrl': sourceUrl,
      'version': version,
      'effectiveDate': effectiveDate,
      'lastVerifiedDate': lastVerifiedDate,
      'verificationStatus': verificationStatus.name,
      'relatedArticles': relatedArticles,
      'landmarkJudgments': landmarkJudgments,
      'amendments': amendments,
    };
  }

  factory ConstitutionArticleModel.fromJson(Map<String, dynamic> json) {
    return ConstitutionArticleModel(
      articleNumber: json['articleNumber'] as String,
      titleEn: json['titleEn'] as String,
      titleHi: json['titleHi'] as String,
      titleMr: json['titleMr'] as String,
      part: json['part'] as String,
      chapter: json['chapter'] as String?,
      officialTextEn: json['officialTextEn'] as String,
      officialTextHi: json['officialTextHi'] as String,
      officialTextMr: json['officialTextMr'] as String,
      isOfficialTranslationHi: json['isOfficialTranslationHi'] as bool? ?? true,
      isOfficialTranslationMr: json['isOfficialTranslationMr'] as bool? ?? true,
      simpleExplanationEn: json['simpleExplanationEn'] as String,
      simpleExplanationHi: json['simpleExplanationHi'] as String,
      simpleExplanationMr: json['simpleExplanationMr'] as String,
      source: json['source'] as String? ?? 'Legislative Department, Ministry of Law & Justice',
      sourceUrl: json['sourceUrl'] as String? ?? 'https://legislative.gov.in/constitution-of-india/',
      version: json['version'] as String? ?? '106th Amendment Text',
      effectiveDate: json['effectiveDate'] as String? ?? '26/01/1950',
      lastVerifiedDate: json['lastVerifiedDate'] as String? ?? '15/10/2026',
      verificationStatus: VerificationStatus.values.firstWhere(
        (e) => e.name == json['verificationStatus'],
        orElse: () => VerificationStatus.verified,
      ),
      relatedArticles: (json['relatedArticles'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      landmarkJudgments: (json['landmarkJudgments'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      amendments: (json['amendments'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
    );
  }
}

class ConstitutionPartModel {
  final int partNumber;
  final String romanNumeral;
  final String titleEn;
  final String titleHi;
  final String titleMr;
  final String articlesRange; // e.g. "Articles 12 to 35"
  final String descriptionEn;
  final String descriptionHi;
  final String descriptionMr;

  const ConstitutionPartModel({
    required this.partNumber,
    required this.romanNumeral,
    required this.titleEn,
    required this.titleHi,
    required this.titleMr,
    required this.articlesRange,
    required this.descriptionEn,
    required this.descriptionHi,
    required this.descriptionMr,
  });

  String getTitle(String langCode) {
    if (langCode == 'mr') return titleMr;
    if (langCode == 'hi') return titleHi;
    return titleEn;
  }

  String getDescription(String langCode) {
    if (langCode == 'mr') return descriptionMr;
    if (langCode == 'hi') return descriptionHi;
    return descriptionEn;
  }
}

class ConstitutionScheduleModel {
  final int scheduleNumber;
  final String titleEn;
  final String titleHi;
  final String titleMr;
  final String subjectEn;
  final String subjectHi;
  final String subjectMr;
  final String articlesCovered;

  const ConstitutionScheduleModel({
    required this.scheduleNumber,
    required this.titleEn,
    required this.titleHi,
    required this.titleMr,
    required this.subjectEn,
    required this.subjectHi,
    required this.subjectMr,
    required this.articlesCovered,
  });

  String getTitle(String langCode) {
    if (langCode == 'mr') return titleMr;
    if (langCode == 'hi') return titleHi;
    return titleEn;
  }

  String getSubject(String langCode) {
    if (langCode == 'mr') return subjectMr;
    if (langCode == 'hi') return subjectHi;
    return subjectEn;
  }
}

class ConstitutionAmendmentModel {
  final int amendmentNumber; // e.g. 106
  final String year; // e.g. "2023"
  final String actTitleEn;
  final String actTitleHi;
  final String actTitleMr;
  final String passedDate;
  final String objectiveEn;
  final String objectiveHi;
  final String objectiveMr;
  final List<String> articlesAffected;
  final String sourceUrl;

  const ConstitutionAmendmentModel({
    required this.amendmentNumber,
    required this.year,
    required this.actTitleEn,
    required this.actTitleHi,
    required this.actTitleMr,
    required this.passedDate,
    required this.objectiveEn,
    required this.objectiveHi,
    required this.objectiveMr,
    required this.articlesAffected,
    required this.sourceUrl,
  });

  String getTitle(String langCode) {
    if (langCode == 'mr') return actTitleMr;
    if (langCode == 'hi') return actTitleHi;
    return actTitleEn;
  }

  String getObjective(String langCode) {
    if (langCode == 'mr') return objectiveMr;
    if (langCode == 'hi') return objectiveHi;
    return objectiveEn;
  }
}

class ConstitutionalBodyModel {
  final String nameEn;
  final String nameHi;
  final String nameMr;
  final String articleNumber; // e.g. "Article 324"
  final String bodyType; // "Independent Constitutional Authority"
  final String roleEn;
  final String roleHi;
  final String roleMr;
  final String sourceUrl;

  const ConstitutionalBodyModel({
    required this.nameEn,
    required this.nameHi,
    required this.nameMr,
    required this.articleNumber,
    required this.bodyType,
    required this.roleEn,
    required this.roleHi,
    required this.roleMr,
    required this.sourceUrl,
  });

  String getName(String langCode) {
    if (langCode == 'mr') return nameMr;
    if (langCode == 'hi') return nameHi;
    return nameEn;
  }

  String getRole(String langCode) {
    if (langCode == 'mr') return roleMr;
    if (langCode == 'hi') return roleHi;
    return roleEn;
  }
}

class LegislativeListEntryModel {
  final String listType; // "Union List (List I)", "State List (List II)", "Concurrent List (List III)"
  final int entryNumber;
  final String subjectEn;
  final String subjectHi;
  final String subjectMr;
  final String detailsEn;
  final String detailsHi;
  final String detailsMr;

  const LegislativeListEntryModel({
    required this.listType,
    required this.entryNumber,
    required this.subjectEn,
    required this.subjectHi,
    required this.subjectMr,
    required this.detailsEn,
    required this.detailsHi,
    required this.detailsMr,
  });

  String getSubject(String langCode) {
    if (langCode == 'mr') return subjectMr;
    if (langCode == 'hi') return subjectHi;
    return subjectEn;
  }
}

class PreambleData {
  final String officialTextEn;
  final String officialTextHi;
  final String officialTextMr;
  final String simpleExplanationEn;
  final String simpleExplanationHi;
  final String simpleExplanationMr;
  final List<PreamblePillar> pillars;

  const PreambleData({
    required this.officialTextEn,
    required this.officialTextHi,
    required this.officialTextMr,
    required this.simpleExplanationEn,
    required this.simpleExplanationHi,
    required this.simpleExplanationMr,
    required this.pillars,
  });
}

class PreamblePillar {
  final String termEn;
  final String termHi;
  final String termMr;
  final String meaningEn;
  final String meaningHi;
  final String meaningMr;

  const PreamblePillar({
    required this.termEn,
    required this.termHi,
    required this.termMr,
    required this.meaningEn,
    required this.meaningHi,
    required this.meaningMr,
  });

  String getTerm(String langCode) {
    if (langCode == 'mr') return termMr;
    if (langCode == 'hi') return termHi;
    return termEn;
  }

  String getMeaning(String langCode) {
    if (langCode == 'mr') return meaningMr;
    if (langCode == 'hi') return meaningHi;
    return meaningEn;
  }
}
