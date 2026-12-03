import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:uuid/uuid.dart';
import '../models/legal_act_model.dart';
import '../models/legal_section_model.dart';
import '../models/legal_version_model.dart';
import '../models/legal_enums.dart';
import '../models/legal_category.dart';
import '../models/constitution_model.dart';
import '../models/state_law_model.dart';
import '../models/legal_form_model.dart';
import '../models/legal_audit_model.dart';
import '../../judgments/models/judgment_model.dart';
import '../services/legal_acts_seed_data.dart';
import '../services/legal_seed_data.dart';
import '../services/legal_storage_service.dart';

// Storage service provider
final legalStorageServiceProvider = Provider<LegalStorageService>((ref) {
  return LegalStorageService();
});

// Primary Legal Knowledge Provider: manages all Acts and Sections
final legalKnowledgeProvider =
    StateNotifierProvider<LegalKnowledgeNotifier, List<LegalActModel>>((ref) {
  final storage = ref.watch(legalStorageServiceProvider);
  return LegalKnowledgeNotifier(storage);
});

// Constitution Providers
final preambleDataProvider = Provider<PreambleData>((ref) {
  return LegalSeedData.preamble;
});

final constitutionPartsProvider = Provider<List<ConstitutionPartModel>>((ref) {
  return LegalSeedData.constitutionParts;
});

final constitutionArticlesProvider =
    StateNotifierProvider<ConstitutionArticlesNotifier, List<ConstitutionArticleModel>>((ref) {
  return ConstitutionArticlesNotifier();
});

final constitutionSchedulesProvider = Provider<List<ConstitutionScheduleModel>>((ref) {
  return LegalSeedData.constitutionSchedules;
});

final constitutionAmendmentsProvider = Provider<List<ConstitutionAmendmentModel>>((ref) {
  return LegalSeedData.landmarkAmendments;
});

final constitutionalBodiesProvider = Provider<List<ConstitutionalBodyModel>>((ref) {
  return LegalSeedData.constitutionalBodies;
});

final legislativeListsProvider = Provider<List<LegislativeListEntryModel>>((ref) {
  return LegalSeedData.legislativeListEntries;
});

// Judgments Provider
final landmarkJudgmentsProvider =
    StateNotifierProvider<LandmarkJudgmentsNotifier, List<JudgmentModel>>((ref) {
  return LandmarkJudgmentsNotifier();
});

// Forms & Glossary Providers
final statutoryFormsProvider = Provider<List<LegalFormModel>>((ref) {
  return LegalActsSeedData.getStatutoryForms();
});

final legalDefinitionsProvider = Provider<List<LegalDefinitionModel>>((ref) {
  return LegalActsSeedData.getLegalDefinitions();
});

// Supported States Provider
final supportedStatesProvider = Provider<List<StateProfileModel>>((ref) {
  return StateProfileModel.supportedStates;
});

// All 42 Categories Provider
final allLegalCategoriesProvider = Provider<List<LegalCategory>>((ref) {
  return LegalCategory.allCategories;
});

// Audit Logs Provider
final legalAuditLogsProvider =
    StateNotifierProvider<LegalAuditLogsNotifier, List<LegalAuditLog>>((ref) {
  final storage = ref.watch(legalStorageServiceProvider);
  return LegalAuditLogsNotifier(storage);
});

// ============================================================================
// NOTIFIERS IMPLEMENTATION
// ============================================================================

class LegalKnowledgeNotifier extends StateNotifier<List<LegalActModel>> {
  final LegalStorageService _storage;

  LegalKnowledgeNotifier([LegalStorageService? storage])
      : _storage = storage ?? LegalStorageService(),
        super(LegalActsSeedData.getInitialActs()) {
    _loadPersistedActs();
  }

  Future<void> _loadPersistedActs() async {
    final acts = await _storage.loadActs();
    if (acts.isNotEmpty) {
      state = acts;
    }
  }

