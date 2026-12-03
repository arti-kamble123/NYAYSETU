import 'legal_enums.dart';
import 'legal_version_model.dart';

class LegalSectionModel {
  final String id;
  final String actId;
  final String sectionNumber; // e.g. "Section 103", "Article 21"
  final String sectionTitleEn;
  final String sectionTitleHi;
  final String sectionTitleMr;
  final String chapter;
  final String officialTextEn;
  final String officialTextHi;
  final String officialTextMr;
  final bool isOfficialTranslationEn;
  final bool isOfficialTranslationHi;
  final bool isOfficialTranslationMr;
  final String simpleExplanationEn;
  final String simpleExplanationHi;
  final String simpleExplanationMr;
  final List<String> definitions;
  final String? punishmentEn;
  final String? punishmentHi;
  final String? punishmentMr;
  final BailableStatus bailableStatus;
  final CognizableStatus cognizableStatus;
  final CompoundableStatus compoundableStatus;
  final List<String> relatedSections;
  final List<String> relatedActs;
  final List<String> amendments;
  final String effectiveDate;
  final String? repealedDate;
  final bool isRepealed;
  final String? repealedBy;
  final String source;
  final String sourceUrl;
  final String lastVerifiedDate;
  final VerificationStatus verificationStatus;
  final String version;
  final List<LegalVersionModel> versions;

  const LegalSectionModel({
    required this.id,
    required this.actId,
    required this.sectionNumber,
    String? sectionTitleEn,
    String? titleEn,
    String? sectionTitleHi,
    String? titleHi,
    String? sectionTitleMr,
    String? titleMr,
    required this.chapter,
    required this.officialTextEn,
    required this.officialTextHi,
    required this.officialTextMr,
    this.isOfficialTranslationEn = true,
    this.isOfficialTranslationHi = true,
    this.isOfficialTranslationMr = false, // If official Marathi gazette isn't notified yet
    required this.simpleExplanationEn,
    required this.simpleExplanationHi,
    required this.simpleExplanationMr,
    this.definitions = const [],
    this.punishmentEn,
    this.punishmentHi,
    this.punishmentMr,
    this.bailableStatus = BailableStatus.notApplicable,
    this.cognizableStatus = CognizableStatus.notApplicable,
    this.compoundableStatus = CompoundableStatus.notApplicable,
    this.relatedSections = const [],
    this.relatedActs = const [],
    this.amendments = const [],
    required this.effectiveDate,
    this.repealedDate,
    this.isRepealed = false,
    this.repealedBy,
    required this.source,
    required this.sourceUrl,
    required this.lastVerifiedDate,
    this.verificationStatus = VerificationStatus.verified,
    this.version = 'Version 1.0',
    this.versions = const [],
  })  : sectionTitleEn = sectionTitleEn ?? titleEn ?? '',
        sectionTitleHi = sectionTitleHi ?? titleHi ?? '',
        sectionTitleMr = sectionTitleMr ?? titleMr ?? '';

  // Backward-compatible getters
  String get titleEn => sectionTitleEn;
  String get titleHi => sectionTitleHi;
  String get titleMr => sectionTitleMr;

