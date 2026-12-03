import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:share_plus/share_plus.dart';
import 'package:uuid/uuid.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/empty_state_view.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/document_model.dart';
import '../providers/document_provider.dart';

class DocumentVaultScreen extends ConsumerStatefulWidget {
  const DocumentVaultScreen({super.key});

  @override
  ConsumerState<DocumentVaultScreen> createState() => _DocumentVaultScreenState();
}

class _DocumentVaultScreenState extends ConsumerState<DocumentVaultScreen> {
  String _searchQuery = '';
  String _selectedCategory = 'ALL';

  final List<String> _categories = [
    'ALL',
    'Case Documents',
    'Court Documents',
    'Legal Notices',
    'Identity Documents',
    'Agreements',
  ];

  String _getCategoryLabel(String cat, String langCode, AppLocalizations l10n) {
    if (cat == 'ALL') {
      return langCode == 'mr' ? 'सर्व दस्तऐवज' : (langCode == 'hi' ? 'सभी दस्तावेज' : 'All Files');
    }
    if (langCode == 'mr') {
      switch (cat) {
        case 'Case Documents':
          return 'केस कागदपत्रे';
        case 'Court Documents':
          return 'न्यायालयीन आदेश';
        case 'Legal Notices':
          return 'कायदेशीर नोटीस';
        case 'Identity Documents':
          return 'ओळखपत्र';
        case 'Agreements':
          return 'करार व प्रतिज्ञापत्र';
        default:
          return cat;
      }
    } else if (langCode == 'hi') {
      switch (cat) {
        case 'Case Documents':
          return 'केस दस्तावेज';
        case 'Court Documents':
          return 'न्यायालयीन आदेश';
        case 'Legal Notices':
          return 'कानूनी नोटिस';
        case 'Identity Documents':
          return 'पहचान पत्र';
        case 'Agreements':
          return 'समझौते व शपथपत्र';
        default:
          return cat;
      }
    }
    return cat;
  }

