import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/payment_model.dart';
import '../providers/payment_provider.dart';

class SubscriptionPlansScreen extends ConsumerStatefulWidget {
  const SubscriptionPlansScreen({super.key});

  @override
  ConsumerState<SubscriptionPlansScreen> createState() => _SubscriptionPlansScreenState();
}

class _SubscriptionPlansScreenState extends ConsumerState<SubscriptionPlansScreen> {
  bool _isYearly = true;

  @override
  Widget build(BuildContext context) {
    final plans = ref.watch(subscriptionPlansProvider);

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('NyaySetu Membership & Plans'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Text(
                'Enterprise-Grade Legal Infrastructure',
                textAlign: TextAlign.center,
                style: AppTypography.poppins(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: AppColors.primaryNavy,
                  height: 1.3,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                'Select the ideal tier for your advocacy practice or legal workflow',
                textAlign: TextAlign.center,
                style: GoogleFonts.poppins(fontSize: 12.5, color: AppColors.textSecondary),
              ),
              const SizedBox(height: 16),

              // Billing toggle
              Container(
                decoration: BoxDecoration(
                  color: Colors.grey.shade200,
                  borderRadius: BorderRadius.circular(20),
                ),
                padding: const EdgeInsets.all(4),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    InkWell(
                      onTap: () => setState(() => _isYearly = false),
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        decoration: BoxDecoration(
                          color: !_isYearly ? AppColors.primaryNavy : Colors.transparent,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Text(
                          'Monthly Billing',
                          style: GoogleFonts.poppins(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: !_isYearly ? Colors.white : AppColors.textSecondary,
                          ),
                        ),
                      ),
                    ),
                    InkWell(
                      onTap: () => setState(() => _isYearly = true),
                      borderRadius: BorderRadius.circular(16),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        decoration: BoxDecoration(
                          color: _isYearly ? AppColors.primaryNavy : Colors.transparent,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Text(
                          'Annual (Save 20%)',
                          style: GoogleFonts.poppins(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: _isYearly ? Colors.white : AppColors.textSecondary,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Plans list
              ...plans.map((plan) => Padding(
                    padding: const EdgeInsets.only(bottom: 16),
                    child: _buildPlanCard(plan),
                  )),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPlanCard(SubscriptionPlanModel plan) {
    final price = _isYearly ? plan.yearlyPrice : plan.monthlyPrice;
    final period = _isYearly ? '/year' : '/month';

    return LuxuryCard(
      hasGoldBorder: plan.isPopular,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  plan.name,
                  style: GoogleFonts.poppins(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                ),
              ),
              if (plan.isPopular) ...[
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                  decoration: BoxDecoration(
                    color: AppColors.champagneGold,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    'MOST POPULAR',
                    style: GoogleFonts.poppins(fontSize: 9.5, fontWeight: FontWeight.w800, color: AppColors.primaryNavy),
                  ),
                ),
              ],
            ],
          ),
          const SizedBox(height: 4),
          Text(plan.targetAudience, style: GoogleFonts.poppins(fontSize: 11.5, color: AppColors.textSecondary)),
          const SizedBox(height: 12),

          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Text(
                price == 0 ? 'Free' : '₹${price.toInt()}',
                style: GoogleFonts.poppins(fontSize: 26, fontWeight: FontWeight.w800, color: AppColors.primaryNavy),
              ),
              if (price > 0)
                Text(
                  ' $period',
                  style: GoogleFonts.poppins(fontSize: 12, color: AppColors.textMuted),
                ),
            ],
          ),
          const Divider(height: 20, color: AppColors.dividerColor),

          ...plan.features.map((feat) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Row(
                  children: [
                    const Icon(Icons.check_circle_rounded, size: 16, color: AppColors.statusSuccess),
                    const SizedBox(width: 8),
                    Expanded(child: Text(feat, style: GoogleFonts.poppins(fontSize: 12.5, color: AppColors.textPrimary))),
                  ],
                ),
              )),
          const SizedBox(height: 14),

          SizedBox(
            width: double.infinity,
            height: 46,
            child: ElevatedButton(
              onPressed: () {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text('Selected ${plan.name} plan. Forwarding to secure payment checkout...'),
                    backgroundColor: AppColors.statusSuccess,
                  ),
                );
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: plan.isPopular ? AppColors.champagneGold : AppColors.primaryNavy,
                foregroundColor: plan.isPopular ? AppColors.primaryNavy : Colors.white,
              ),
              child: Text(
                price == 0 ? 'Current Plan' : 'Subscribe to ${plan.name}',
                style: GoogleFonts.poppins(fontWeight: FontWeight.w700),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