  /// Add a brand new Act (Admin CMS)
  Future<void> addAct(LegalActModel newAct, {required String updatedBy}) async {
    state = [newAct, ...state];
    await _storage.saveActs(state);
    await _storage.recordAuditLog(LegalAuditLog(
      id: const Uuid().v4(),
      entityType: 'Act',
      entityId: newAct.id,
      entityTitle: newAct.titleEn,
      action: 'CREATE',
      updatedBy: updatedBy,
      updatedAt: DateTime.now(),
      source: newAct.sourceUrl,
      previousVersion: 'None',
      newVersion: newAct.version,
      changeDescription: 'Added new statutory enactment: ${newAct.titleEn}',
      reviewStatus: 'Published',
    ));
  }

  /// Edit/Update an Act (Admin CMS)
  Future<void> updateAct(LegalActModel updatedAct, {required String updatedBy, required String changeDescription}) async {
    final prev = state.firstWhere((a) => a.id == updatedAct.id, orElse: () => updatedAct);
    state = state.map((a) => a.id == updatedAct.id ? updatedAct : a).toList();
    await _storage.saveActs(state);
    await _storage.recordAuditLog(LegalAuditLog(
      id: const Uuid().v4(),
      entityType: 'Act',
      entityId: updatedAct.id,
      entityTitle: updatedAct.titleEn,
      action: 'UPDATE',
      updatedBy: updatedBy,
      updatedAt: DateTime.now(),
      source: updatedAct.sourceUrl,
      previousVersion: prev.version,
      newVersion: updatedAct.version,
      changeDescription: changeDescription,
      reviewStatus: 'Verified',
    ));
  }

  /// Add a Section to an existing Act (Admin CMS)
  Future<void> addSection(String actId, LegalSectionModel newSection, {required String updatedBy}) async {
    final actIndex = state.indexWhere((a) => a.id == actId);
    if (actIndex == -1) return;

    final act = state[actIndex];
    final updatedSections = [...act.sections, newSection];
    final updatedAct = act.copyWith(sections: updatedSections);

    final updatedActs = [...state];
    updatedActs[actIndex] = updatedAct;
    state = updatedActs;

    await _storage.saveActs(state);
    await _storage.recordAuditLog(LegalAuditLog(
      id: const Uuid().v4(),
      entityType: 'Section',
      entityId: newSection.id,
      entityTitle: '${act.titleEn} - ${newSection.sectionNumber}',
      action: 'CREATE',
      updatedBy: updatedBy,
      updatedAt: DateTime.now(),
      source: newSection.sourceUrl,
      previousVersion: 'None',
      newVersion: newSection.version,
      changeDescription: 'Added new section provision: ${newSection.sectionNumber}',
      reviewStatus: 'Published',
    ));
  }

  /// Update Section (Admin CMS)
  Future<void> updateSection(String actId, LegalSectionModel updatedSection, {required String updatedBy, required String changeDescription}) async {
    final actIndex = state.indexWhere((a) => a.id == actId);
    if (actIndex == -1) return;

    final act = state[actIndex];
    final secIndex = act.sections.indexWhere((s) => s.id == updatedSection.id);
    if (secIndex == -1) return;

    final prevSec = act.sections[secIndex];
    final updatedSections = [...act.sections];
    updatedSections[secIndex] = updatedSection;
    final updatedAct = act.copyWith(sections: updatedSections);

    final updatedActs = [...state];
    updatedActs[actIndex] = updatedAct;
    state = updatedActs;

    await _storage.saveActs(state);
    await _storage.recordAuditLog(LegalAuditLog(
      id: const Uuid().v4(),
      entityType: 'Section',
      entityId: updatedSection.id,
      entityTitle: '${act.titleEn} - ${updatedSection.sectionNumber}',
      action: 'UPDATE',
      updatedBy: updatedBy,
      updatedAt: DateTime.now(),
      source: updatedSection.sourceUrl,
      previousVersion: prevSec.version,
      newVersion: updatedSection.version,
      changeDescription: changeDescription,
      reviewStatus: 'Verified',
    ));
  }

