class PaymentTransactionModel {
  final String id;
  final String title;
  final String description;
  final double amount;
  final DateTime date;
  final String status; // 'Success', 'Pending', 'Failed', 'Refunded'
  final String paymentMethod; // 'UPI (GPay / PhonePe)', 'Credit Card', 'Net Banking', 'NEFT/RTGS'
  final String receiptNumber;

  const PaymentTransactionModel({
    required this.id,
    required this.title,
    required this.description,
    required this.amount,
    required this.date,
    required this.status,
    required this.paymentMethod,
    required this.receiptNumber,
  });
}

class SubscriptionPlanModel {
  final String id;
  final String name;
  final double monthlyPrice;
  final double yearlyPrice;
  final String targetAudience;
  final List<String> features;
  final bool isPopular;

  const SubscriptionPlanModel({
    required this.id,
    required this.name,
    required this.monthlyPrice,
    required this.yearlyPrice,
    required this.targetAudience,
    required this.features,
    this.isPopular = false,
  });
}
