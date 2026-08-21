/**
 * Privacy-preserving anonymous identity utilities.
 * These functions help strip citizen PII from data
 * before it is sent to Municipality, Worker, or Government dashboards.
 */

/**
 * Strips citizen PII from a complaint object for public/non-citizen views.
 * Returns only complaint data with anonymous reporter info.
 */
export function stripCitizenPII<T extends { citizen?: unknown; anonymousId?: string | null }>(
  complaint: T,
): Omit<T, "citizen"> & { anonymousReporter: string } {
  const { citizen, ...rest } = complaint as any;

  return {
    ...rest,
    anonymousReporter: complaint.anonymousId
      ? `Reporter ${complaint.anonymousId}`
      : "Anonymous Citizen",
  } as any;
}

/**
 * Strips citizen PII from an array of complaints.
 */
export function stripCitizenPIIFromArray<T extends { citizen?: unknown; anonymousId?: string | null }>(
  complaints: T[],
): Array<Omit<T, "citizen"> & { anonymousReporter: string }> {
  return complaints.map(stripCitizenPII);
}

/**
 * Creates a safe view of complaint data for public dashboards.
 * Removes: citizen name, email, phone
 * Keeps: complaint ID, anonymous ID, title, description, images, location, status, priority
 */
export function createPublicComplaintView(complaint: any) {
  if (!complaint) return complaint;
  const safe = { ...complaint };
  delete safe.citizen;
  safe.anonymousReporter = complaint.anonymousId
    ? `Reporter ${complaint.anonymousId}`
    : "Anonymous Citizen";
  return safe;
}