  String getTitle(String langCode) {
    if (langCode == 'mr') return sectionTitleMr;
    if (langCode == 'hi') return sectionTitleHi;
    return sectionTitleEn;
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

  String? getPunishment(String langCode) {
    if (langCode == 'mr') return punishmentMr ?? punishmentEn;
    if (langCode == 'hi') return punishmentHi ?? punishmentEn;
    return punishmentEn;
  }

  bool isOfficialInLanguage(String langCode) {
    if (langCode == 'mr') return isOfficialTranslationMr;
    if (langCode == 'hi') return isOfficialTranslationHi;
    return isOfficialTranslationEn;
  }

  String getBailableLabel(String langCode) {
    switch (bailableStatus) {
      case BailableStatus.bailable:
        return langCode == 'mr' ? 'जामीनपात्र' : (langCode == 'hi' ? 'जमानती' : 'Bailable');
      case BailableStatus.nonBailable:
        return langCode == 'mr' ? 'अजामीनपात्र' : (langCode == 'hi' ? 'गैर-जमानती' : 'Non-Bailable');
      case BailableStatus.notApplicable:
        return langCode == 'mr' ? 'लागू नाही' : (langCode == 'hi' ? 'लागू नहीं' : 'N/A');
    }
  }

  String getCognizableLabel(String langCode) {
    switch (cognizableStatus) {
      case CognizableStatus.cognizable:
        return langCode == 'mr' ? 'दखलपात्र' : (langCode == 'hi' ? 'संज्ञेय' : 'Cognizable');
      case CognizableStatus.nonCognizable:
        return langCode == 'mr' ? 'अदखलपात्र' : (langCode == 'hi' ? 'असंज्ञेय' : 'Non-Cognizable');
      case CognizableStatus.notApplicable:
        return langCode == 'mr' ? 'लागू नाही' : (langCode == 'hi' ? 'लागू नहीं' : 'N/A');
    }
  }

  String getCompoundableLabel(String langCode) {
    switch (compoundableStatus) {
      case CompoundableStatus.compoundable:
        return langCode == 'mr' ? 'तडजोडपात्र' : (langCode == 'hi' ? 'शमनीय' : 'Compoundable');
      case CompoundableStatus.nonCompoundable:
        return langCode == 'mr' ? 'बिन-तडजोड' : (langCode == 'hi' ? 'अशमनीय' : 'Non-Compoundable');
      case CompoundableStatus.compoundableWithCourtPermission:
        return langCode == 'mr' ? 'न्यायालयाच्या परवानगीने तडजोड' : (langCode == 'hi' ? 'अदालत की अनुमति से शमनीय' : 'Compoundable with Court Permission');
      case CompoundableStatus.notApplicable:
        return langCode == 'mr' ? 'लागू नाही' : (langCode == 'hi' ? 'लागू नहीं' : 'N/A');
    }
  }

  LegalSectionModel copyWith({
    String? id,
    String? actId,
    String? sectionNumber,
    String? sectionTitleEn,
    String? sectionTitleHi,
    String? sectionTitleMr,
    String? chapter,
    String? officialTextEn,
    String? officialTextHi,
    String? officialTextMr,
    bool? isOfficialTranslationEn,
    bool? isOfficialTranslationHi,
    bool? isOfficialTranslationMr,
    String? simpleExplanationEn,
    String? simpleExplanationHi,
    String? simpleExplanationMr,
    List<String>? definitions,
    String? punishmentEn,
    String? punishmentHi,
    String? punishmentMr,
    BailableStatus? bailableStatus,
    CognizableStatus? cognizableStatus,
    CompoundableStatus? compoundableStatus,
    List<String>? relatedSections,
    List<String>? relatedActs,
    List<String>? amendments,
    String? effectiveDate,
    String? repealedDate,
    bool? isRepealed,
    String? repealedBy,
    String? source,
    String? sourceUrl,
    String? lastVerifiedDate,
    VerificationStatus? verificationStatus,
    String? version,
    List<LegalVersionModel>? versions,
  }) {
    return LegalSectionModel(
      id: id ?? this.id,
      actId: actId ?? this.actId,
      sectionNumber: sectionNumber ?? this.sectionNumber,
      sectionTitleEn: sectionTitleEn ?? this.sectionTitleEn,
      sectionTitleHi: sectionTitleHi ?? this.sectionTitleHi,
      sectionTitleMr: sectionTitleMr ?? this.sectionTitleMr,
      chapter: chapter ?? this.chapter,
      officialTextEn: officialTextEn ?? this.officialTextEn,
      officialTextHi: officialTextHi ?? this.officialTextHi,
      officialTextMr: officialTextMr ?? this.officialTextMr,
      isOfficialTranslationEn: isOfficialTranslationEn ?? this.isOfficialTranslationEn,
      isOfficialTranslationHi: isOfficialTranslationHi ?? this.isOfficialTranslationHi,
      isOfficialTranslationMr: isOfficialTranslationMr ?? this.isOfficialTranslationMr,
      simpleExplanationEn: simpleExplanationEn ?? this.simpleExplanationEn,
      simpleExplanationHi: simpleExplanationHi ?? this.simpleExplanationHi,
      simpleExplanationMr: simpleExplanationMr ?? this.simpleExplanationMr,
      definitions: definitions ?? this.definitions,
      punishmentEn: punishmentEn ?? this.punishmentEn,
      punishmentHi: punishmentHi ?? this.punishmentHi,
      punishmentMr: punishmentMr ?? this.punishmentMr,
      bailableStatus: bailableStatus ?? this.bailableStatus,
      cognizableStatus: cognizableStatus ?? this.cognizableStatus,
      compoundableStatus: compoundableStatus ?? this.compoundableStatus,
      relatedSections: relatedSections ?? this.relatedSections,
      relatedActs: relatedActs ?? this.relatedActs,
      amendments: amendments ?? this.amendments,
      effectiveDate: effectiveDate ?? this.effectiveDate,
      repealedDate: repealedDate ?? this.repealedDate,
      isRepealed: isRepealed ?? this.isRepealed,
      repealedBy: repealedBy ?? this.repealedBy,
      source: source ?? this.source,
      sourceUrl: sourceUrl ?? this.sourceUrl,
      lastVerifiedDate: lastVerifiedDate ?? this.lastVerifiedDate,
      verificationStatus: verificationStatus ?? this.verificationStatus,
      version: version ?? this.version,
      versions: versions ?? this.versions,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'actId': actId,
      'sectionNumber': sectionNumber,
      'sectionTitleEn': sectionTitleEn,
      'sectionTitleHi': sectionTitleHi,
      'sectionTitleMr': sectionTitleMr,
      'chapter': chapter,
      'officialTextEn': officialTextEn,
      'officialTextHi': officialTextHi,
      'officialTextMr': officialTextMr,
      'isOfficialTranslationEn': isOfficialTranslationEn,
      'isOfficialTranslationHi': isOfficialTranslationHi,
      'isOfficialTranslationMr': isOfficialTranslationMr,
      'simpleExplanationEn': simpleExplanationEn,
      'simpleExplanationHi': simpleExplanationHi,
      'simpleExplanationMr': simpleExplanationMr,
      'definitions': definitions,
      'punishmentEn': punishmentEn,
      'punishmentHi': punishmentHi,
      'punishmentMr': punishmentMr,
      'bailableStatus': bailableStatus.name,
      'cognizableStatus': cognizableStatus.name,
      'compoundableStatus': compoundableStatus.name,
      'relatedSections': relatedSections,
      'relatedActs': relatedActs,
      'amendments': amendments,
      'effectiveDate': effectiveDate,
      'repealedDate': repealedDate,
      'isRepealed': isRepealed,
      'repealedBy': repealedBy,
      'source': source,
      'sourceUrl': sourceUrl,
      'lastVerifiedDate': lastVerifiedDate,
      'verificationStatus': verificationStatus.name,
      'version': version,
      'versions': versions.map((v) => v.toJson()).toList(),
    };
  }

  factory LegalSectionModel.fromJson(Map<String, dynamic> json) {
    return LegalSectionModel(
      id: json['id'] as String,
      actId: json['actId'] as String,
      sectionNumber: json['sectionNumber'] as String,
      sectionTitleEn: json['sectionTitleEn'] as String? ?? json['titleEn'] as String? ?? '',
      sectionTitleHi: json['sectionTitleHi'] as String? ?? json['titleHi'] as String? ?? '',
      sectionTitleMr: json['sectionTitleMr'] as String? ?? json['titleMr'] as String? ?? '',
      chapter: json['chapter'] as String? ?? '',
      officialTextEn: json['officialTextEn'] as String? ?? '',
      officialTextHi: json['officialTextHi'] as String? ?? '',
      officialTextMr: json['officialTextMr'] as String? ?? '',
      isOfficialTranslationEn: json['isOfficialTranslationEn'] as bool? ?? true,
      isOfficialTranslationHi: json['isOfficialTranslationHi'] as bool? ?? true,
      isOfficialTranslationMr: json['isOfficialTranslationMr'] as bool? ?? false,
      simpleExplanationEn: json['simpleExplanationEn'] as String? ?? '',
      simpleExplanationHi: json['simpleExplanationHi'] as String? ?? '',
      simpleExplanationMr: json['simpleExplanationMr'] as String? ?? '',
      definitions: (json['definitions'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      punishmentEn: json['punishmentEn'] as String?,
      punishmentHi: json['punishmentHi'] as String?,
      punishmentMr: json['punishmentMr'] as String?,
      bailableStatus: BailableStatus.values.firstWhere(
        (e) => e.name == json['bailableStatus'],
        orElse: () => BailableStatus.notApplicable,
      ),
      cognizableStatus: CognizableStatus.values.firstWhere(
        (e) => e.name == json['cognizableStatus'],
        orElse: () => CognizableStatus.notApplicable,
      ),
      compoundableStatus: CompoundableStatus.values.firstWhere(
        (e) => e.name == json['compoundableStatus'],
        orElse: () => CompoundableStatus.notApplicable,
      ),
      relatedSections: (json['relatedSections'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      relatedActs: (json['relatedActs'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      amendments: (json['amendments'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      effectiveDate: json['effectiveDate'] as String? ?? '',
      repealedDate: json['repealedDate'] as String?,
      isRepealed: json['isRepealed'] as bool? ?? false,
      repealedBy: json['repealedBy'] as String?,
      source: json['source'] as String? ?? 'Official Source',
      sourceUrl: json['sourceUrl'] as String? ?? '',
      lastVerifiedDate: json['lastVerifiedDate'] as String? ?? '',
      verificationStatus: VerificationStatus.values.firstWhere(
        (e) => e.name == json['verificationStatus'],
        orElse: () => VerificationStatus.verified,
      ),
      version: json['version'] as String? ?? 'Version 1.0',
      versions: (json['versions'] as List<dynamic>?)
              ?.map((v) => LegalVersionModel.fromJson(v as Map<String, dynamic>))
              .toList() ??
          const [],
    );
  }
}
