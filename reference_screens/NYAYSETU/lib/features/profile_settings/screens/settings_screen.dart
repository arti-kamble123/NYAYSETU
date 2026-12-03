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

class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  bool _biometricEnabled = true;
  bool _twoFactorAuth = true;

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final langCode = ref.watch(localeProvider).languageCode;

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: Text(l10n.settings),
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
              _buildSectionTitle(l10n.changeLanguage),
              LuxuryCard(
                child: Column(
                  children: [
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: const Icon(Icons.language_rounded, color: AppColors.primaryNavy),
                      title: Text(l10n.changeLanguage),
                      subtitle: Text(
                        langCode == 'mr'
                            ? 'सध्याची भाषा: मराठी'
                            : (langCode == 'hi' ? 'वर्तमान भाषा: हिंदी' : 'Current Language: English'),
                      ),
                      trailing: const Icon(Icons.arrow_forward_ios, size: 14),
                      onTap: () => context.push('/language-selection'),
                    ),
                    const Divider(color: AppColors.dividerColor),
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: const Icon(Icons.notifications_none_rounded, color: AppColors.primaryNavy),
                      title: Text(
                        langCode == 'mr'
                            ? 'सुनावणी व सूचना प्राधान्ये'
                            : (langCode == 'hi' ? 'सुनवाई एवं अधिसूचना प्राथमिकताएं' : 'Hearing & Alert Notifications'),
                      ),
                      trailing: const Icon(Icons.arrow_forward_ios, size: 14),
                      onTap: () => context.push('/notifications'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              _buildSectionTitle(l10n.securityPrivacy),
              LuxuryCard(
                child: Column(
                  children: [
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text(
                        langCode == 'mr'
                            ? 'बायोमेट्रिक ॲप लॉक'
                            : (langCode == 'hi' ? 'बायोमेट्रिक ऐप लॉक' : 'Biometric App Lock'),
                      ),
                      subtitle: Text(
                        langCode == 'mr'
                            ? 'कायदेशीर तिजोरी उघडण्यासाठी फिंगरप्रिंट आवश्यक'
                            : (langCode == 'hi'
                                ? 'विधिक वॉल्ट के लिए फिंगरप्रिंट आवश्यक'
                                : 'Require fingerprint to access vault'),
                      ),
                      value: _biometricEnabled,
                      activeColor: AppColors.champagneGoldDark,
                      onChanged: (val) => setState(() => _biometricEnabled = val),
                    ),
                    const Divider(color: AppColors.dividerColor),
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text(
                        langCode == 'mr'
                            ? 'द्वि-स्तरीय प्रमाणीकरण (2FA)'
                            : (langCode == 'hi' ? 'द्वि-स्तरीय प्रमाणीकरण (2FA)' : 'Two-Factor Authentication (2FA)'),
                      ),
                      subtitle: Text(
                        langCode == 'mr'
                            ? 'प्रत्येक लॉगिनसाठी एसएमएस ओटीपी'
                            : (langCode == 'hi' ? 'प्रत्येक लॉगिन पर ओटीपी' : 'SMS OTP on every login'),
                      ),
                      value: _twoFactorAuth,
                      activeColor: AppColors.champagneGoldDark,
                      onChanged: (val) => setState(() => _twoFactorAuth = val),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 20),

              _buildSectionTitle(l10n.termsDisclaimer),
              LuxuryCard(
                child: Column(
                  children: [
                    ListTile(
                      contentPadding: EdgeInsets.zero,
                      leading: const Icon(Icons.gavel_rounded, color: AppColors.primaryNavy),
                      title: Text(l10n.termsDisclaimer),
                      trailing: const Icon(Icons.arrow_forward_ios, size: 14),
                      onTap: () => context.push('/legal-disclaimer'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              Center(
                child: Column(
                  children: [
                    Text(
                      '${l10n.appTitle} – Version ${AppConstants.appVersion}',
                      style: AppTypography.poppins(fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.textMuted, height: 1.2),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      l10n.tagline,
                      style: AppTypography.poppins(fontSize: 11, color: AppColors.textMuted, height: 1.2),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.only(left: 4, bottom: 8),
      child: Text(
        title,
        style: AppTypography.poppins(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.primaryNavy, height: 1.25),
      ),
    );
  }
}
