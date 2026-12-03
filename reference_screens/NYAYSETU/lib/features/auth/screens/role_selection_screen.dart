import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/nyaysetu_emblem.dart';
import '../../../core/widgets/responsive_layout.dart';
import '../providers/auth_provider.dart';

class RoleSelectionScreen extends ConsumerStatefulWidget {
  const RoleSelectionScreen({super.key});

  @override
  ConsumerState<RoleSelectionScreen> createState() => _RoleSelectionScreenState();
}

class _RoleSelectionScreenState extends ConsumerState<RoleSelectionScreen> {
  String _selectedRole = AppConstants.roleAdvocate;

  void _onRoleConfirm() async {
    await ref.read(authProvider.notifier).selectRole(_selectedRole);
    if (!mounted) return;
    context.go('/dashboard');
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final roles = [
      {
        'id': AppConstants.roleAdvocate,
        'title': l10n.roleAdvocate,
        'desc': l10n.roleAdvocateDesc,
        'icon': Icons.balance_rounded,
      },
      {
        'id': AppConstants.roleClient,
        'title': l10n.roleClient,
        'desc': l10n.roleClientDesc,
        'icon': Icons.business_center_rounded,
      },
      {
        'id': AppConstants.roleCitizen,
        'title': l10n.roleCitizen,
        'desc': l10n.roleCitizenDesc,
        'icon': Icons.people_alt_rounded,
      },
    ];

    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      body: SafeArea(
        child: ResponsiveContainer(
          maxWidth: 620,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                const SizedBox(height: 12),
                const NyaySetuEmblem(size: 60),
                const SizedBox(height: 16),
                Text(
                  l10n.chooseRole,
                  style: AppTypography.poppins(
                    fontSize: 22,
                    fontWeight: FontWeight.w700,
                    color: AppColors.primaryNavy,
                    height: 1.3,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  l10n.chooseRoleSubtitle,
                  textAlign: TextAlign.center,
                  style: AppTypography.poppins(
                    fontSize: 13,
                    color: AppColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 24),

                // Role Options
                Expanded(
                  child: ListView.separated(
                    itemCount: roles.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 16),
                    itemBuilder: (context, index) {
                      final role = roles[index];
                      final isSelected = _selectedRole == role['id'];

                      return InkWell(
                        onTap: () {
                          setState(() {
                            _selectedRole = role['id'] as String;
                          });
                        },
                        borderRadius: BorderRadius.circular(16),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 200),
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: isSelected ? AppColors.champagneGold : AppColors.borderLight,
                              width: isSelected ? 2.0 : 1.0,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: isSelected
                                    ? AppColors.champagneGold.withValues(alpha: 0.2)
                                    : AppColors.primaryNavy.withValues(alpha: 0.04),
                                blurRadius: isSelected ? 12 : 6,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: isSelected ? AppColors.primaryNavy : AppColors.champagneGold.withValues(alpha: 0.12),
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Icon(
                                  role['icon'] as IconData,
                                  color: isSelected ? AppColors.champagneGold : AppColors.primaryNavy,
                                  size: 26,
                                ),
                              ),
                              const SizedBox(width: 16),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      role['title'] as String,
                                      style: AppTypography.poppins(
                                        fontSize: 15,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.primaryNavy,
                                      ),
                                    ),
                                    const SizedBox(height: 6),
                                    Text(
                                      role['desc'] as String,
                                      style: AppTypography.poppins(
                                        fontSize: 12,
                                        color: AppColors.textSecondary,
                                        height: 1.4,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(width: 8),
                              Icon(
                                isSelected ? Icons.radio_button_checked : Icons.radio_button_off,
                                color: isSelected ? AppColors.champagneGold : Colors.grey.shade400,
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),

                // Confirm Button
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton(
                    onPressed: _onRoleConfirm,
                    child: Text(
                      l10n.continueButton,
                      style: AppTypography.poppins(
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