  void _showUploadDialog(AppLocalizations l10n) {
    final titleController = TextEditingController();
    String category = 'Case Documents';
    String fileType = 'pdf';

    showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          title: Text(l10n.uploadDocument, style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 16)),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextField(
                controller: titleController,
                decoration: InputDecoration(
                  labelText: '${l10n.documentName} *',
                  hintText: 'e.g. Rejoinder Affidavit.pdf',
                ),
              ),
              const SizedBox(height: 14),
              DropdownButtonFormField<String>(
                initialValue: category,
                decoration: InputDecoration(labelText: l10n.category),
                items: _categories.where((c) => c != 'ALL').map((c) => DropdownMenuItem(value: c, child: Text(c))).toList(),
                onChanged: (val) => setDialogState(() => category = val!),
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () => setDialogState(() => fileType = 'pdf'),
                      icon: const Icon(Icons.picture_as_pdf, size: 16),
                      label: const Text('PDF'),
                      style: OutlinedButton.styleFrom(
                        backgroundColor: fileType == 'pdf' ? AppColors.champagneGold.withValues(alpha: 0.15) : null,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton.icon(
                      onPressed: () => setDialogState(() => fileType = 'image'),
                      icon: const Icon(Icons.image, size: 16),
                      label: const Text('Image'),
                      style: OutlinedButton.styleFrom(
                        backgroundColor: fileType == 'image' ? AppColors.champagneGold.withValues(alpha: 0.15) : null,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx),
              child: Text(l10n.cancel),
            ),
            ElevatedButton(
              onPressed: () {
                if (titleController.text.trim().isEmpty) return;
                final newDoc = DocumentModel(
                  id: const Uuid().v4(),
                  title: titleController.text.trim().endsWith('.pdf') || titleController.text.trim().endsWith('.jpg')
                      ? titleController.text.trim()
                      : '${titleController.text.trim()}.${fileType == "pdf" ? "pdf" : "jpg"}',
                  category: category,
                  fileType: fileType,
                  fileSizeBytes: 1840000,
                  uploadDate: DateTime.now(),
                  isEncrypted: true,
                  downloadUrl: 'https://vault.nyaysetu.in/secure/doc-${const Uuid().v4().substring(0, 6)}',
                );

                ref.read(documentProvider.notifier).addDocument(newDoc);
                Navigator.pop(ctx);
              },
              child: Text(l10n.save),
            ),
          ],
        ),
      ),
    );
  }

  void _showRenameDialog(DocumentModel doc, AppLocalizations l10n) {
    final controller = TextEditingController(text: doc.title);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(l10n.documentName, style: AppTypography.poppins(fontWeight: FontWeight.w700, fontSize: 16)),
        content: TextField(
          controller: controller,
          decoration: InputDecoration(labelText: l10n.documentName),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: Text(l10n.cancel)),
          ElevatedButton(
            onPressed: () {
              if (controller.text.trim().isNotEmpty) {
                ref.read(documentProvider.notifier).renameDocument(doc.id, controller.text.trim());
                Navigator.pop(ctx);
              }
            },
            child: Text(l10n.save),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final docs = ref.watch(documentProvider);
    final l10n = AppLocalizations.of(context)!;
    final langCode = ref.watch(localeProvider).languageCode;

    final filtered = docs.where((doc) {
      final matchesQuery = _searchQuery.isEmpty ||
          doc.title.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          doc.category.toLowerCase().contains(_searchQuery.toLowerCase()) ||
          (doc.caseNumber?.toLowerCase().contains(_searchQuery.toLowerCase()) ?? false);

      final matchesCat = _selectedCategory == 'ALL' || doc.category == _selectedCategory;

      return matchesQuery && matchesCat;
    }).toList();

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(l10n.documentVault),
        actions: [
          IconButton(
            icon: const Icon(Icons.cloud_upload_outlined, color: AppColors.champagneGold),
            tooltip: l10n.uploadDocument,
            onPressed: () => _showUploadDialog(l10n),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showUploadDialog(l10n),
        backgroundColor: AppColors.primaryNavy,
        icon: const Icon(Icons.add, color: AppColors.champagneGold),
        label: Text(l10n.uploadDocument, style: AppTypography.poppins(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13)),
      ),
      body: ResponsiveContainer(
        maxWidth: 850,
        child: Column(
          children: [
            // Search Bar
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
              child: TextField(
                onChanged: (val) => setState(() => _searchQuery = val),
                decoration: InputDecoration(
                  hintText: l10n.search,
                  prefixIcon: const Icon(Icons.search, color: AppColors.primaryNavy),
                  suffixIcon: _searchQuery.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.clear, size: 18),
                          onPressed: () => setState(() => _searchQuery = ''),
                        )
                      : null,
                ),
              ),
            ),

            // Category Filter Chips
            SizedBox(
              height: 44,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: _categories.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final cat = _categories[index];
                  final isSelected = _selectedCategory == cat;
                  return ChoiceChip(
                    label: Text(_getCategoryLabel(cat, langCode, l10n)),
                    selected: isSelected,
                    onSelected: (_) => setState(() => _selectedCategory = cat),
                    selectedColor: AppColors.primaryNavy,
                    backgroundColor: Colors.white,
                    labelStyle: AppTypography.poppins(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: isSelected ? Colors.white : AppColors.textSecondary,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(20),
                      side: BorderSide(
                        color: isSelected ? AppColors.champagneGold : AppColors.borderLight,
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 10),

            // Document List
            Expanded(
              child: filtered.isEmpty
                  ? EmptyStateView(
                      title: l10n.noDataFound,
                      message: l10n.uploadDocument,
                      icon: Icons.shield_rounded,
                      actionLabel: l10n.uploadDocument,
                      onActionPressed: () => _showUploadDialog(l10n),
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(16, 4, 16, 80),
                      itemCount: filtered.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 10),
                      itemBuilder: (context, index) {
                        final doc = filtered[index];
                        return _buildDocumentCard(doc, langCode, l10n);
                      },
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDocumentCard(DocumentModel doc, String langCode, AppLocalizations l10n) {
    return LuxuryCard(
      onTap: () => context.push('/document-preview', extra: doc),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: doc.fileType == 'pdf'
                  ? AppColors.statusError.withValues(alpha: 0.12)
                  : AppColors.royalBlue.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(
              doc.fileType == 'pdf' ? Icons.picture_as_pdf_rounded : Icons.image_rounded,
              color: doc.fileType == 'pdf' ? AppColors.statusError : AppColors.royalBlue,
              size: 26,
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  doc.title,
                  style: AppTypography.poppins(fontSize: 13.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.25),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 2),
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        '${_getCategoryLabel(doc.category, langCode, l10n)} • ${doc.formattedSize}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textMuted, height: 1.2),
                      ),
                    ),
                    const SizedBox(width: 6),
                    const Icon(Icons.lock_rounded, size: 12, color: AppColors.champagneGoldDark),
                  ],
                ),
                if (doc.caseNumber != null) ...[
                  const SizedBox(height: 2),
                  Text(
                    '${l10n.caseNumber}: ${doc.caseNumber}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.royalBlue, height: 1.2),
                  ),
                ],
              ],
            ),
          ),
          PopupMenuButton<String>(
            icon: const Icon(Icons.more_vert_rounded, color: AppColors.textSecondary),
            onSelected: (action) {
              if (action == 'preview') {
                context.push('/document-preview', extra: doc);
              } else if (action == 'share') {
                Share.share('NyaySetu: ${doc.downloadUrl}');
              } else if (action == 'rename') {
                _showRenameDialog(doc, l10n);
              } else if (action == 'delete') {
                ref.read(documentProvider.notifier).deleteDocument(doc.id);
              }
            },
            itemBuilder: (context) => [
              PopupMenuItem(value: 'preview', child: Text(l10n.viewProfile)),
              PopupMenuItem(value: 'share', child: Text(l10n.verifiedSource)),
              PopupMenuItem(value: 'rename', child: Text(l10n.documentName)),
              const PopupMenuItem(value: 'delete', child: Text('Delete', style: TextStyle(color: Colors.red))),
            ],
          ),
        ],
      ),
    );
  }
}
