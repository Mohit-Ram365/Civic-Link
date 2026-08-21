import { PriorityLevel } from "@prisma/client";

export function levelFromScore(score: number): PriorityLevel {
  if (score >= 80) return "CRITICAL";
  if (score >= 60) return "HIGH";
  if (score >= 30) return "MEDIUM";
  return "LOW";
}

export function calculatePriorityScore(input: {
  imageSeverity: number;
  sensitiveLocation: boolean;
  duplicateReports: number;
  publicSafetyRisk: number;
  complaintAgeHours?: number;
  officerOverride?: number;
}) {
  const score =
    input.imageSeverity * 0.4 +
    (input.sensitiveLocation ? 100 : 20) * 0.25 +
    Math.min(input.duplicateReports * 8, 100) * 0.15 +
    input.publicSafetyRisk * 10 * 0.1 +
    Math.min(input.complaintAgeHours ?? 0, 72) * 1.38 * 0.05 +
    (input.officerOverride ?? 0) * 20 * 0.05;

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function haversineMeters(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const radius = 6371000;
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * radius * Math.asin(Math.sqrt(h));
}
