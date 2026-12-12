/**
 * PROHORI (প্রহরী) — core rules ported from the legacy Java engine.
 */
import type { IncidentStatus, Locale } from './types';

/**
 * Allowed moderation moves for an incident report.
 * The Java engine allowed any change; this keeps the order the statuses describe.
 */
const NEXT_STATUSES: Record<IncidentStatus, IncidentStatus[]> = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['UNDER_REVIEW', 'REJECTED'],
  UNDER_REVIEW: ['VERIFIED_PUBLISHED', 'REJECTED'],
  VERIFIED_PUBLISHED: ['RESOLVED'],
  REJECTED: [],
  RESOLVED: [],
};

export function canChangeStatus(from: IncidentStatus, to: IncidentStatus): boolean {
  return NEXT_STATUSES[from].includes(to);
}

/** Only these statuses are shown to the public. */
export function isPublicStatus(status: IncidentStatus): boolean {
  return status === 'VERIFIED_PUBLISHED' || status === 'RESOLVED';
}

export interface SosPayload {
  eventId: string;
  timestamp: Date;
  latitude: number;
  longitude: number;
  mapLink: string;
  message: Record<Locale, string>;
}

/** Builds the SOS message, only after the user has agreed to share location. */
export function buildSosPayload(latitude: number, longitude: number, note?: string): SosPayload {
  const mapLink = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
  const trimmed = note?.trim();
  return {
    eventId: 'SOS-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
    timestamp: new Date(),
    latitude,
    longitude,
    mapLink,
    message: {
      en: `EMERGENCY HELP NEEDED! I am at location: ${mapLink}.${trimmed ? ' Note: ' + trimmed : ''} [PROHORI Platform]`,
      bn: `জরুরি সহায়তা প্রয়োজন! আমার বর্তমান অবস্থান: ${mapLink}।${trimmed ? ' নোট: ' + trimmed : ''} [প্রহরী প্ল্যাটফর্ম]`,
    },
  };
}
