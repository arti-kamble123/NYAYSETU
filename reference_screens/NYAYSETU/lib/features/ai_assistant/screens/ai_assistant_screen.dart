import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:share_plus/share_plus.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/nyaysetu_emblem.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/ai_message_model.dart';
import '../providers/ai_assistant_provider.dart';

class AiAssistantScreen extends ConsumerStatefulWidget {
  const AiAssistantScreen({super.key});

  @override
  ConsumerState<AiAssistantScreen> createState() => _AiAssistantScreenState();
}

class _AiAssistantScreenState extends ConsumerState<AiAssistantScreen> {
  final TextEditingController _queryController = TextEditingController();
  final ScrollController _scrollController = ScrollController();

  final List<String> _suggestedPrompts = [
    'What is an e-FIR and Zero FIR under BNSS?',
    'What are my rights upon police arrest?',
    'How to send a legal notice for cheque bounce?',
    'How do I file a consumer complaint on e-Daakhil?',
    'Difference between BNS and old IPC?',
  ];

  void _sendMessage([String? preset]) {
    final text = preset ?? _queryController.text.trim();
    if (text.isEmpty) return;

    final langCode = ref.read(localeProvider).languageCode;
    _queryController.clear();
    ref.read(aiAssistantProvider.notifier).sendUserQuery(text, langCode: langCode);

    Future.delayed(const Duration(milliseconds: 100), () {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent + 200,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final messages = ref.watch(aiAssistantProvider);

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('AI Legal Assistant', style: AppTypography.poppins(fontSize: 15, fontWeight: FontWeight.w700, color: Colors.white, height: 1.2)),
            Flexible(
              child: Text(
                'Statutory Information & Citations (न्याय मित्र)',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: AppTypography.poppins(fontSize: 11, color: AppColors.champagneGoldLight, height: 1.2),
              ),
            ),
          ],
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: Column(
          children: [
            // Statutory Disclaimer Notice
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              color: AppColors.champagneGold.withOpacity(0.12),
              child: Row(
                children: [
                  const Icon(Icons.info_outline_rounded, size: 16, color: AppColors.champagneGoldDark),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Information provided is statutory and verified from official Indian Acts. It does not replace legal counsel by an Advocate.',
                      style: AppTypography.poppins(fontSize: 11, color: AppColors.textPrimary, height: 1.3),
                    ),
                  ),
                ],
              ),
            ),

            // Messages List
            Expanded(
              child: ListView.separated(
                controller: _scrollController,
                padding: const EdgeInsets.all(16),
                itemCount: messages.length,
                separatorBuilder: (_, __) => const SizedBox(height: 14),
                itemBuilder: (context, index) {
                  final msg = messages[index];
                  return _buildMessageBubble(msg);
                },
              ),
            ),

            // Suggested Questions Bar
            SizedBox(
              height: 38,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 14),
                itemCount: _suggestedPrompts.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final prompt = _suggestedPrompts[index];
                  return ActionChip(
                    label: Text(prompt, style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w500, height: 1.2)),
                    backgroundColor: Colors.white,
                    side: const BorderSide(color: AppColors.borderGold),
                    onPressed: () => _sendMessage(prompt),
                  );
                },
              ),
            ),
            const SizedBox(height: 8),

            // Bottom Input Bar
            Container(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
              color: Colors.white,
              child: Row(
                children: [
                  IconButton(
                    icon: const Icon(Icons.mic_none_rounded, color: AppColors.primaryNavy),
                    tooltip: 'Voice Query',
                    onPressed: () {
                      _queryController.text = 'What is an FIR under BNSS?';
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Voice input simulated: "What is an FIR under BNSS?"')),
                      );
                    },
                  ),
                  Expanded(
                    child: TextField(
                      controller: _queryController,
                      decoration: const InputDecoration(
                        hintText: 'Ask any Indian law, right, section, or court process...',
                        contentPadding: EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                      ),
                      onSubmitted: (_) => _sendMessage(),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    decoration: const BoxDecoration(
                      color: AppColors.primaryNavy,
                      shape: BoxShape.circle,
                    ),
                    child: IconButton(
                      icon: const Icon(Icons.send_rounded, color: AppColors.champagneGold, size: 20),
                      onPressed: () => _sendMessage(),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMessageBubble(AiMessageModel msg) {
    final isAi = msg.sender == 'ai';

    return Align(
      alignment: isAi ? Alignment.centerLeft : Alignment.centerRight,
      child: Container(
        constraints: const BoxConstraints(maxWidth: 620),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isAi ? Colors.white : AppColors.primaryNavy,
          borderRadius: BorderRadius.only(
            topLeft: const Radius.circular(16),
            topRight: const Radius.circular(16),
            bottomLeft: Radius.circular(isAi ? 2 : 16),
            bottomRight: Radius.circular(isAi ? 16 : 2),
          ),
          border: isAi ? Border.all(color: AppColors.borderGold, width: 0.8) : null,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.04),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (isAi) ...[
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      const NyaySetuEmblem(size: 20, showHalo: false),
                      const SizedBox(width: 6),
                      Text(
                        'NyaySetu AI',
                        style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.2),
                      ),
                    ],
                  ),
                  Text(
                    DateFormat('hh:mm a').format(msg.timestamp),
                    style: AppTypography.poppins(fontSize: 10, color: AppColors.textMuted, height: 1.2),
                  ),
                ],
              ),
              const Divider(color: AppColors.dividerColor, height: 14),
            ],
            Text(
              msg.text,
              style: AppTypography.poppins(
                fontSize: 13,
                height: 1.5,
                color: isAi ? AppColors.textPrimary : Colors.white,
              ),
            ),
            if (isAi && msg.actName != null) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: AppColors.primaryNavy.withOpacity(0.04),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.champagneGold.withOpacity(0.4)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.verified_rounded, size: 14, color: AppColors.champagneGoldDark),
                        const SizedBox(width: 4),
                        Text(
                          'Verified Statutory Source',
                          style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.champagneGoldDark, height: 1.2),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Act: ${msg.actName}',
                      style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.primaryNavy, height: 1.2),
                    ),
                    if (msg.sectionOrArticle != null)
                      Text(
                        'Section/Article: ${msg.sectionOrArticle}',
                        style: AppTypography.poppins(fontSize: 11, color: AppColors.textSecondary, height: 1.2),
                      ),
                    Text(
                      'Source: ${msg.officialSource ?? "India Code"} (Verified ${msg.lastVerifiedDate ?? "2026"})',
                      style: AppTypography.poppins(fontSize: 10, fontStyle: FontStyle.italic, color: AppColors.textMuted, height: 1.2),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  IconButton(
                    icon: const Icon(Icons.copy_rounded, size: 16, color: AppColors.textMuted),
                    tooltip: 'Copy',
                    onPressed: () {
                      Clipboard.setData(ClipboardData(text: msg.text));
                      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Copied response.')));
                    },
                  ),
                  IconButton(
                    icon: const Icon(Icons.share_outlined, size: 16, color: AppColors.textMuted),
                    tooltip: 'Share',
                    onPressed: () => Share.share(msg.text),
                  ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}
