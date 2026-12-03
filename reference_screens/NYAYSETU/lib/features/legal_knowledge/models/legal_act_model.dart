import 'legal_enums.dart';
import 'legal_section_model.dart';
import 'legal_version_model.dart';

export 'legal_enums.dart';
export 'legal_section_model.dart';
export 'legal_version_model.dart';

class LegalActModel {
  final String id;
  final String actNameEn;
  final String actNameHi;
  final String actNameMr;
  final String shortTitleEn;
  final String shortTitleHi;
  final String shortTitleMr;
  final String actNumber; // e.g. "Act No. 45 of 2023"
  final String year; // e.g. "2023"
  final String ministry; // e.g. "Ministry of Home Affairs"
  final String department; // e.g. "Legislative Department"
  final String category; // from 42 legal categories
  final LegalJurisdiction jurisdiction; // central or state
  final String? stateCode; // e.g. "MH", "KA", "DL" (if state act)
  final String? stateName; // e.g. "Maharashtra"
  final String enactmentDate; // e.g. "25/12/2023"
  final String commencementDate; // e.g. "01/07/2024"
  final LegalStatus status; // current, amended, repealed, historical
  final String officialTextEn;
  final String officialTextHi;
  final String officialTextMr;
  final String summaryEn;
  final String summaryHi;
  final String summaryMr;
  final List<String> chapters;
  final List<LegalSectionModel> sections;
  final List<String> schedules;
  final List<String> rules;
  final List<String> regulations;
  final List<String> amendments;
  final List<String> relatedActs;
  final String sourceUrl;
  final String officialSource;
  final String lastVerifiedDate;
  final VerificationStatus verificationStatus;
  final String version;
  final List<LegalVersionModel> versions;
  final bool isRepealed;
  final String? repealedDate;
  final String? repealedBy;

  const LegalActModel({
    required this.id,
    required this.actNameEn,
    required this.actNameHi,
    required this.actNameMr,
    required this.shortTitleEn,
    required this.shortTitleHi,
    required this.shortTitleMr,
    required this.actNumber,
    required this.year,
    this.ministry = 'Ministry of Law and Justice',
    this.department = 'Legislative Department',
    required this.category,
    this.jurisdiction = LegalJurisdiction.central,
    this.stateCode,
    this.stateName,
    required this.enactmentDate,
    required this.commencementDate,
    this.status = LegalStatus.current,
    this.officialTextEn = '',
    this.officialTextHi = '',
    this.officialTextMr = '',
    required this.summaryEn,
    required this.summaryHi,
    required this.summaryMr,
    this.chapters = const [],
    this.sections = const [],
    this.schedules = const [],
    this.rules = const [],
    this.regulations = const [],
    this.amendments = const [],
    this.relatedActs = const [],
    required this.sourceUrl,
    required this.officialSource,
    required this.lastVerifiedDate,
    this.verificationStatus = VerificationStatus.verified,
    this.version = 'Version 1.0',
    this.versions = const [],
    this.isRepealed = false,
    this.repealedDate,
    this.repealedBy,
  });

  // Backward-compatibility getters
  String get titleEn => shortTitleEn.isNotEmpty ? shortTitleEn : actNameEn;
  String get titleHi => shortTitleHi.isNotEmpty ? shortTitleHi : actNameHi;
  String get titleMr => shortTitleMr.isNotEmpty ? shortTitleMr : actNameMr;
  String get enactmentYear => year;
  String get effectiveDate => commencementDate;
  String get source => officialSource;

  String getTitle(String langCode) {
    if (langCode == 'mr') return titleMr;
    if (langCode == 'hi') return titleHi;
    return titleEn;
  }

  String getActName(String langCode) {
    if (langCode == 'mr') return actNameMr;
    if (langCode == 'hi') return actNameHi;
    return actNameEn;
  }

  String getSummary(String langCode) {
    if (langCode == 'mr') return summaryMr;
    if (langCode == 'hi') return summaryHi;
    return summaryEn;
  }

