import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/legal_notice_model.dart';

final legalNoticeProvider = StateNotifierProvider<LegalNoticeNotifier, List<LegalNoticeModel>>((ref) {
  return LegalNoticeNotifier();
});

class LegalNoticeNotifier extends StateNotifier<List<LegalNoticeModel>> {
  LegalNoticeNotifier() : super(_initialNotices);

  static final List<LegalNoticeModel> _initialNotices = [
    LegalNoticeModel(
      id: 'ntc-1',
      noticeType: 'Recovery of Money / Payment Demand',
      senderName: 'M/s Vardhaman Logistics Pvt Ltd',
      senderAddress: 'Plot 42, Nariman Point, Mumbai 400021',
      senderMobile: '+91 98202 88472',
      recipientName: 'Apex Infra Projects Ltd (MD: R. C. Singhania)',
      recipientAddress: 'Sector 18, BKC, Bandra East, Mumbai 400051',
      advocateName: 'Adv. Rajeshwar Rao',
      barEnrollment: 'MAH/4829/2012',
      facts: 'Default in settling 12 outstanding freight transport tax invoices raised between October 2023 and February 2024 despite supply of goods receipt notes.',
      claimAmount: '8450000',
      curePeriodDays: 15,
      createdDate: DateTime(2023, 7, 20),
      status: 'Served',
    ),
  ];

  void addNotice(LegalNoticeModel notice) {
    state = [notice, ...state];
  }
}
