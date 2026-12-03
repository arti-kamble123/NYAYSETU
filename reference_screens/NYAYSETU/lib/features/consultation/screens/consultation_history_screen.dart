import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/empty_state_view.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../models/appointment_model.dart';
import '../providers/consultation_provider.dart';

class ConsultationHistoryScreen extends ConsumerWidget {
  const ConsultationHistoryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final appointments = ref.watch(consultationProvider);

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Appointments & Consultations'),
      ),
      body: ResponsiveContainer(
        maxWidth: 800,
        child: appointments.isEmpty
            ? const EmptyStateView(
                title: 'No Consultations Scheduled',
                message: 'Book a video or chamber consultation with verified advocates.',
                icon: Icons.video_call_rounded,
              )
            : ListView.separated(
                padding: const EdgeInsets.all(16),
                itemCount: appointments.length,
                separatorBuilder: (_, __) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final app = appointments[index];
                  return _buildAppointmentCard(context, ref, app);
                },
              ),
      ),
    );
  }

  Widget _buildAppointmentCard(BuildContext context, WidgetRef ref, AppointmentModel app) {
    final isUpcoming = app.status == 'Scheduled';

    return LuxuryCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Flexible(
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppColors.primaryNavy.withOpacity(0.08),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    '${app.consultationType} Consultation',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: isUpcoming ? AppColors.statusSuccess.withOpacity(0.12) : Colors.grey.withOpacity(0.15),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  app.status,
                  style: AppTypography.poppins(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: isUpcoming ? AppColors.statusSuccess : AppColors.textSecondary,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            app.lawyerName,
            style: AppTypography.poppins(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.25),
          ),
          const SizedBox(height: 4),
          Row(
            children: [
              const Icon(Icons.calendar_month, size: 14, color: AppColors.champagneGoldDark),
              const SizedBox(width: 6),
              Expanded(
                child: Text(
                  DateFormat('EEEE, dd MMM yyyy • hh:mm a').format(app.scheduledDateTime),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w500, color: AppColors.textPrimary, height: 1.25),
                ),
              ),
            ],
          ),
          if (app.notes != null) ...[
            const SizedBox(height: 6),
            Text(app.notes!, style: AppTypography.poppins(fontSize: 12, color: AppColors.textSecondary, height: 1.35)),
          ],
          const Divider(height: 18, color: AppColors.dividerColor),
          Wrap(
            alignment: WrapAlignment.spaceBetween,
            crossAxisAlignment: WrapCrossAlignment.center,
            spacing: 8,
            runSpacing: 6,
            children: [
              Text(
                'Fee: ₹${app.fee.toInt()} (${app.paymentStatus})',
                style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.champagneGoldDark, height: 1.2),
              ),
              if (isUpcoming)
                ElevatedButton.icon(
                  onPressed: () => context.push('/consultation-session', extra: app),
                  icon: const Icon(Icons.videocam_rounded, size: 16),
                  label: const Text('Join Room'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primaryNavy,
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }
}
