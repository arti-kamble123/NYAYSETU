import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';

class NotificationPreferencesScreen extends StatefulWidget {
  const NotificationPreferencesScreen({super.key});

  @override
  State<NotificationPreferencesScreen> createState() => _NotificationPreferencesScreenState();
}

class _NotificationPreferencesScreenState extends State<NotificationPreferencesScreen> {
  bool _hearingAlerts = true;
  bool _appointmentAlerts = true;
  bool _messagesAlerts = true;
  bool _paymentAlerts = true;
  bool _caseUpdateAlerts = true;
  bool _legalNewsAlerts = false;
  bool _statutoryAmendments = true;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Notification Preferences'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () => context.pop(),
        ),
      ),
      body: ResponsiveContainer(
        maxWidth: 750,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Customize Judicial & Practice Notifications',
                style: GoogleFonts.poppins(fontSize: 14.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
              ),
              const SizedBox(height: 6),
              Text(
                'Select which real-time alerts you wish to receive via Push Notifications and SMS.',
                style: GoogleFonts.poppins(fontSize: 12, color: AppColors.textSecondary),
              ),
              const SizedBox(height: 16),

              LuxuryCard(
                child: Column(
                  children: [
                    _buildSwitch(
                      'Upcoming Court Hearing Alerts',
                      'Reminders 24 hours and 2 hours prior to cause list appearance',
                      _hearingAlerts,
                      (v) => setState(() => _hearingAlerts = v),
                      icon: Icons.event_rounded,
                      isErrorHighlight: true,
                    ),
                    const Divider(color: AppColors.dividerColor),
                    _buildSwitch(
                      'Consultation Appointments',
                      'Video meeting room access links & client schedule changes',
                      _appointmentAlerts,
                      (v) => setState(() => _appointmentAlerts = v),
                      icon: Icons.video_camera_front_rounded,
                    ),
                    const Divider(color: AppColors.dividerColor),
                    _buildSwitch(
                      'Direct Legal Messages',
                      'Privileged chat messages and document uploads from clients',
                      _messagesAlerts,
                      (v) => setState(() => _messagesAlerts = v),
                      icon: Icons.chat_bubble_outline_rounded,
                    ),
                    const Divider(color: AppColors.dividerColor),
                    _buildSwitch(
                      'Case History & Order Uploads',
                      'Live updates when orders or case events are logged under CNR',
                      _caseUpdateAlerts,
                      (v) => setState(() => _caseUpdateAlerts = v),
                      icon: Icons.gavel_rounded,
                    ),
                    const Divider(color: AppColors.dividerColor),
                    _buildSwitch(
                      'Payments & Invoicing Inflows',
                      'Instant receipt of consultation fees and subscription notices',
                      _paymentAlerts,
                      (v) => setState(() => _paymentAlerts = v),
                      icon: Icons.account_balance_wallet_outlined,
                    ),
                    const Divider(color: AppColors.dividerColor),
                    _buildSwitch(
                      'Statutory Gazettes & Major Law Updates',
                      'High-priority alerts for new Acts, rules, or landmark SC rulings',
                      _statutoryAmendments,
                      (v) => setState(() => _statutoryAmendments = v),
                      icon: Icons.menu_book_rounded,
                    ),
                    const Divider(color: AppColors.dividerColor),
                    _buildSwitch(
                      'Daily Legal News Digest',
                      'Morning summary of High Court and Supreme Court headlines',
                      _legalNewsAlerts,
                      (v) => setState(() => _legalNewsAlerts = v),
                      icon: Icons.newspaper_rounded,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              SizedBox(
                width: double.infinity,
                height: 48,
                child: ElevatedButton(
                  onPressed: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Notification preferences saved successfully.'),
                        backgroundColor: AppColors.statusSuccess,
                      ),
                    );
                  },
                  child: const Text('Save Preferences'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSwitch(
    String title,
    String subtitle,
    bool val,
    ValueChanged<bool> onChanged, {
    required IconData icon,
    bool isErrorHighlight = false,
  }) {
    return SwitchListTile(
      contentPadding: EdgeInsets.zero,
      secondary: Icon(icon, color: isErrorHighlight ? AppColors.statusError : AppColors.primaryNavy, size: 22),
      title: Text(title, style: GoogleFonts.poppins(fontSize: 13, fontWeight: FontWeight.w600)),
      subtitle: Text(subtitle, style: GoogleFonts.poppins(fontSize: 11.5, color: AppColors.textSecondary)),
      value: val,
      activeColor: AppColors.champagneGoldDark,
      onChanged: onChanged,
    );
  }
}
