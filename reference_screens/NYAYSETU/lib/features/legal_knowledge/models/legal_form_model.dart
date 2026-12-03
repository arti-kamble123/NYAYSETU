class LegalFormModel {
  final String id;
  final String formNumber; // e.g. "Form 1", "e-Daakhil Form A"
  final String titleEn;
  final String titleHi;
  final String titleMr;
  final String actName;
  final String statutoryProvision; // e.g. "Rule 3(1), COPRA Rules 2020"
  final String purposeEn;
  final String purposeHi;
  final String purposeMr;
  final String officialSource;
  final String officialDownloadUrl;
  final List<String> mandatoryFields;

  const LegalFormModel({
    required this.id,
    required this.formNumber,
    required this.titleEn,
    required this.titleHi,
    required this.titleMr,
    required this.actName,
    required this.statutoryProvision,
    required this.purposeEn,
    required this.purposeHi,
    required this.purposeMr,
    required this.officialSource,
    required this.officialDownloadUrl,
    this.mandatoryFields = const [],
  });

  String getTitle(String langCode) {
    if (langCode == 'mr') return titleMr;
    if (langCode == 'hi') return titleHi;
    return titleEn;
  }

  String getPurpose(String langCode) {
    if (langCode == 'mr') return purposeMr;
    if (langCode == 'hi') return purposeHi;
    return purposeEn;
  }
}

class LegalDefinitionModel {
  final String id;
  final String termEn;
  final String termHi;
  final String termMr;
  final String actName;
  final String sectionNumber; // e.g. "Section 2(1)(a)"
  final String officialDefinitionEn;
  final String officialDefinitionHi;
  final String officialDefinitionMr;
  final String simpleExplanationEn;
  final String simpleExplanationHi;
  final String simpleExplanationMr;
  final String source;
  final String lastVerifiedDate;

  const LegalDefinitionModel({
    required this.id,
    required this.termEn,
    required this.termHi,
    required this.termMr,
    required this.actName,
    required this.sectionNumber,
    required this.officialDefinitionEn,
    required this.officialDefinitionHi,
    required this.officialDefinitionMr,
    required this.simpleExplanationEn,
    required this.simpleExplanationHi,
    required this.simpleExplanationMr,
    required this.source,
    required this.lastVerifiedDate,
  });

  String getTerm(String langCode) {
    if (langCode == 'mr') return termMr;
    if (langCode == 'hi') return termHi;
    return termEn;
  }

  String getDefinition(String langCode) {
    if (langCode == 'mr') return officialDefinitionMr;
    if (langCode == 'hi') return officialDefinitionHi;
    return officialDefinitionEn;
  }

  String getExplanation(String langCode) {
    if (langCode == 'mr') return simpleExplanationMr;
    if (langCode == 'hi') return simpleExplanationHi;
    return simpleExplanationEn;
  }
}
