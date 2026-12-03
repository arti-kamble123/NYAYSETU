import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/document_model.dart';

final documentProvider = StateNotifierProvider<DocumentNotifier, List<DocumentModel>>((ref) {
  return DocumentNotifier();
});

class DocumentNotifier extends StateNotifier<List<DocumentModel>> {
  DocumentNotifier() : super(_initialDocuments);

  static final List<DocumentModel> _initialDocuments = [
    DocumentModel(
      id: 'doc-1',
      title: 'Commercial Suit Verified Plaint.pdf',
      category: 'Court Documents',
      fileType: 'pdf',
      fileSizeBytes: 2450000,
      uploadDate: DateTime(2023, 8, 14),
      caseNumber: 'CS/1402/2023',
      isEncrypted: true,
      downloadUrl: 'https://vault.nyaysetu.in/secure/plaint_cs1402.pdf',
    ),
    DocumentModel(
      id: 'doc-2',
      title: 'Statutory 15-Day Demand Notice (Sec 138 NI Act).pdf',
      category: 'Legal Notices',
      fileType: 'pdf',
      fileSizeBytes: 840000,
      uploadDate: DateTime(2023, 11, 2),
      caseNumber: 'CC/318/2023',
      isEncrypted: true,
      downloadUrl: 'https://vault.nyaysetu.in/secure/notice_sec138.pdf',
    ),
    DocumentModel(
      id: 'doc-3',
      title: 'Vakalatnama Affirmation Scan.jpg',
      category: 'Case Documents',
      fileType: 'image',
      fileSizeBytes: 1250000,
      uploadDate: DateTime(2024, 1, 10),
      caseNumber: 'CRA/892/2024',
      isEncrypted: true,
      downloadUrl: 'https://vault.nyaysetu.in/secure/vakalatnama_scan.jpg',
    ),
    DocumentModel(
      id: 'doc-4',
      title: 'Aadhaar & PAN Card KYC Verification.pdf',
      category: 'Identity Documents',
      fileType: 'pdf',
      fileSizeBytes: 620000,
      uploadDate: DateTime(2024, 2, 1),
      isEncrypted: true,
      downloadUrl: 'https://vault.nyaysetu.in/secure/identity_kyc.pdf',
    ),
    DocumentModel(
      id: 'doc-5',
      title: 'Commercial Lease Deed Agreement.pdf',
      category: 'Agreements',
      fileType: 'pdf',
      fileSizeBytes: 3100000,
      uploadDate: DateTime(2024, 5, 12),
      isEncrypted: true,
      downloadUrl: 'https://vault.nyaysetu.in/secure/lease_deed.pdf',
    ),
  ];

  void addDocument(DocumentModel doc) {
    state = [doc, ...state];
  }

  void renameDocument(String id, String newTitle) {
    state = [
      for (final d in state)
        if (d.id == id) d.copyWith(title: newTitle) else d,
    ];
  }

  void deleteDocument(String id) {
    state = state.where((d) => d.id != id).toList();
  }
}