  String getStatusLabel(String langCode) {
    switch (status) {
      case LegalStatus.current:
        return langCode == 'mr' ? 'सध्या लागू कायदा' : (langCode == 'hi' ? 'वर्तमान विधि' : 'Current Law');
      case LegalStatus.amended:
        return langCode == 'mr' ? 'सुधारित कायदा' : (langCode == 'hi' ? 'संशोधित विधि' : 'Amended');
      case LegalStatus.repealed:
        return langCode == 'mr' ? 'रद्दबातल कायदा' : (langCode == 'hi' ? 'निरसित विधि' : 'Repealed');
      case LegalStatus.historical:
        return langCode == 'mr' ? 'ऐतिहासिक कायदा' : (langCode == 'hi' ? 'ऐतिहासिक विधि' : 'Historical Law');
    }
  }

  LegalActModel copyWith({
    String? id,
    String? actNameEn,
    String? actNameHi,
    String? actNameMr,
    String? shortTitleEn,
    String? shortTitleHi,
    String? shortTitleMr,
    String? actNumber,
    String? year,
    String? ministry,
    String? department,
    String? category,
    LegalJurisdiction? jurisdiction,
    String? stateCode,
    String? stateName,
    String? enactmentDate,
    String? commencementDate,
    LegalStatus? status,
    String? officialTextEn,
    String? officialTextHi,
    String? officialTextMr,
    String? summaryEn,
    String? summaryHi,
    String? summaryMr,
    List<String>? chapters,
    List<LegalSectionModel>? sections,
    List<String>? schedules,
    List<String>? rules,
    List<String>? regulations,
    List<String>? amendments,
    List<String>? relatedActs,
    String? sourceUrl,
    String? officialSource,
    String? lastVerifiedDate,
    VerificationStatus? verificationStatus,
    String? version,
    List<LegalVersionModel>? versions,
    bool? isRepealed,
    String? repealedDate,
    String? repealedBy,
  }) {
    return LegalActModel(
      id: id ?? this.id,
      actNameEn: actNameEn ?? this.actNameEn,
      actNameHi: actNameHi ?? this.actNameHi,
      actNameMr: actNameMr ?? this.actNameMr,
      shortTitleEn: shortTitleEn ?? this.shortTitleEn,
      shortTitleHi: shortTitleHi ?? this.shortTitleHi,
      shortTitleMr: shortTitleMr ?? this.shortTitleMr,
      actNumber: actNumber ?? this.actNumber,
      year: year ?? this.year,
      ministry: ministry ?? this.ministry,
      department: department ?? this.department,
      category: category ?? this.category,
      jurisdiction: jurisdiction ?? this.jurisdiction,
      stateCode: stateCode ?? this.stateCode,
      stateName: stateName ?? this.stateName,
      enactmentDate: enactmentDate ?? this.enactmentDate,
      commencementDate: commencementDate ?? this.commencementDate,
      status: status ?? this.status,
      officialTextEn: officialTextEn ?? this.officialTextEn,
      officialTextHi: officialTextHi ?? this.officialTextHi,
      officialTextMr: officialTextMr ?? this.officialTextMr,
      summaryEn: summaryEn ?? this.summaryEn,
      summaryHi: summaryHi ?? this.summaryHi,
      summaryMr: summaryMr ?? this.summaryMr,
      chapters: chapters ?? this.chapters,
      sections: sections ?? this.sections,
      schedules: schedules ?? this.schedules,
      rules: rules ?? this.rules,
      regulations: regulations ?? this.regulations,
      amendments: amendments ?? this.amendments,
      relatedActs: relatedActs ?? this.relatedActs,
      sourceUrl: sourceUrl ?? this.sourceUrl,
      officialSource: officialSource ?? this.officialSource,
      lastVerifiedDate: lastVerifiedDate ?? this.lastVerifiedDate,
      verificationStatus: verificationStatus ?? this.verificationStatus,
      version: version ?? this.version,
      versions: versions ?? this.versions,
      isRepealed: isRepealed ?? this.isRepealed,
      repealedDate: repealedDate ?? this.repealedDate,
      repealedBy: repealedBy ?? this.repealedBy,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'actNameEn': actNameEn,
      'actNameHi': actNameHi,
      'actNameMr': actNameMr,
      'shortTitleEn': shortTitleEn,
      'shortTitleHi': shortTitleHi,
      'shortTitleMr': shortTitleMr,
      'actNumber': actNumber,
      'year': year,
      'ministry': ministry,
      'department': department,
      'category': category,
      'jurisdiction': jurisdiction.name,
      'stateCode': stateCode,
      'stateName': stateName,
      'enactmentDate': enactmentDate,
      'commencementDate': commencementDate,
      'status': status.name,
      'officialTextEn': officialTextEn,
      'officialTextHi': officialTextHi,
      'officialTextMr': officialTextMr,
      'summaryEn': summaryEn,
      'summaryHi': summaryHi,
      'summaryMr': summaryMr,
      'chapters': chapters,
      'sections': sections.map((s) => s.toJson()).toList(),
      'schedules': schedules,
      'rules': rules,
      'regulations': regulations,
      'amendments': amendments,
      'relatedActs': relatedActs,
      'sourceUrl': sourceUrl,
      'officialSource': officialSource,
      'lastVerifiedDate': lastVerifiedDate,
      'verificationStatus': verificationStatus.name,
      'version': version,
      'versions': versions.map((v) => v.toJson()).toList(),
      'isRepealed': isRepealed,
      'repealedDate': repealedDate,
      'repealedBy': repealedBy,
    };
  }

