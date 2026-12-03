import 'dart:convert';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';
import '../models/user_model.dart';
import '../../../core/constants/app_constants.dart';

const String _kAuthUserKey = 'nyaysetu_active_user';
const String _kFirstLaunchKey = 'nyaysetu_first_launch_done';
const String _kOnboardingDoneKey = 'nyaysetu_onboarding_done';

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});

class AuthState {
  final UserModel? user;
  final bool isLoading;
  final bool isFirstLaunch;
  final bool isOnboardingCompleted;
  final String? errorMessage;

  const AuthState({
    this.user,
    this.isLoading = false,
    this.isFirstLaunch = true,
    this.isOnboardingCompleted = false,
    this.errorMessage,
  });

  bool get isAuthenticated => user != null;

  AuthState copyWith({
    UserModel? user,
    bool? isLoading,
    bool? isFirstLaunch,
    bool? isOnboardingCompleted,
    String? errorMessage,
    bool clearUser = false,
  }) {
    return AuthState(
      user: clearUser ? null : (user ?? this.user),
      isLoading: isLoading ?? this.isLoading,
      isFirstLaunch: isFirstLaunch ?? this.isFirstLaunch,
      isOnboardingCompleted: isOnboardingCompleted ?? this.isOnboardingCompleted,
      errorMessage: errorMessage,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(const AuthState(isLoading: true)) {
    _initializeAuth();
  }

  Future<void> _initializeAuth() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final isFirst = !(prefs.getBool(_kFirstLaunchKey) ?? false);
      final isOnboardingDone = prefs.getBool(_kOnboardingDoneKey) ?? false;
      final userJson = prefs.getString(_kAuthUserKey);

      UserModel? user;
      if (userJson != null) {
        user = UserModel.fromMap(jsonDecode(userJson));
      }

      state = state.copyWith(
        isLoading: false,
        isFirstLaunch: isFirst,
        isOnboardingCompleted: isOnboardingDone,
        user: user,
      );
    } catch (e) {
      state = state.copyWith(isLoading: false, errorMessage: e.toString());
    }
  }

  Future<void> markLanguageSelected() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kFirstLaunchKey, true);
    state = state.copyWith(isFirstLaunch: false);
  }

  Future<void> markOnboardingCompleted() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kOnboardingDoneKey, true);
    state = state.copyWith(isOnboardingCompleted: true);
  }

  Future<bool> loginWithMobile(String mobile, String otp) async {
    state = state.copyWith(isLoading: true, errorMessage: null);
    await Future.delayed(const Duration(milliseconds: 600));

    // Demo/Production abstraction: OTP 123456 or any 6-digit number
    if (otp.length != 6) {
      state = state.copyWith(isLoading: false, errorMessage: 'Invalid 6-digit OTP');
      return false;
    }

    final newUser = UserModel(
      id: const Uuid().v4(),
      name: 'Adv. Rajeshwar Rao',
      email: 'rajeshwar.rao@nyaysetu.in',
      mobile: mobile,
      role: AppConstants.roleAdvocate,
      barRegistrationNumber: 'MAH/4829/2012',
      practiceCourts: ['Bombay High Court', 'City Civil Court Mumbai'],
      isVerified: true,
      createdAt: DateTime.now(),
    );

    await _saveUser(newUser);
    state = state.copyWith(isLoading: false, user: newUser);
    return true;
  }

  Future<bool> loginWithEmail(String email, String password, {String role = AppConstants.roleAdvocate}) async {
    state = state.copyWith(isLoading: true, errorMessage: null);
    await Future.delayed(const Duration(milliseconds: 600));

    if (!email.contains('@')) {
      state = state.copyWith(isLoading: false, errorMessage: 'Please enter a valid email');
      return false;
    }

    final defaultName = role == AppConstants.roleAdvocate
        ? 'Adv. Vikramaditya Shinde'
        : role == AppConstants.roleClient
            ? 'Sunil Patil'
            : 'Aarav Deshmukh';

    final newUser = UserModel(
      id: const Uuid().v4(),
      name: defaultName,
      email: email,
      mobile: '+91 98200 12345',
      role: role,
      barRegistrationNumber: role == AppConstants.roleAdvocate ? 'MAH/1029/2015' : null,
      practiceCourts: role == AppConstants.roleAdvocate ? ['High Court of Bombay', 'Supreme Court of India'] : [],
      isVerified: true,
      createdAt: DateTime.now(),
    );

    await _saveUser(newUser);
    state = state.copyWith(isLoading: false, user: newUser);
    return true;
  }

  Future<void> selectRole(String role) async {
    if (state.user == null) {
      final newUser = UserModel(
        id: const Uuid().v4(),
        name: role == AppConstants.roleAdvocate ? 'Adv. Ananya Iyer' : 'Devendra Kulkarni',
        email: 'user@nyaysetu.in',
        mobile: '+91 98201 54321',
        role: role,
        barRegistrationNumber: role == AppConstants.roleAdvocate ? 'BCI/MH/2016/992' : null,
        practiceCourts: role == AppConstants.roleAdvocate ? ['Bombay High Court'] : [],
        isVerified: true,
        createdAt: DateTime.now(),
      );
      await _saveUser(newUser);
      state = state.copyWith(user: newUser);
    } else {
      final updated = state.user!.copyWith(role: role);
      await _saveUser(updated);
      state = state.copyWith(user: updated);
    }
  }

  Future<void> _saveUser(UserModel user) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kAuthUserKey, jsonEncode(user.toMap()));
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_kAuthUserKey);
    state = state.copyWith(clearUser: true);
  }
}
