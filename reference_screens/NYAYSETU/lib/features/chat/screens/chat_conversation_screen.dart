import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/chat_model.dart';
import '../providers/chat_provider.dart';

class ChatConversationScreen extends ConsumerStatefulWidget {
  final ChatThreadModel thread;

  const ChatConversationScreen({super.key, required this.thread});

  @override
  ConsumerState<ChatConversationScreen> createState() => _ChatConversationScreenState();
}

class _ChatConversationScreenState extends ConsumerState<ChatConversationScreen> {
  final TextEditingController _msgController = TextEditingController();
  final ScrollController _scrollController = ScrollController();

  void _send() {
    final text = _msgController.text.trim();
    if (text.isEmpty) return;

    _msgController.clear();
    ref.read(chatProvider.notifier).sendMessage(widget.thread.id, text);

    Future.delayed(const Duration(milliseconds: 100), () {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent + 120,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  void _attachDocument() {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Attach Encrypted Legal File', style: GoogleFonts.poppins(fontWeight: FontWeight.w700, fontSize: 15)),
            const SizedBox(height: 16),
            ListTile(
              leading: const Icon(Icons.picture_as_pdf, color: AppColors.statusError),
              title: const Text('Court Pleading / Notice (PDF)'),
              onTap: () {
                Navigator.pop(ctx);
                ref.read(chatProvider.notifier).sendMessage(
                      widget.thread.id,
                      'Here is the verified court notice copy for your review.',
                      attachmentName: 'statutory_notice_affidavit.pdf',
                      attachmentType: 'pdf',
                    );
              },
            ),
            ListTile(
              leading: const Icon(Icons.image, color: AppColors.royalBlue),
              title: const Text('Evidence / Cheque Photo'),
              onTap: () {
                Navigator.pop(ctx);
                ref.read(chatProvider.notifier).sendMessage(
                      widget.thread.id,
                      'Attached is the high-resolution cheque scan showing return stamp.',
                      attachmentName: 'cheque_return_memo.jpg',
                      attachmentType: 'image',
                    );
              },
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final allThreads = ref.watch(chatProvider);
    final currentThread = allThreads.firstWhere(
      (t) => t.id == widget.thread.id,
      orElse: () => widget.thread,
    );

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(currentThread.participantName, style: GoogleFonts.poppins(fontSize: 14.5, fontWeight: FontWeight.w700)),
            Text(
              '${currentThread.participantRole} • Encrypted Privileged Channel',
              style: GoogleFonts.poppins(fontSize: 11, color: AppColors.champagneGoldLight),
            ),
          ],
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.videocam_outlined, color: AppColors.champagneGold),
            tooltip: 'Video Consult Call',
            onPressed: () => context.push('/consultations'),
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: Column(
          children: [
            // E2E Notice
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              color: AppColors.primaryNavy.withOpacity(0.06),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.lock_rounded, size: 12, color: AppColors.champagneGoldDark),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      'Attorney-Client Privileged Communication (Sec 126 Evidence Act / BSA)',
                      textAlign: TextAlign.center,
                      style: GoogleFonts.poppins(fontSize: 10.5, color: AppColors.textSecondary),
                    ),
                  ),
                ],
              ),
            ),

            // Messages
            Expanded(
              child: ListView.separated(
                controller: _scrollController,
                padding: const EdgeInsets.all(16),
                itemCount: currentThread.messages.length,
                separatorBuilder: (_, __) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final msg = currentThread.messages[index];
                  final isSelf = msg.senderId == 'self' || msg.senderId == 'client-1';

                  return Align(
                    alignment: isSelf ? Alignment.centerRight : Alignment.centerLeft,
                    child: Container(
                      constraints: const BoxConstraints(maxWidth: 550),
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: isSelf ? AppColors.primaryNavy : Colors.white,
                        borderRadius: BorderRadius.circular(14),
                        border: isSelf ? null : Border.all(color: AppColors.borderLight),
                        boxShadow: [
                          BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 6, offset: const Offset(0, 2)),
                        ],
                      ),
                      child: Column(
                        crossAxisAlignment: isSelf ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                        children: [
                          Text(
                            msg.text,
                            style: GoogleFonts.poppins(fontSize: 13, color: isSelf ? Colors.white : AppColors.textPrimary),
                          ),
                          if (msg.attachmentName != null) ...[
                            const SizedBox(height: 8),
                            Container(
                              padding: const EdgeInsets.all(8),
                              decoration: BoxDecoration(
                                color: isSelf ? Colors.white.withOpacity(0.12) : AppColors.primaryNavy.withOpacity(0.06),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(
                                    msg.attachmentType == 'pdf' ? Icons.picture_as_pdf : Icons.image,
                                    size: 18,
                                    color: isSelf ? AppColors.champagneGoldLight : AppColors.primaryNavy,
                                  ),
                                  const SizedBox(width: 8),
                                  Flexible(
                                    child: Text(
                                      msg.attachmentName!,
                                      style: GoogleFonts.poppins(
                                        fontSize: 11.5,
                                        fontWeight: FontWeight.w600,
                                        color: isSelf ? Colors.white : AppColors.primaryNavy,
                                      ),
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                          const SizedBox(height: 4),
                          Text(
                            DateFormat('hh:mm a').format(msg.timestamp),
                            style: GoogleFonts.poppins(
                              fontSize: 9.5,
                              color: isSelf ? Colors.white60 : AppColors.textMuted,
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),

            // Input Bar
            Container(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
              color: Colors.white,
              child: Row(
                children: [
                  IconButton(
                    icon: const Icon(Icons.attach_file_rounded, color: AppColors.primaryNavy),
                    onPressed: _attachDocument,
                  ),
                  Expanded(
                    child: TextField(
                      controller: _msgController,
                      decoration: const InputDecoration(
                        hintText: 'Type your message...',
                        contentPadding: EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                      ),
                      onSubmitted: (_) => _send(),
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
                      onPressed: _send,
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
}
