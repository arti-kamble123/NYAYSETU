import 'package:flutter/material.dart';
import '../constants/app_colors.dart';
import 'app_typography.dart';

class AppTheme {
  AppTheme._();

  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      primaryColor: AppColors.primaryNavy,
      scaffoldBackgroundColor: AppColors.warmIvory,
      textTheme: TextTheme(
        titleLarge: AppTypography.poppins(fontSize: 20, fontWeight: FontWeight.w700, color: AppColors.primaryNavy),
        titleMedium: AppTypography.poppins(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
        titleSmall: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.primaryNavy),
        bodyLarge: AppTypography.poppins(fontSize: 14, color: AppColors.textPrimary, height: 1.4),
        bodyMedium: AppTypography.poppins(fontSize: 13, color: AppColors.textPrimary, height: 1.35),
        bodySmall: AppTypography.poppins(fontSize: 11.5, color: AppColors.textSecondary, height: 1.3),
      ),
      colorScheme: const ColorScheme.light(
        primary: AppColors.primaryNavy,
        secondary: AppColors.royalBlue,
        tertiary: AppColors.champagneGold,
        surface: AppColors.surfaceWhite,
        error: AppColors.statusError,
        onPrimary: Colors.white,
        onSecondary: Colors.white,
        onSurface: AppColors.textPrimary,
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.primaryNavy,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: AppTypography.poppins(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          color: AppColors.champagneGoldLight,
          height: 1.25,
        ),
        iconTheme: const IconThemeData(color: AppColors.champagneGoldLight),
      ),
      cardTheme: CardThemeData(
        color: AppColors.surfaceWhite,
        elevation: 1.5,
        shadowColor: AppColors.primaryNavy.withOpacity(0.08),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: AppColors.borderGold, width: 0.8),
        ),
        margin: const EdgeInsets.symmetric(vertical: 8, horizontal: 0),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primaryNavy,
          foregroundColor: Colors.white,
          elevation: 2,
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 15),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
            side: const BorderSide(color: AppColors.champagneGold, width: 0.6),
          ),
          textStyle: AppTypography.poppins(
            fontSize: 15,
            fontWeight: FontWeight.w600,
            letterSpacing: 0.3,
            height: 1.25,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.primaryNavy,
          side: const BorderSide(color: AppColors.champagneGold, width: 1.2),
          padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 14),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          textStyle: AppTypography.poppins(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            height: 1.25,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.borderLight),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.borderLight),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.royalBlue, width: 1.8),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.statusError),
        ),
        hintStyle: AppTypography.poppins(
          color: AppColors.textMuted,
          fontSize: 13.5,
          height: 1.3,
        ),
        labelStyle: AppTypography.poppins(
          color: AppColors.textSecondary,
          fontSize: 14,
          height: 1.3,
        ),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: Colors.white,
        selectedItemColor: AppColors.primaryNavy,
        unselectedItemColor: AppColors.textMuted,
        selectedLabelStyle: TextStyle(fontWeight: FontWeight.w600, fontSize: 12),
        unselectedLabelStyle: TextStyle(fontSize: 11),
        type: BottomNavigationBarType.fixed,
        elevation: 8,
      ),
    );
  }

  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      primaryColor: AppColors.champagneGold,
      scaffoldBackgroundColor: AppColors.primaryNavyDark,
      textTheme: TextTheme(
        titleLarge: AppTypography.poppins(fontSize: 20, fontWeight: FontWeight.w700, color: AppColors.champagneGoldLight),
        titleMedium: AppTypography.poppins(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.champagneGoldLight),
        titleSmall: AppTypography.poppins(fontSize: 14, fontWeight: FontWeight.w600, color: AppColors.champagneGoldLight),
        bodyLarge: AppTypography.poppins(fontSize: 14, color: AppColors.textWhite, height: 1.4),
        bodyMedium: AppTypography.poppins(fontSize: 13, color: AppColors.textWhite, height: 1.35),
        bodySmall: AppTypography.poppins(fontSize: 11.5, color: Colors.white70, height: 1.3),
      ),
      colorScheme: const ColorScheme.dark(
        primary: AppColors.champagneGold,
        secondary: AppColors.champagneGoldLight,
        surface: AppColors.primaryNavy,
        error: AppColors.statusError,
        onPrimary: AppColors.primaryNavyDark,
        onSurface: AppColors.textWhite,
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.primaryNavyDark,
        foregroundColor: AppColors.champagneGold,
        elevation: 0,
        titleTextStyle: AppTypography.poppins(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          color: AppColors.champagneGold,
          height: 1.25,
        ),
      ),
      cardTheme: CardThemeData(
        color: AppColors.darkCardBg,
        elevation: 2,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: AppColors.borderGold, width: 0.8),
        ),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: AppColors.primaryNavyDark,
        selectedItemColor: AppColors.champagneGold,
        unselectedItemColor: Colors.white54,
        type: BottomNavigationBarType.fixed,
        elevation: 8,
      ),
    );
  }
}
