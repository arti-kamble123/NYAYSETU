import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';

class PerformanceChartWidget extends StatelessWidget {
  const PerformanceChartWidget({super.key});

  @override
  Widget build(BuildContext context) {
    return LuxuryCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  'Case & Practice Performance',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTypography.poppins(
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                    color: AppColors.primaryNavy,
                    height: 1.25,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: AppColors.champagneGold.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  'FY 2026-27',
                  style: AppTypography.poppins(
                    fontSize: 10,
                    fontWeight: FontWeight.w700,
                    color: AppColors.champagneGoldDark,
                    height: 1.2,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Active vs Disposed ratio bar
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Flexible(
                child: Text(
                  'Active (74%)',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.royalBlue, height: 1.2),
                ),
              ),
              const SizedBox(width: 8),
              Flexible(
                child: Text(
                  'Disposed (26%)',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.statusSuccess, height: 1.2),
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          ClipRRect(
            borderRadius: BorderRadius.circular(6),
            child: SizedBox(
              height: 10,
              child: Row(
                children: [
                  Expanded(flex: 74, child: Container(color: AppColors.royalBlue)),
                  const SizedBox(width: 2),
                  Expanded(flex: 26, child: Container(color: AppColors.statusSuccess)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),

          // Monthly Revenue Trend Bar Visualizer
          Text(
            'Monthly Consultation Inflow (in ₹ Lakhs)',
            style: AppTypography.poppins(fontSize: 11.5, fontWeight: FontWeight.w500, color: AppColors.textSecondary, height: 1.25),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              _buildMonthBar('Jul', 45, '₹1.8L'),
              _buildMonthBar('Aug', 60, '₹2.4L'),
              _buildMonthBar('Sep', 52, '₹2.1L'),
              _buildMonthBar('Oct', 78, '₹3.1L'),
              _buildMonthBar('Nov', 90, '₹3.6L', isCurrent: true),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMonthBar(String month, double height, String amount, {bool isCurrent = false}) {
    return Column(
      children: [
        Text(
          amount,
          style: AppTypography.poppins(
            fontSize: 9.5,
            fontWeight: FontWeight.w600,
            color: isCurrent ? AppColors.champagneGoldDark : AppColors.textMuted,
            height: 1.2,
          ),
        ),
        const SizedBox(height: 4),
        Container(
          width: 24,
          height: height,
          decoration: BoxDecoration(
            color: isCurrent ? AppColors.champagneGold : AppColors.primaryNavyLight.withOpacity(0.4),
            borderRadius: BorderRadius.circular(6),
            gradient: isCurrent ? AppColors.goldGradient : null,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          month,
          style: AppTypography.poppins(
            fontSize: 11,
            fontWeight: isCurrent ? FontWeight.w700 : FontWeight.w500,
            color: isCurrent ? AppColors.primaryNavy : AppColors.textSecondary,
            height: 1.2,
          ),
        ),
      ],
    );
  }
}
