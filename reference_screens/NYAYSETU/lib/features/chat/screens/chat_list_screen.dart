import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/empty_state_view.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/chat_model.dart';
import '../providers/chat_provider.dart';

class ChatListScreen extends ConsumerWidget {
  const ChatListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final threads = ref.watch(chatProvider);

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Confidential Legal Messages'),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: threads.isEmpty
            ? const EmptyStateView(
                title: 'No Active Messages',
                message: 'Your privileged communications with appointed advocates will appear here.',
                icon: Icons.chat_bubble_outline_rounded,
              )
            : ListView.separated(
                padding: const EdgeInsets.all(16),
                itemCount: threads.length,
                separatorBuilder: (_, __) => const SizedBox(height: 10),
                itemBuilder: (context, index) {
                  final thread = threads[index];
                  return _buildThreadCard(context, thread);
                },
              ),
      ),
    );
  }

  Widget _buildThreadCard(BuildContext context, ChatThreadModel thread) {
    return LuxuryCard(
      onTap: () => context.push('/chat-conversation', extra: thread),
      child: Row(
        children: [
          Stack(
            children: [
              Container(
                width: 50,
                height: 50,
                decoration: const BoxDecoration(shape: BoxShape.circle, color: AppColors.primaryNavy),
                child: const Icon(Icons.person, color: AppColors.champagneGold, size: 28),
              ),
              if (thread.isOnline)
                Positioned(
                  right: 2,
                  bottom: 2,
                  child: Container(
                    width: 12,
                    height: 12,
                    decoration: BoxDecoration(
                      color: AppColors.statusSuccess,
                      shape: BoxShape.circle,
                      border: Border.all(color: Colors.white, width: 2),
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        thread.participantName,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AppTypography.poppins(
                          fontSize: 14.5,
                          fontWeight: FontWeight.w700,
                          color: AppColors.primaryNavy,
                          height: 1.25,
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      DateFormat('hh:mm a').format(thread.lastMessageTime),
                      style: AppTypography.poppins(
                        fontSize: 11,
                        color: AppColors.textMuted,
                        height: 1.2,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 3),
                Text(
                  thread.lastMessage,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTypography.poppins(
                    fontSize: 12.5,
                    color: thread.unreadCount > 0 ? AppColors.textPrimary : AppColors.textSecondary,
                    fontWeight: thread.unreadCount > 0 ? FontWeight.w600 : FontWeight.normal,
                    height: 1.3,
                  ),
                ),
              ],
            ),
          ),
          if (thread.unreadCount > 0) ...[
            const SizedBox(width: 8),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 4),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(12),
                color: AppColors.champagneGold,
              ),
              child: Text(
                '${thread.unreadCount}',
                style: AppTypography.poppins(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w800,
                  color: AppColors.primaryNavy,
                  height: 1.1,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
