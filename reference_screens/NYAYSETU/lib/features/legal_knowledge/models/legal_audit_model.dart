class LegalAuditLog {
  final String id;
  final String entityType; // "Act", "Section", "Rule", "Notification", "Amendment"
  final String entityId;
  final String entityTitle;
  final String action; // "CREATE", "UPDATE", "REPEAL", "VERIFY", "PUBLISH", "UNPUBLISH"
  final String updatedBy; // e.g. "Admin Legal Registrar (ID: ADV-MUM-4821)"
  final DateTime updatedAt;
  final String source; // Official Government Gazette URL or notification number
  final String previousVersion; // e.g. "Version 1.0"
  final String newVersion; // e.g. "Version 1.1"
  final String changeDescription;
  final String reviewStatus; // "Verified", "Needs Review", "Approved", "Published", "Unpublished"

  const LegalAuditLog({
    required this.id,
    required this.entityType,
    required this.entityId,
    required this.entityTitle,
    required this.action,
    required this.updatedBy,
    required this.updatedAt,
    required this.source,
    required this.previousVersion,
    required this.newVersion,
    required this.changeDescription,
    required this.reviewStatus,
  });

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'entityType': entityType,
      'entityId': entityId,
      'entityTitle': entityTitle,
      'action': action,
      'updatedBy': updatedBy,
      'updatedAt': updatedAt.toIso8601String(),
      'source': source,
      'previousVersion': previousVersion,
      'newVersion': newVersion,
      'changeDescription': changeDescription,
      'reviewStatus': reviewStatus,
    };
  }

  factory LegalAuditLog.fromJson(Map<String, dynamic> json) {
    return LegalAuditLog(
      id: json['id'] as String,
      entityType: json['entityType'] as String,
      entityId: json['entityId'] as String,
      entityTitle: json['entityTitle'] as String,
      action: json['action'] as String,
      updatedBy: json['updatedBy'] as String,
      updatedAt: DateTime.parse(json['updatedAt'] as String),
      source: json['source'] as String,
      previousVersion: json['previousVersion'] as String,
      newVersion: json['newVersion'] as String,
      changeDescription: json['changeDescription'] as String,
      reviewStatus: json['reviewStatus'] as String,
    );
  }
}
