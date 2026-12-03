class AiMessageModel {
  final String id;
  final String sender; // 'user' or 'ai'
  final String text;
  final DateTime timestamp;
  final String? actName;
  final String? sectionOrArticle;
  final String? officialSource;
  final String? lastVerifiedDate;
  final bool isVerifiedSource;

  const AiMessageModel({
    required this.id,
    required this.sender,
    required this.text,
    required this.timestamp,
    this.actName,
    this.sectionOrArticle,
    this.officialSource,
    this.lastVerifiedDate,
    this.isVerifiedSource = true,
  });
}
