import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/lawyer_model.dart';

final directoryProvider = StateNotifierProvider<DirectoryNotifier, List<LawyerModel>>((ref) {
  return DirectoryNotifier();
});

class DirectoryNotifier extends StateNotifier<List<LawyerModel>> {
  DirectoryNotifier() : super(_initialLawyers);

  static final List<LawyerModel> _initialLawyers = [
    const LawyerModel(
      id: 'adv-1',
      name: 'Adv. Rajeshwar Rao',
      barRegistrationNumber: 'MAH/4829/2012',
      court: 'High Court of Judicature at Bombay',
      location: 'Mumbai, Maharashtra',
      experienceYears: 14,
      practiceAreas: ['Civil', 'Corporate', 'Property', 'Arbitration'],
      languages: ['English', 'Marathi', 'Hindi'],
      consultationFee: 2500,
      rating: 4.9,
      totalReviews: 128,
      isVerified: true,
      isAvailableNow: true,
      bio:
          'Specialist in Commercial Summary Suits, RERA real estate litigation, and contractual disputes before Bombay High Court and NCLT Mumbai.',
      contactPhone: '+91 98200 12345',
      contactEmail: 'adv.rajeshwar@nyaysetu.in',
      landmarkCases: ['M/s Vardhaman Logistics v. Apex Infra', 'Re: Godrej Realty Arbitral Award'],
    ),
    const LawyerModel(
      id: 'adv-2',
      name: 'Adv. Meenakshi Sundaram',
      barRegistrationNumber: 'D/1298/2008',
      court: 'Supreme Court of India',
      location: 'New Delhi, Delhi',
      experienceYears: 18,
      practiceAreas: ['Constitutional', 'Criminal', 'Cyber', 'Women & Child'],
      languages: ['English', 'Hindi'],
      consultationFee: 4000,
      rating: 4.95,
      totalReviews: 242,
      isVerified: true,
      isAvailableNow: true,
      bio:
          'Advocate-on-Record (AoR) at Supreme Court of India specializing in Special Leave Petitions (SLPs), Article 32 Writs, and Bharatiya Nyaya Sanhita criminal appeals.',
      contactPhone: '+91 98110 54321',
      contactEmail: 'adv.meenakshi@nyaysetu.in',
      landmarkCases: ['Association for Civil Rights v. Union of India', 'State of NCT v. K. Sharma'],
    ),
    const LawyerModel(
      id: 'adv-3',
      name: 'Adv. Aniket Shinde',
      barRegistrationNumber: 'MAH/3104/2017',
      court: 'District & Sessions Court, Pune',
      location: 'Pune, Maharashtra',
      experienceYears: 9,
      practiceAreas: ['Criminal', 'Consumer', 'Motor Vehicle', 'Family'],
      languages: ['Marathi', 'Hindi', 'English'],
      consultationFee: 1500,
      rating: 4.8,
      totalReviews: 89,
      isVerified: true,
      isAvailableNow: false,
      bio:
          'Dedicated litigation counsel in Pune focusing on Sec 138 Negotiable Instruments, Bail applications under BNSS, and Consumer Forum disputes.',
      contactPhone: '+91 99220 99881',
      contactEmail: 'adv.aniket@nyaysetu.in',
      landmarkCases: ['Consumer Forum Claim against Pune Metro Builders'],
    ),
    const LawyerModel(
      id: 'adv-4',
      name: 'Adv. Priya Deshmukh',
      barRegistrationNumber: 'MAH/5521/2015',
      court: 'Bombay High Court & Family Court Bandra',
      location: 'Mumbai, Maharashtra',
      experienceYears: 11,
      practiceAreas: ['Family', 'Civil', 'Cyber', 'Property'],
      languages: ['English', 'Marathi', 'Hindi'],
      consultationFee: 2000,
      rating: 4.85,
      totalReviews: 112,
      isVerified: true,
      isAvailableNow: true,
      bio:
          'Expert counsel in Matrimonial Law, Hindu Marriage Act, custody battles, Domestic Violence Act relief, and mutual consent divorce petitions.',
      contactPhone: '+91 98204 77112',
      contactEmail: 'adv.priya@nyaysetu.in',
      landmarkCases: ['Landmark Custody Order before High Court Appellate Side'],
    ),
  ];
}
