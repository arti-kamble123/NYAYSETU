class LegalVersionModel {
  final String versionNumber; // e.g. "Version 1.0", "Version 2.0"
  final String effectiveFrom; // e.g. "01/07/2024"
  final String? effectiveTo; // null if currently active
  final String? amendedByAct; // e.g. "Act No. 45 of 2023"
  final String? repealedByAct;
  final String changeDescriptionEn;
  final String changeDescriptionHi;
  final String changeDescriptionMr;
  final String gazetteNotificationRef; // e.g. "Notification S.O. 1234(E)"
  final String officialUrl;
  final String lastVerifiedDate;

  const LegalVersionModel({
    required this.versionNumber,
    required this.effectiveFrom,
    this.effectiveTo,
    this.amendedByAct,
    this.repealedByAct,
    required this.changeDescriptionEn,
    required this.changeDescriptionHi,
    required this.changeDescriptionMr,
    required this.gazetteNotificationRef,
    required this.officialUrl,
    required this.lastVerifiedDate,
  });

  bool get isCurrent => effectiveTo == null;

  String getChangeDescription(String langCode) {
    if (langCode == 'mr') return changeDescriptionMr;
    if (langCode == 'hi') return changeDescriptionHi;
    return changeDescriptionEn;
  }

  Map<String, dynamic> toJson() {
    return {
      'versionNumber': versionNumber,
      'effectiveFrom': effectiveFrom,
      'effectiveTo': effectiveTo,
      'amendedByAct': amendedByAct,
      'repealedByAct': repealedByAct,
      'changeDescriptionEn': changeDescriptionEn,
      'changeDescriptionHi': changeDescriptionHi,
      'changeDescriptionMr': changeDescriptionMr,
      'gazetteNotificationRef': gazetteNotificationRef,
      'officialUrl': officialUrl,
      'lastVerifiedDate': lastVerifiedDate,
    };
  }

  factory LegalVersionModel.fromJson(Map<String, dynamic> json) {
    return LegalVersionModel(
      versionNumber: json['versionNumber'] as String? ?? 'Version 1.0',
      effectiveFrom: json['effectiveFrom'] as String? ?? '',
      effectiveTo: json['effectiveTo'] as String?,
      amendedByAct: json['amendedByAct'] as String?,
      repealedByAct: json['repealedByAct'] as String?,
      changeDescriptionEn: json['changeDescriptionEn'] as String? ?? '',
      changeDescriptionHi: json['changeDescriptionHi'] as String? ?? '',
      changeDescriptionMr: json['changeDescriptionMr'] as String? ?? '',
      gazetteNotificationRef: json['gazetteNotificationRef'] as String? ?? '',
      officialUrl: json['officialUrl'] as String? ?? '',
      lastVerifiedDate: json['lastVerifiedDate'] as String? ?? '',
    );
  }
}
