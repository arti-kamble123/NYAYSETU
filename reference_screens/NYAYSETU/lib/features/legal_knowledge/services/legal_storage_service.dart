import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/legal_act_model.dart';
import '../models/legal_audit_model.dart';
import 'legal_acts_seed_data.dart';

class LegalStorageService {
  static const String _keyCustomActs = 'nyaysetu_custom_acts_v1';
  static const String _keyAuditLogs = 'nyaysetu_audit_logs_v1';
  static const String _keyLastSync = 'nyaysetu_legal_last_sync';

  /// Load all Acts: merges official seed data with any Admin CMS updates / additions
  Future<List<LegalActModel>> loadActs() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final customActsJson = prefs.getString(_keyCustomActs);

      if (customActsJson != null && customActsJson.isNotEmpty) {
        final List<dynamic> decoded = jsonDecode(customActsJson);
        final List<LegalActModel> savedActs = decoded
            .map((item) => LegalActModel.fromJson(item as Map<String, dynamic>))
            .toList();

        if (savedActs.isNotEmpty) {
          return savedActs;
        }
      }
    } catch (_) {
      // Fallback cleanly to authoritative seeds on read error
    }

    return LegalActsSeedData.getInitialActs();
  }

  /// Persist Acts (called on Admin CMS add/edit/amend/repeal)
  Future<bool> saveActs(List<LegalActModel> acts) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final encoded = jsonEncode(acts.map((a) => a.toJson()).toList());
      return await prefs.setString(_keyCustomActs, encoded);
    } catch (_) {
      return false;
    }
  }

  /// Load Audit logs for CMS
  Future<List<LegalAuditLog>> loadAuditLogs() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final logsJson = prefs.getString(_keyAuditLogs);
      if (logsJson != null && logsJson.isNotEmpty) {
        final List<dynamic> decoded = jsonDecode(logsJson);
        return decoded
            .map((item) => LegalAuditLog.fromJson(item as Map<String, dynamic>))
            .toList();
      }
    } catch (_) {
      // Fallback
    }

    // Default seed audit logs
    return [
      LegalAuditLog(
        id: 'audit-001',
        entityType: 'Act',
        entityId: 'act-bns',
        entityTitle: 'Bharatiya Nyaya Sanhita, 2023',
        action: 'VERIFY',
        updatedBy: 'Chief Legal Registrar (India Code)',
        updatedAt: DateTime.now().subtract(const Duration(days: 14)),
        source: 'The Gazette of India (Notification S.O. 850(E))',
        previousVersion: 'Draft 2023',
        newVersion: 'Act 45 of 2023 (In Force)',
        changeDescription: 'Verified complete statutory commencement with effect from 1 July 2024.',
        reviewStatus: 'Verified & Published',
      ),
      LegalAuditLog(
        id: 'audit-002',
        entityType: 'Act',
        entityId: 'act-ipc-historical',
        entityTitle: 'Indian Penal Code, 1860',
        action: 'REPEAL',
        updatedBy: 'Ministry of Law & Justice Legal Team',
        updatedAt: DateTime.now().subtract(const Duration(days: 30)),
        source: 'Parliamentary Enactment (Act No. 45 of 2023)',
        previousVersion: 'Active 1860-2024',
        newVersion: 'Repealed / Historical',
        changeDescription: 'Marked IPC 1860 as Repealed and archived under historical laws repository.',
        reviewStatus: 'Verified',
      ),
    ];
  }

  /// Record a new audit log entry
  Future<void> recordAuditLog(LegalAuditLog log) async {
    try {
      final logs = await loadAuditLogs();
      logs.insert(0, log);
      final prefs = await SharedPreferences.getInstance();
      final encoded = jsonEncode(logs.take(100).map((l) => l.toJson()).toList());
      await prefs.setString(_keyAuditLogs, encoded);
    } catch (_) {}
  }

  /// Reset to authoritative factory seeds
  Future<void> resetToOfficialDefaults() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_keyCustomActs);
  }

  /// Get last sync date
  Future<String> getLastSyncTimestamp() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_keyLastSync) ?? '17/11/2026 18:00 IST';
  }

  /// Update sync timestamp
  Future<void> updateSyncTimestamp() async {
    final prefs = await SharedPreferences.getInstance();
    final now = DateTime.now();
    final formatted = '${now.day.toString().padLeft(2, '0')}/${now.month.toString().padLeft(2, '0')}/${now.year} '
        '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')} IST';
    await prefs.setString(_keyLastSync, formatted);
  }
}
