class LegalNewsModel {
  final String id;
  final String title;
  final String summary;
  final String category; // 'Supreme Court', 'High Courts', 'New Laws', 'Amendments'
  final DateTime publishedDate;
  final String source;
  final String officialUrl;

  const LegalNewsModel({
    required this.id,
    required this.title,
    required this.summary,
    required this.category,
    required this.publishedDate,
    required this.source,
    required this.officialUrl,
  });
}

class LegalTermModel {
  final String termEn;
  final String termHi;
  final String termMr;
  final String simpleMeaning;
  final String detailedExplanation;
  final String example;
  final String relevantAct;

  const LegalTermModel({
    required this.termEn,
    required this.termHi,
    required this.termMr,
    required this.simpleMeaning,
    required this.detailedExplanation,
    required this.example,
    required this.relevantAct,
  });
}
