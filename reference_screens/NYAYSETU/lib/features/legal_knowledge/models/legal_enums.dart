/// Legal jurisdiction classification
enum LegalJurisdiction {
  central,
  state,
}

/// Status of the legislation or section
enum LegalStatus {
  current,
  amended,
  repealed,
  historical,
}

/// Official verification status of the entry
enum VerificationStatus {
  verified,
  needsReview,
  historical,
  repealed,
}

/// Bail status under criminal procedural codes
enum BailableStatus {
  bailable,
  nonBailable,
  notApplicable,
}

/// Cognizable status (police can arrest without warrant)
enum CognizableStatus {
  cognizable,
  nonCognizable,
  notApplicable,
}

/// Compoundable status (can be settled out of court)
enum CompoundableStatus {
  compoundable,
  nonCompoundable,
  compoundableWithCourtPermission,
  notApplicable,
}

/// Priority tier of official government source
enum OfficialSourceAuthority {
  indiaCode, // Priority 1: India Code (Ministry of Law & Justice)
  legislativeDepartment, // Priority 2: Legislative Department
  supremeCourt, // Priority 3: Supreme Court of India (e-SCR)
  highCourt, // Priority 4: High Courts of India
  eCourts, // Priority 5: eCourts Services
  ministryDepartment, // Priority 6: Relevant Ministry / Department
  officialGazette, // Priority 7: Official Gazette notifications
}

/// Types of legal content entities
enum LegalEntityType {
  act,
  section,
  article,
  rule,
  regulation,
  notification,
  circular,
  ordinance,
  order,
  schedule,
  amendment,
  judgment,
  definition,
  form,
}
