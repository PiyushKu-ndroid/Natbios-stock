import type { LeadAuditEntry, LeadSubmissionResult, LeadType } from '../types/database';

export const STORAGE_KEY = 'natbios_lead_submissions';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createLeadId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `lead_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getLeadSubmissions(): LeadAuditEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeadAuditEntry[]) : [];
  } catch {
    return [];
  }
}

export async function submitLead(
  type: LeadType,
  payload: Record<string, string>
): Promise<LeadSubmissionResult> {
  const trimmedPayload: Record<string, string> = {};
  for (const [key, value] of Object.entries(payload)) {
    trimmedPayload[key] = typeof value === 'string' ? value.trim() : String(value ?? '').trim();
  }

  const email = trimmedPayload.email ?? '';
  const fullName = trimmedPayload.fullName || trimmedPayload.name || '';
  const projectTitle = trimmedPayload.projectTitle || trimmedPayload.title || '';
  const reason = trimmedPayload.reason ?? '';

  if (type === 'newsletter') {
    if (!EMAIL_REGEX.test(email)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
  } else if (type === 'pledge') {
    if (!fullName) {
      return { ok: false, message: 'Please enter your full name.' };
    }
    if (!EMAIL_REGEX.test(email)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (!projectTitle) {
      return { ok: false, message: 'Please enter a project title.' };
    }
  } else if (type === 'waitlist') {
    if (!fullName) {
      return { ok: false, message: 'Please enter your full name.' };
    }
    if (!EMAIL_REGEX.test(email)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (!reason) {
      return { ok: false, message: 'Please share your reason for joining.' };
    }
  }

  const entry: LeadAuditEntry = {
    id: createLeadId(),
    type,
    payload: trimmedPayload,
    submittedAt: new Date().toISOString(),
  };

  try {
    const existing = getLeadSubmissions();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...existing].slice(0, 100)));
  } catch {
    // Non-fatal if storage is unavailable
  }

  const messageByType: Record<LeadType, string> = {
    pledge: 'Project Pledge Received Successfully!',
    waitlist: 'Waitlist Received Successfully!',
    newsletter: 'Newsletter Subscription Received Successfully!',
  };

  return {
    ok: true,
    message: messageByType[type],
    entry,
  };
}

export const leadsService = {
  STORAGE_KEY,
  submitLead,
  getLeadSubmissions,
};
