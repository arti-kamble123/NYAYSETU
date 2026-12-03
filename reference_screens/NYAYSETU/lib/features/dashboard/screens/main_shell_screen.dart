import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:nyaysetu/l10n/app_localizations.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/theme/app_typography.dart';
import '../../auth/providers/auth_provider.dart';
import '../../cases/screens/case_list_screen.dart';
import '../../chat/screens/chat_list_screen.dart';
import '../../consultation/screens/consultation_history_screen.dart';
import '../../directory/screens/lawyer_directory_screen.dart';
import '../../documents/screens/document_vault_screen.dart';
import '../../legal_knowledge/screens/legal_knowledge_hub_screen.dart';
import '../../profile_settings/screens/profile_screen.dart';
import 'advocate_dashboard_screen.dart';
import 'citizen_dashboard_screen.dart';
import 'client_dashboard_screen.dart';

class MainShellScreen extends ConsumerStatefulWidget {
  const MainShellScreen({super.key});

  @override
  ConsumerState<MainShellScreen> createState() => _MainShellScreenState();
}

class _MainShellScreenState extends ConsumerState<MainShellScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authProvider).user;
    final role = user?.role ?? AppConstants.roleCitizen;
    final l10n = AppLocalizations.of(context)!;

    // Define Role-specific tabs & screens
    final List<_NavDestinationItem> items = _getNavItemsForRole(role, l10n);

    // Safeguard index if role switches
    if (_currentIndex >= items.length) {
      _currentIndex = 0;
    }

    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: items.map((e) => e.screen).toList(),
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          border: const Border(
            top: BorderSide(color: AppColors.borderGold, width: 0.8),
          ),
          boxShadow: [
            BoxShadow(
              color: AppColors.primaryNavy.withValues(alpha: 0.08),
              blurRadius: 16,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: BottomNavigationBar(
          currentIndex: _currentIndex,
          onTap: (index) => setState(() => _currentIndex = index),
          type: BottomNavigationBarType.fixed,
          backgroundColor: Colors.white,
          selectedItemColor: AppColors.primaryNavy,
          unselectedItemColor: AppColors.textMuted,
          selectedLabelStyle: AppTypography.poppins(fontSize: 11, fontWeight: FontWeight.w700, height: 1.2),
          unselectedLabelStyle: AppTypography.poppins(fontSize: 10.5, fontWeight: FontWeight.w500, height: 1.2),
          items: items
              .map((item) => BottomNavigationBarItem(
                    icon: Icon(item.icon),
                    activeIcon: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 3),
                      decoration: BoxDecoration(
                        color: AppColors.champagneGold.withValues(alpha: 0.18),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(item.activeIcon, color: AppColors.primaryNavy),
                    ),
                    label: item.label,
                  ))
              .toList(),
        ),
      ),
    );
  }

  List<_NavDestinationItem> _getNavItemsForRole(String role, AppLocalizations l10n) {
    if (role == AppConstants.roleAdvocate) {
      return [
        _NavDestinationItem(
          label: l10n.dashboard,
          icon: Icons.dashboard_outlined,
          activeIcon: Icons.dashboard_rounded,
          screen: const AdvocateDashboardScreen(),
        ),
        _NavDestinationItem(
          label: l10n.cases,
          icon: Icons.gavel_outlined,
          activeIcon: Icons.gavel_rounded,
          screen: const CaseListScreen(),
        ),
        _NavDestinationItem(
          label: l10n.documents,
          icon: Icons.folder_open_rounded,
          activeIcon: Icons.folder_rounded,
          screen: const DocumentVaultScreen(),
        ),
        _NavDestinationItem(
          label: l10n.calendar,
          icon: Icons.calendar_month_outlined,
          activeIcon: Icons.calendar_month_rounded,
          screen: const ConsultationHistoryScreen(),
        ),
        _NavDestinationItem(
          label: l10n.profile,
          icon: Icons.person_outline_rounded,
          activeIcon: Icons.person_rounded,
          screen: const ProfileScreen(),
        ),
      ];
    } else if (role == AppConstants.roleClient) {
      return [
        _NavDestinationItem(
          label: l10n.dashboard,
          icon: Icons.home_outlined,
          activeIcon: Icons.home_rounded,
          screen: const ClientDashboardScreen(),
        ),
        _NavDestinationItem(
          label: l10n.myCases,
          icon: Icons.gavel_outlined,
          activeIcon: Icons.gavel_rounded,
          screen: const CaseListScreen(),
        ),
        _NavDestinationItem(
          label: l10n.documents,
          icon: Icons.folder_open_rounded,
          activeIcon: Icons.folder_rounded,
          screen: const DocumentVaultScreen(),
        ),
        _NavDestinationItem(
          label: l10n.chat,
          icon: Icons.chat_bubble_outline_rounded,
          activeIcon: Icons.chat_bubble_rounded,
          screen: const ChatListScreen(),
        ),
        _NavDestinationItem(
          label: l10n.profile,
          icon: Icons.person_outline_rounded,
          activeIcon: Icons.person_rounded,
          screen: const ProfileScreen(),
        ),
      ];
    } else {
      // Citizen Role
      return [
        _NavDestinationItem(
          label: l10n.dashboard,
          icon: Icons.home_outlined,
          activeIcon: Icons.home_rounded,
          screen: const CitizenDashboardScreen(),
        ),
        _NavDestinationItem(
          label: l10n.findLawyers,
          icon: Icons.search_rounded,
          activeIcon: Icons.person_search_rounded,
          screen: const LawyerDirectoryScreen(),
        ),
        _NavDestinationItem(
          label: l10n.legalKnowledge,
          icon: Icons.menu_book_outlined,
          activeIcon: Icons.menu_book_rounded,
          screen: const LegalKnowledgeHubScreen(),
        ),
        _NavDestinationItem(
          label: l10n.consultation,
          icon: Icons.video_call_outlined,
          activeIcon: Icons.video_call_rounded,
          screen: const ConsultationHistoryScreen(),
        ),
        _NavDestinationItem(
          label: l10n.profile,
          icon: Icons.person_outline_rounded,
          activeIcon: Icons.person_rounded,
          screen: const ProfileScreen(),
        ),
      ];
    }
  }
}

class _NavDestinationItem {
  final String label;
  final IconData icon;
  final IconData activeIcon;
  final Widget screen;

  const _NavDestinationItem({
    required this.label,
    required this.icon,
    required this.activeIcon,
    required this.screen,
  });
}
