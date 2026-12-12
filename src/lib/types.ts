/**
 * PROHORI (প্রহরী) — domain types.
 * Ported from the legacy Java engine (_archive/android/prohori.java) and the
 * shapes used in the legacy web datasets (_archive/legacy-spa/js/data.js).
 */

export type Locale = 'bn' | 'en';

/** Service categories (from Java ServiceCategory). */
export const SERVICE_CATEGORIES = [
  'POLICE',
  'FIRE_AND_RESCUE',
  'MEDICAL_AND_AMBULANCE',
  'DISASTER_MANAGEMENT',
  'CHILD_HELPLINE',
  'WOMEN_AND_CHILD_SUPPORT',
  'BLOOD_BANK',
  'GOVERNMENT_INFO',
] as const;
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

/** Incident report lifecycle (from Java IncidentStatus). */
export const INCIDENT_STATUSES = [
  'DRAFT',
  'SUBMITTED',
  'UNDER_REVIEW',
  'VERIFIED_PUBLISHED',
  'REJECTED',
  'RESOLVED',
] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];

/** Alert severity levels (from Java AlertSeverity). */
export const ALERT_SEVERITIES = [
  'INFO',
  'ADVISORY_MEDIUM',
  'DANGER_HIGH',
  'CRITICAL_EVACUATION',
] as const;
export type AlertSeverity = (typeof ALERT_SEVERITIES)[number];

// --- Dataset shapes ---------------------------------------------------------

export interface Division {
  id: string;
  name_en: string;
  name_bn: string;
  lat: number;
  lng: number;
}

export interface District extends Division {
  division: string;
}

export interface Helpline {
  id: string;
  number: string;
  name_en: string;
  name_bn: string;
  category: string;
  urgent: boolean;
  icon: string;
  desc_en: string;
  desc_bn: string;
  hours: string;
  source: string;
  verified_date: string;
}

export type FacilityType = 'hospital' | 'fire' | 'police' | 'shelter' | 'blood';

export interface Facility {
  id: string;
  name_en: string;
  name_bn: string;
  type: FacilityType;
  division: string;
  district: string;
  lat: number;
  lng: number;
  phone: string;
  address_en: string;
  address_bn: string;
  hours: string;
  verified: boolean;
  source: string;
}

/** Severity as stored in the legacy dataset. */
export type DatasetSeverity = 'high' | 'medium' | 'low';

export interface HazardAlert {
  id: string;
  title_en: string;
  title_bn: string;
  category: string;
  severity: DatasetSeverity;
  status: string;
  areas_en: string[];
  areas_bn: string[];
  issued_at: string;
  expires_at: string;
  source: string;
  instructions_en: string;
  instructions_bn: string;
}

export interface Guide {
  id: string;
  icon: string;
  read_time: number;
  category_en: string;
  category_bn: string;
  title_en: string;
  title_bn: string;
  summary_en: string;
  summary_bn: string;
  steps_en: string[];
  steps_bn: string[];
  source: string;
}

export interface ChecklistItem {
  id: string;
  category: 'kit' | 'docs' | 'plan';
  title_en: string;
  title_bn: string;
  checked: boolean;
}

export interface IncidentReportRecord {
  id: string;
  title_en: string;
  title_bn: string;
  category: string;
  division: string;
  district: string;
  location: string;
  description_en: string;
  description_bn: string;
  status: string;
  timestamp: string;
  moderated_by: string;
}

export interface MissingPerson {
  id: string;
  name: string;
  name_bn: string;
  gender: string;
  last_seen_date: string;
  last_seen_location_en: string;
  last_seen_location_bn: string;
  gd_case_no: string;
  reporting_authority: string;
  contact_phone: string;
  status: string;
  notes_en: string;
  notes_bn: string;
}

export interface BloodBank {
  id: string;
  name_en: string;
  name_bn: string;
  division: string;
  district: string;
  address_en: string;
  address_bn: string;
  phone: string;
  mobile: string;
  hours: string;
  verified: boolean;
}

export interface ProhoriData {
  divisions: Division[];
  districts: District[];
  nationalHelplines: Helpline[];
  facilities: Facility[];
  alerts: HazardAlert[];
  guides: Guide[];
  checklistItems: ChecklistItem[];
  incidentReports: IncidentReportRecord[];
  missingPersons: MissingPerson[];
  bloodBanks: BloodBank[];
}
