import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/localization/locale_provider.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/luxury_cards.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../../auth/providers/auth_provider.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authProvider);
    final user = authState.user;
    final l10n = AppLocalizations.of(context)!;
    final langCode = ref.watch(localeProvider).languageCode;

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(l10n.profile),
        actions: [
          IconButton(
            icon: const Icon(Icons.settings_outlined, color: AppColors.champagneGold),
            tooltip: l10n.settings,
            onPressed: () => context.push('/settings'),
          ),
        ],
      ),
      body: ResponsiveContainer(
        maxWidth: 750,
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            children: [
              // Profile Hero Card
              LuxuryCard(
                child: Column(
                  children: [
                    Stack(
                      children: [
                        Container(
                          width: 80,
                          height: 80,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: AppColors.primaryNavy,
                            border: Border.all(color: AppColors.champagneGold, width: 2),
                          ),
                          child: const Center(
                            child: Icon(Icons.person, color: AppColors.champagneGold, size: 50),
                          ),
                        ),
                        Positioned(
                          bottom: 0,
                          right: 0,
                          child: Container(
                            padding: const EdgeInsets.all(4),
                            decoration: const BoxDecoration(color: AppColors.champagneGold, shape: BoxShape.circle),
                            child: const Icon(Icons.camera_alt, size: 14, color: AppColors.primaryNavy),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(
                      user?.name ?? (langCode == 'mr' ? 'ॲड. राजेश्वर राव' : (langCode == 'hi' ? 'अधिवक्ता राजेश्वर राव' : 'Adv. Rajeshwar Rao')),
                      style: AppTypography.poppins(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.25),
                    ),
                    const SizedBox(height: 4),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                      decoration: BoxDecoration(
                        color: AppColors.champagneGold.withValues(alpha: 0.18),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        user?.role == AppConstants.roleAdvocate
                            ? l10n.roleAdvocate.toUpperCase()
                            : (user?.role == AppConstants.roleClient ? l10n.roleClient.toUpperCase() : l10n.roleCitizen.toUpperCase()),
                        style: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.champagneGoldDark, height: 1.2),
                      ),
                    ),
                    if (user?.barRegistrationNumber != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        '${l10n.enrolmentNo}: ${user!.barRegistrationNumber}',
                        style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.royalBlue, height: 1.2),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Switch Role Testing Card
              LuxuryCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l10n.switchRole,
                      style: AppTypography.poppins(fontSize: 13.5, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.3),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      langCode == 'mr'
                          ? 'वकील, पक्षकार किंवा नागरिक भूमिकेनुसार ॲप वापरा'
                          : (langCode == 'hi'
                              ? 'अधिवक्ता, मुवक्किल या नागरिक भूमिका अनुसार अनुभव लें'
                              : 'Experience NyaySetu tailored for Advocates, Clients, or Citizens'),
                      style: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary, height: 1.3),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        _buildRoleChip(context, ref, l10n.roleAdvocate, AppConstants.roleAdvocate, user?.role),
                        const SizedBox(width: 8),
                        _buildRoleChip(context, ref, l10n.roleClient, AppConstants.roleClient, user?.role),
                        const SizedBox(width: 8),
                        _buildRoleChip(context, ref, l10n.roleCitizen, AppConstants.roleCitizen, user?.role),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Account Details Card
              LuxuryCard(
                child: Column(
                  children: [
                    _buildInfoTile(l10n.email, user?.email ?? 'rajeshwar.rao@nyaysetu.in', Icons.email_outlined),
                    _buildInfoTile(l10n.mobileNumber, user?.mobile ?? '+91 98200 12345', Icons.phone_outlined),
                    _buildInfoTile(l10n.district, '${user?.district ?? "Mumbai"}, ${user?.state ?? "Maharashtra"}', Icons.location_on_outlined),
                    _buildInfoTile(
                      l10n.barRegistration,
                      langCode == 'mr'
                          ? 'बार कौन्सिल व डिजीलॉकर द्वारे सत्यापित'
                          : (langCode == 'hi'
                              ? 'बार काउंसिल व डिजिलॉकर द्वारा सत्यापित'
                              : 'Verified via Digilocker & Bar Council'),
                      Icons.verified_user_outlined,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Quick Settings Links
              LuxuryCard(
                child: Column(
                  children: [
                    _buildNavTile(context, l10n.changeLanguage, Icons.language_rounded, '/language-selection'),
                    _buildNavTile(
                      context,
                      langCode == 'mr'
                          ? 'सूचना प्राधान्ये'
                          : (langCode == 'hi' ? 'अधिसूचना प्राथमिकताएं' : 'Notification Preferences'),
                      Icons.notifications_none_rounded,
                      '/notifications',
                    ),
                    _buildNavTile(context, l10n.termsDisclaimer, Icons.gavel_rounded, '/legal-disclaimer'),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              // Logout Button
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  onPressed: () async {
                    await ref.read(authProvider.notifier).logout();
                    if (context.mounted) {
                      context.go('/login');
                    }
                  },
                  icon: const Icon(Icons.logout_rounded, color: AppColors.statusError),
                  label: Text(l10n.logout, style: const TextStyle(color: AppColors.statusError)),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: AppColors.statusError),
                    padding: const EdgeInsets.symmetric(vertical: 12),
                  ),
                ),
              ),
              const SizedBox(height: 30),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRoleChip(BuildContext context, WidgetRef ref, String label, String roleId, String? currentRole) {
    final isSelected = currentRole == roleId;
    return Expanded(
      child: InkWell(
        onTap: () {
          ref.read(authProvider.notifier).selectRole(roleId);
        },
        borderRadius: BorderRadius.circular(10),
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            color: isSelected ? AppColors.primaryNavy : Colors.grey.shade100,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(color: isSelected ? AppColors.champagneGold : Colors.grey.shade300),
          ),
          child: Center(
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4),
                child: Text(
                  label,
                  style: AppTypography.poppins(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: isSelected ? AppColors.champagneGoldLight : AppColors.textPrimary,
                    height: 1.2,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildInfoTile(String title, String val, IconData icon) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Icon(icon, size: 20, color: AppColors.primaryNavy),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted, height: 1.2)),
                Text(val, style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.textPrimary, height: 1.25)),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildNavTile(BuildContext context, String title, IconData icon, String route) {
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: Icon(icon, color: AppColors.primaryNavy, size: 22),
      title: Text(title, style: AppTypography.poppins(fontSize: 13.5, fontWeight: FontWeight.w600, height: 1.3)),
      trailing: const Icon(Icons.arrow_forward_ios, size: 14, color: AppColors.textMuted),
      onTap: () => context.push(route),
    );
  }
}
