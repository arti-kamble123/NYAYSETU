import 'package:flutter/material.dart';

/// Premium Indian Legal Technology Color Palette
class AppColors {
  AppColors._();

  // Primary - Deep Navy
  static const Color primaryNavy = Color(0xFF0A192F);
  static const Color primaryNavyLight = Color(0xFF172A45);
  static const Color primaryNavyDark = Color(0xFF020C1B);

  // Secondary - Royal Blue
  static const Color royalBlue = Color(0xFF1B3B6F);
  static const Color royalBlueLight = Color(0xFF2E5984);
  static const Color royalBlueDark = Color(0xFF102542);

  // Accent - Champagne Gold & Indian Brass
  static const Color champagneGold = Color(0xFFD4AF37);
  static const Color champagneGoldLight = Color(0xFFF3E5AB);
  static const Color champagneGoldDark = Color(0xFFAA8012);
  static const Color antiqueBronze = Color(0xFF8C7853);

  // Backgrounds - Warm Ivory & Crisp White
  static const Color warmIvory = Color(0xFFFAF9F6);
  static const Color surfaceWhite = Color(0xFFFFFFFF);
  static const Color cardBg = Color(0xFFFFFFFF);
  static const Color darkCardBg = Color(0xFF112240);
  static const Color darkSurface = Color(0xFF0B192E);

  // Text Colors
  static const Color textPrimary = Color(0xFF0F172A);
  static const Color textSecondary = Color(0xFF475569);
  static const Color textMuted = Color(0xFF94A3B8);
  static const Color textWhite = Color(0xFFF8FAFC);

  // Status & Accents
  static const Color statusSuccess = Color(0xFF15803D); // Emerald Green
  static const Color statusWarning = Color(0xFFB45309); // Amber
  static const Color statusError = Color(0xFFB91C1C);   // Crimson Red
  static const Color statusInfo = Color(0xFF0284C7);    // Cerulean

  // Borders & Dividers
  static const Color borderLight = Color(0xFFE2E8F0);
  static const Color borderGold = Color(0x40D4AF37);
  static const Color dividerColor = Color(0xFFEDF2F7);

  // Gradients
  static const LinearGradient navyGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [primaryNavy, Color(0xFF132A4A), royalBlue],
  );

  static const LinearGradient goldGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFFEED078), champagneGold, champagneGoldDark],
  );

  static const LinearGradient darkCardGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [Color(0xFF142742), Color(0xFF0D1B2E)],
  );
}
