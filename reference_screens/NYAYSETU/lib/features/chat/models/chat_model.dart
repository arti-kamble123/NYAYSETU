class ChatMessageModel {
  final String id;
  final String senderId;
  final String senderName;
  final String text;
  final DateTime timestamp;
  final String? attachmentName;
  final String? attachmentType; // 'pdf', 'image'
  final bool isRead;

  const ChatMessageModel({
    required this.id,
    required this.senderId,
    required this.senderName,
    required this.text,
    required this.timestamp,
    this.attachmentName,
    this.attachmentType,
    this.isRead = true,
  });
}

class ChatThreadModel {
  final String id;
  final String participantName;
  final String participantRole; // 'Advocate' or 'Client'
  final String lastMessage;
  final DateTime lastMessageTime;
  final int unreadCount;
  final bool isOnline;
  final List<ChatMessageModel> messages;

  const ChatThreadModel({
    required this.id,
    required this.participantName,
    required this.participantRole,
    required this.lastMessage,
    required this.lastMessageTime,
    this.unreadCount = 0,
    this.isOnline = true,
    this.messages = const [],
  });
}
