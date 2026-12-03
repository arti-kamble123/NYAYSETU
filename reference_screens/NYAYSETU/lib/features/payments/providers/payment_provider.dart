import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/payment_model.dart';

final paymentProvider = StateNotifierProvider<PaymentNotifier, List<PaymentTransactionModel>>((ref) {
  return PaymentNotifier();
});

class PaymentNotifier extends StateNotifier<List<PaymentTransactionModel>> {
  PaymentNotifier() : super(_initialTransactions);

  static final List<PaymentTransactionModel> _initialTransactions = [
    PaymentTransactionModel(
      id: 'tx-1001',
      title: 'Consultation with Adv. Rajeshwar Rao',
      description: '45-Min Video Legal Advisory session',
      amount: 2500,
      date: DateTime.now().subtract(const Duration(days: 2)),
      status: 'Success',
      paymentMethod: 'UPI (Google Pay)',
      receiptNumber: 'NYAY-REC-2026-8941',
    ),
    PaymentTransactionModel(
      id: 'tx-1002',
      title: 'Advocate Professional Plan Subscription',
      description: 'Annual practice management, unlimited eCourts sync',
      amount: 14999,
      date: DateTime.now().subtract(const Duration(days: 15)),
      status: 'Success',
      paymentMethod: 'HDFC Corporate Net Banking',
      receiptNumber: 'NYAY-REC-2026-4421',
    ),
    PaymentTransactionModel(
      id: 'tx-1003',
      title: 'Legal Notice Generation Fee',
      description: 'Commercial Recovery Notice formal draft',
      amount: 999,
      date: DateTime.now().subtract(const Duration(days: 28)),
      status: 'Success',
      paymentMethod: 'Credit Card (Visa)',
      receiptNumber: 'NYAY-REC-2026-2109',
    ),
  ];

  void addTransaction(PaymentTransactionModel tx) {
    state = [tx, ...state];
  }
}

final subscriptionPlansProvider = Provider<List<SubscriptionPlanModel>>((ref) {
  return const [
    SubscriptionPlanModel(
      id: 'plan-free',
      name: 'Citizen Basic',
      monthlyPrice: 0,
      yearlyPrice: 0,
      targetAudience: 'Citizens & General Public',
      features: [
        'Full access to Constitution & Indian Acts',
        'Directory of verified Advocates',
        'Basic AI legal information queries',
        'Emergency 24x7 legal helpline directory',
        '1 encrypted document in vault',
      ],
      isPopular: false,
    ),
    SubscriptionPlanModel(
      id: 'plan-pro',
      name: 'Advocate Professional',
      monthlyPrice: 1499,
      yearlyPrice: 14999,
      targetAudience: 'Individual Advocates & Litigators',
      features: [
        'Unlimited Case & CNR Management',
        'Automatic eCourts Hearing Tracking',
        'Encrypted Document Vault (50 GB)',
        'Legal Notice Generator with Word/PDF export',
        'Advocate Directory Verified Gold Badge',
        'Secure Client Video & Audio Rooms',
      ],
      isPopular: true,
    ),
    SubscriptionPlanModel(
      id: 'plan-firm',
      name: 'Law Firm & Enterprise',
      monthlyPrice: 4999,
      yearlyPrice: 49999,
      targetAudience: 'Multi-Partner Firms & Corporate Counsel',
      features: [
        'Up to 15 Associate Accounts & Role Controls',
        'Practice Revenue & Billing Invoicing',
        'Centralized Court Cause List Monitor',
        'Custom Letterhead & Watermarking',
        'Dedicated Priority Relationship Manager',
        'Full Audit Logs & Compliance Export',
      ],
      isPopular: false,
    ),
  ];
});
