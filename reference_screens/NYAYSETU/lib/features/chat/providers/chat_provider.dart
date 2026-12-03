import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:uuid/uuid.dart';
import '../models/chat_model.dart';

final chatProvider = StateNotifierProvider<ChatNotifier, List<ChatThreadModel>>((ref) {
  return ChatNotifier();
});

class ChatNotifier extends StateNotifier<List<ChatThreadModel>> {
  ChatNotifier() : super(_initialThreads);

  static final List<ChatThreadModel> _initialThreads = [
    ChatThreadModel(
      id: 'thread-1',
      participantName: 'Adv. Rajeshwar Rao',
      participantRole: 'Advocate',
      lastMessage: 'The Commercial Suit summons have been served. Hearing listed for 10 Dec.',
      lastMessageTime: DateTime.now().subtract(const Duration(minutes: 25)),
      unreadCount: 1,
      isOnline: true,
      messages: [
        ChatMessageModel(
          id: 'm1',
          senderId: 'client-1',
          senderName: 'Sunil Patil',
          text: 'Good afternoon Adv. Rao, have the defendants filed their appearance yet?',
          timestamp: DateTime.now().subtract(const Duration(hours: 2)),
          isRead: true,
        ),
        ChatMessageModel(
          id: 'm2',
          senderId: 'adv-1',
          senderName: 'Adv. Rajeshwar Rao',
          text: 'No, their 10-day limitation expired yesterday. We are moving an application for decree ex-parte.',
          timestamp: DateTime.now().subtract(const Duration(hours: 1, minutes: 15)),
          isRead: true,
        ),
        ChatMessageModel(
          id: 'm3',
          senderId: 'adv-1',
          senderName: 'Adv. Rajeshwar Rao',
          text: 'The Commercial Suit summons have been served. Hearing listed for 10 Dec.',
          timestamp: DateTime.now().subtract(const Duration(minutes: 25)),
          attachmentName: 'service_affidavit_bailiff.pdf',
          attachmentType: 'pdf',
          isRead: false,
        ),
      ],
    ),
    ChatThreadModel(
      id: 'thread-2',
      participantName: 'Adv. Priya Deshmukh',
      participantRole: 'Advocate',
      lastMessage: 'Please upload the registered tenancy agreement copy.',
      lastMessageTime: DateTime.now().subtract(const Duration(days: 1)),
      unreadCount: 0,
      isOnline: false,
      messages: [
        ChatMessageModel(
          id: 'm201',
          senderId: 'adv-4',
          senderName: 'Adv. Priya Deshmukh',
          text: 'Please upload the registered tenancy agreement copy.',
          timestamp: DateTime.now().subtract(const Duration(days: 1)),
          isRead: true,
        ),
      ],
    ),
  ];

  void sendMessage(String threadId, String text, {String? attachmentName, String? attachmentType}) {
    final newMsg = ChatMessageModel(
      id: const Uuid().v4(),
      senderId: 'self',
      senderName: 'Me',
      text: text,
      timestamp: DateTime.now(),
      attachmentName: attachmentName,
      attachmentType: attachmentType,
      isRead: true,
    );

    state = [
      for (final t in state)
        if (t.id == threadId)
          ChatThreadModel(
            id: t.id,
            participantName: t.participantName,
            participantRole: t.participantRole,
            lastMessage: text,
            lastMessageTime: DateTime.now(),
            unreadCount: 0,
            isOnline: t.isOnline,
            messages: [...t.messages, newMsg],
          )
        else
          t,
    ];
  }
}