  factory LegalActModel.fromJson(Map<String, dynamic> json) {
    return LegalActModel(
      id: json['id'] as String,
      actNameEn: json['actNameEn'] as String? ?? json['titleEn'] as String? ?? '',
      actNameHi: json['actNameHi'] as String? ?? json['titleHi'] as String? ?? '',
      actNameMr: json['actNameMr'] as String? ?? json['titleMr'] as String? ?? '',
      shortTitleEn: json['shortTitleEn'] as String? ?? json['titleEn'] as String? ?? '',
      shortTitleHi: json['shortTitleHi'] as String? ?? json['titleHi'] as String? ?? '',
      shortTitleMr: json['shortTitleMr'] as String? ?? json['titleMr'] as String? ?? '',
      actNumber: json['actNumber'] as String? ?? '',
      year: json['year'] as String? ?? json['enactmentYear'] as String? ?? '',
      ministry: json['ministry'] as String? ?? 'Ministry of Law and Justice',
      department: json['department'] as String? ?? 'Legislative Department',
      category: json['category'] as String? ?? 'Civil Law',
      jurisdiction: LegalJurisdiction.values.firstWhere(
        (e) => e.name == json['jurisdiction'],
        orElse: () => LegalJurisdiction.central,
      ),
      stateCode: json['stateCode'] as String?,
      stateName: json['stateName'] as String?,
      enactmentDate: json['enactmentDate'] as String? ?? '',
      commencementDate: json['commencementDate'] as String? ?? json['effectiveDate'] as String? ?? '',
      status: LegalStatus.values.firstWhere(
        (e) => e.name == json['status'],
        orElse: () => (json['isRepealed'] == true ? LegalStatus.repealed : LegalStatus.current),
      ),
      officialTextEn: json['officialTextEn'] as String? ?? '',
      officialTextHi: json['officialTextHi'] as String? ?? '',
      officialTextMr: json['officialTextMr'] as String? ?? '',
      summaryEn: json['summaryEn'] as String? ?? '',
      summaryHi: json['summaryHi'] as String? ?? '',
      summaryMr: json['summaryMr'] as String? ?? '',
      chapters: (json['chapters'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      sections: (json['sections'] as List<dynamic>?)
              ?.map((s) => LegalSectionModel.fromJson(s as Map<String, dynamic>))
              .toList() ??
          const [],
      schedules: (json['schedules'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      rules: (json['rules'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      regulations: (json['regulations'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      amendments: (json['amendments'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      relatedActs: (json['relatedActs'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? const [],
      sourceUrl: json['sourceUrl'] as String? ?? '',
      officialSource: json['officialSource'] as String? ?? json['source'] as String? ?? 'India Code',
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
      isRepealed: json['isRepealed'] as bool? ?? false,
      repealedDate: json['repealedDate'] as String?,
      repealedBy: json['repealedBy'] as String?,
    );
  }
}
