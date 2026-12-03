class LawyerModel {
  final String id;
  final String name;
  final String barRegistrationNumber;
  final String court;
  final String location;
  final int experienceYears;
  final List<String> practiceAreas;
  final List<String> languages;
  final double consultationFee;
  final double rating;
  final int totalReviews;
  final bool isVerified;
  final bool isAvailableNow;
  final String bio;
  final String contactPhone;
  final String contactEmail;
  final List<String> landmarkCases;

  const LawyerModel({
    required this.id,
    required this.name,
    required this.barRegistrationNumber,
    required this.court,
    required this.location,
    required this.experienceYears,
    required this.practiceAreas,
    required this.languages,
    required this.consultationFee,
    required this.rating,
    required this.totalReviews,
    required this.isVerified,
    required this.isAvailableNow,
    required this.bio,
    required this.contactPhone,
    required this.contactEmail,
    this.landmarkCases = const [],
  });
}
