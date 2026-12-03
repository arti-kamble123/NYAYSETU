import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../constants/app_colors.dart';

/// Centralized Typography configuration for NyaySetu.
/// Ensures razor-sharp text rendering, proper line-height for Devanagari matras,
/// full font fallbacks (Noto Sans Devanagari), and zero letter-spacing on Indic scripts
/// to prevent ligature breakage and vowel mark clipping.
class AppTypography {
  AppTypography._();

  static const List<String> devanagariFallbacks = [
    'Noto Sans Devanagari',
    'Poppins',
    'sans-serif',
  ];

  /// Standard brand Latin header (Cinzel with Devanagari fallback)
  static TextStyle brandLatin({
    double fontSize = 20,
    FontWeight fontWeight = FontWeight.w700,
    Color color = AppColors.champagneGold,
    double letterSpacing = 1.2,
  }) {
    return GoogleFonts.cinzel(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      letterSpacing: letterSpacing,
    ).copyWith(
      fontFamilyFallback: devanagariFallbacks,
    );
  }

  /// Authentic Devanagari title (for न्यायसेतू, संविधान, etc.)
  /// Preserves shirorekha and ensures upper/lower matras are never clipped.
  static TextStyle devanagariTitle({
    double fontSize = 24,
    FontWeight fontWeight = FontWeight.w700,
    Color color = AppColors.champagneGold,
    double height = 1.35,
  }) {
    return GoogleFonts.notoSansDevanagari(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      letterSpacing: 0.0, // Never break Indic ligatures
      height: height,
    ).copyWith(
      fontFamilyFallback: devanagariFallbacks,
    );
  }

  /// Bilingual Brand Title ("NYAYSETU – न्यायसेतू")
  static TextStyle brandBilingual({
    double fontSize = 20,
    FontWeight fontWeight = FontWeight.w700,
    Color color = AppColors.primaryNavy,
    double height = 1.3,
  }) {
    return GoogleFonts.poppins(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      letterSpacing: 0.2,
      height: height,
    ).copyWith(
      fontFamilyFallback: devanagariFallbacks,
    );
  }

  /// High-readability Poppins text style with Devanagari fallback and safe vertical metrics
  static TextStyle poppins({
    double fontSize = 13.0,
    FontWeight fontWeight = FontWeight.w400,
    Color? color,
    double height = 1.35,
    FontStyle? fontStyle,
    TextDecoration? decoration,
    double? letterSpacing,
  }) {
    return GoogleFonts.poppins(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      height: height,
      fontStyle: fontStyle,
      decoration: decoration,
      letterSpacing: letterSpacing,
    ).copyWith(
      fontFamilyFallback: devanagariFallbacks,
    );
  }

  /// Specialized style for Hindi & Marathi text to prevent matra clipping
  static TextStyle devanagari({
    double fontSize = 13.0,
    FontWeight fontWeight = FontWeight.w500,
    Color? color,
    double height = 1.4,
  }) {
    return GoogleFonts.notoSansDevanagari(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      height: height,
      letterSpacing: 0.0,
    ).copyWith(
      fontFamilyFallback: devanagariFallbacks,
    );
  }
}
