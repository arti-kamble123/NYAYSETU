class LegalNoticeModel {
  final String id;
  final String noticeType;
  final String senderName;
  final String senderAddress;
  final String senderMobile;
  final String recipientName;
  final String recipientAddress;
  final String advocateName;
  final String barEnrollment;
  final String facts;
  final String claimAmount;
  final int curePeriodDays;
  final DateTime createdDate;
  final String status; // 'Draft', 'Finalized', 'Served'

  const LegalNoticeModel({
    required this.id,
    required this.noticeType,
    required this.senderName,
    required this.senderAddress,
    required this.senderMobile,
    required this.recipientName,
    required this.recipientAddress,
    required this.advocateName,
    required this.barEnrollment,
    required this.facts,
    required this.claimAmount,
    required this.curePeriodDays,
    required this.createdDate,
    this.status = 'Draft',
  });
}