  /// Mark an Act as Repealed with Version Control (Admin CMS)
  Future<void> markActRepealed(String actId, {
    required String repealedByAct,
    required String repealedDate,
    required String updatedBy,
  }) async {
    final actIndex = state.indexWhere((a) => a.id == actId);
    if (actIndex == -1) return;

    final act = state[actIndex];
    final newVersion = LegalVersionModel(
      versionNumber: 'Repealed (${act.version})',
      effectiveFrom: act.commencementDate,
      effectiveTo: repealedDate,
      repealedByAct: repealedByAct,
      changeDescriptionEn: 'Repealed by $repealedByAct on $repealedDate.',
      changeDescriptionHi: '$repealedByAct द्वारा $repealedDate को निरसित।',
      changeDescriptionMr: '$repealedByAct द्वारे $repealedDate रोजी रद्दबातल.',
      gazetteNotificationRef: 'Official Gazette Notification',
      officialUrl: act.sourceUrl,
      lastVerifiedDate: DateTime.now().toString().split(' ')[0],
    );

    final updatedAct = act.copyWith(
      status: LegalStatus.repealed,
      isRepealed: true,
      repealedDate: repealedDate,
      repealedBy: repealedByAct,
      versions: [...act.versions, newVersion],
    );

    final updatedActs = [...state];
    updatedActs[actIndex] = updatedAct;
    state = updatedActs;

    await _storage.saveActs(state);
    await _storage.recordAuditLog(LegalAuditLog(
      id: const Uuid().v4(),
      entityType: 'Act',
      entityId: act.id,
      entityTitle: act.titleEn,
      action: 'REPEAL',
      updatedBy: updatedBy,
      updatedAt: DateTime.now(),
      source: act.sourceUrl,
      previousVersion: act.version,
      newVersion: 'Repealed',
      changeDescription: 'Marked law as repealed by $repealedByAct on $repealedDate.',
      reviewStatus: 'Verified',
    ));
  }

  /// Verify and approve legal content
  Future<void> verifyContent(String actId, {required String verifiedBy}) async {
    final actIndex = state.indexWhere((a) => a.id == actId);
    if (actIndex == -1) return;

    final act = state[actIndex];
    final today = '${DateTime.now().day.toString().padLeft(2, '0')}/${DateTime.now().month.toString().padLeft(2, '0')}/${DateTime.now().year}';
    final updatedAct = act.copyWith(
      verificationStatus: VerificationStatus.verified,
      lastVerifiedDate: today,
    );

    final updatedActs = [...state];
    updatedActs[actIndex] = updatedAct;
    state = updatedActs;

    await _storage.saveActs(state);
    await _storage.recordAuditLog(LegalAuditLog(
      id: const Uuid().v4(),
      entityType: 'Act',
      entityId: act.id,
      entityTitle: act.titleEn,
      action: 'VERIFY',
      updatedBy: verifiedBy,
      updatedAt: DateTime.now(),
      source: act.sourceUrl,
      previousVersion: act.version,
      newVersion: act.version,
      changeDescription: 'Legal content verified against official India Code gazette.',
      reviewStatus: 'Verified',
    ));
  }

  /// Reset to authoritative factory seeds
  Future<void> resetToOfficialDefaults() async {
    await _storage.resetToOfficialDefaults();
    state = LegalActsSeedData.getInitialActs();
  }
}

class ConstitutionArticlesNotifier extends StateNotifier<List<ConstitutionArticleModel>> {
  ConstitutionArticlesNotifier() : super(LegalSeedData.constitutionArticles);

  void addArticle(ConstitutionArticleModel newArticle) {
    state = [...state, newArticle];
  }
}

class LandmarkJudgmentsNotifier extends StateNotifier<List<JudgmentModel>> {
  LandmarkJudgmentsNotifier() : super(LegalActsSeedData.getLandmarkJudgments());

  void addJudgment(JudgmentModel judgment) {
    state = [judgment, ...state];
  }
}

class LegalAuditLogsNotifier extends StateNotifier<List<LegalAuditLog>> {
  final LegalStorageService _storage;

  LegalAuditLogsNotifier(this._storage) : super([]) {
    _loadLogs();
  }

  Future<void> _loadLogs() async {
    state = await _storage.loadAuditLogs();
  }

  Future<void> addLog(LegalAuditLog log) async {
    state = [log, ...state];
    await _storage.recordAuditLog(log);
  }
}
