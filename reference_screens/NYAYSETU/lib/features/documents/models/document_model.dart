class DocumentModel {
  final String id;
  final String title;
  final String category; // 'Case Documents', 'Identity Documents', 'Court Documents', 'Legal Notices', 'Agreements', 'Certificates'
  final String fileType; // 'pdf', 'image', 'scan'
  final int fileSizeBytes;
  final DateTime uploadDate;
  final String? caseNumber;
  final bool isEncrypted;
  final String downloadUrl;

  const DocumentModel({
    required this.id,
    required this.title,
    required this.category,
    required this.fileType,
    required this.fileSizeBytes,
    required this.uploadDate,
    this.caseNumber,
    this.isEncrypted = true,
    required this.downloadUrl,
  });

  String get formattedSize {
    if (fileSizeBytes < 1024) return '$fileSizeBytes B';
    if (fileSizeBytes < 1024 * 1024) return '${(fileSizeBytes / 1024).toStringAsFixed(1)} KB';
    return '${(fileSizeBytes / (1024 * 1024)).toStringAsFixed(1)} MB';
  }

  DocumentModel copyWith({
    String? id,
    String? title,
    String? category,
    String? fileType,
    int? fileSizeBytes,
    DateTime? uploadDate,
    String? caseNumber,
    bool? isEncrypted,
    String? downloadUrl,
  }) {
    return DocumentModel(
      id: id ?? this.id,
      title: title ?? this.title,
      category: category ?? this.category,
      fileType: fileType ?? this.fileType,
      fileSizeBytes: fileSizeBytes ?? this.fileSizeBytes,
      uploadDate: uploadDate ?? this.uploadDate,
      caseNumber: caseNumber ?? this.caseNumber,
      isEncrypted: isEncrypted ?? this.isEncrypted,
      downloadUrl: downloadUrl ?? this.downloadUrl,
    );
  }
}
