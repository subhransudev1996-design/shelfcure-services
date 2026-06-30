import type { Lead } from './types';
import { SERVICE_LINES } from './types';

// ─── CSV parsing ─────────────────────────────────────────────────────────────
// Minimal RFC-4180 parser: quoted fields, embedded commas/newlines, "" escapes.

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  const src = text.replace(/^﻿/, ''); // strip BOM

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  // Drop fully-empty trailing rows
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

// ─── Header → Lead field mapping ─────────────────────────────────────────────

type LeadField =
  | 'company' | 'name' | 'address' | 'city' | 'district' | 'state' | 'pincode'
  | 'phone' | 'altPhone' | 'whatsapp' | 'email'
  | 'facebookUrl' | 'instagramUrl' | 'linkedinUrl' | 'youtubeUrl'
  | 'googleMapsUrl' | 'googleBusinessUrl' | 'reviewCount' | 'rating'
  | 'sourceUrl' | 'dateCollected' | 'notes' | 'websiteStatus' | 'estimatedValue';

/** Normalized header → lead field. Keys are lowercase alphanumeric-only. */
const HEADER_MAP: Record<string, LeadField> = {
  clinicname: 'company',
  companyname: 'company',
  company: 'company',
  businessname: 'company',
  ownerdentistname: 'name',
  ownername: 'name',
  dentistname: 'name',
  contactname: 'name',
  name: 'name',
  fulladdress: 'address',
  address: 'address',
  city: 'city',
  district: 'district',
  state: 'state',
  pincode: 'pincode',
  zipcode: 'pincode',
  mobilenumber: 'phone',
  phonenumber: 'phone',
  phone: 'phone',
  mobile: 'phone',
  alternatemobilenumber: 'altPhone',
  alternatenumber: 'altPhone',
  altphone: 'altPhone',
  whatsappnumber: 'whatsapp',
  whatsapp: 'whatsapp',
  emailaddress: 'email',
  email: 'email',
  facebookurl: 'facebookUrl',
  facebook: 'facebookUrl',
  instagramurl: 'instagramUrl',
  instagram: 'instagramUrl',
  linkedinurl: 'linkedinUrl',
  linkedin: 'linkedinUrl',
  youtubeurl: 'youtubeUrl',
  youtube: 'youtubeUrl',
  googlemapsurl: 'googleMapsUrl',
  googlebusinessprofileurl: 'googleBusinessUrl',
  googlebusinessurl: 'googleBusinessUrl',
  googlereviewcount: 'reviewCount',
  reviewcount: 'reviewCount',
  googlerating: 'rating',
  rating: 'rating',
  sourceurl: 'sourceUrl',
  source: 'sourceUrl',
  datecollected: 'dateCollected',
  notes: 'notes',
  note: 'notes',
  websitestatus: 'websiteStatus',
  estimatedvalue: 'estimatedValue',
};

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export interface CsvImportResult {
  /** Leads ready to insert (without id/createdAt/updatedAt) */
  leads: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>[];
  /** Headers in the file that could not be mapped */
  unmappedHeaders: string[];
  /** Rows skipped because they had no clinic/company and no contact name */
  skippedRows: number;
}

/**
 * Convert raw CSV text into lead drafts. Rows missing both a company and a
 * name are skipped. `serviceInterest` is applied to every imported lead.
 */
export function csvToLeads(text: string, serviceInterest: string): CsvImportResult {
  const rows = parseCSV(text);
  if (rows.length < 2) return { leads: [], unmappedHeaders: [], skippedRows: 0 };

  const headers = rows[0].map(normalizeHeader);
  const unmappedHeaders = rows[0].filter((h, i) => !(headers[i] in HEADER_MAP) && h.trim() !== '');
  const leads: CsvImportResult['leads'] = [];
  let skippedRows = 0;

  for (const cells of rows.slice(1)) {
    const draft: Record<string, string> = {};
    headers.forEach((h, i) => {
      const field = HEADER_MAP[h];
      if (field && cells[i] !== undefined) draft[field] = cells[i].trim();
    });

    if (!draft.company && !draft.name) { skippedRows++; continue; }

    leads.push({
      name: draft.name ?? '',
      company: draft.company ?? draft.name ?? '',
      email: draft.email ?? '',
      phone: draft.phone ?? '',
      source: 'cold-outreach',
      status: 'new',
      estimatedValue: Number(draft.estimatedValue) || 0,
      serviceInterest: serviceInterest || SERVICE_LINES[0],
      notes: draft.notes ?? '',
      nextFollowUpDate: '',
      followUps: [],
      assignedTo: '',
      address: draft.address ?? '',
      city: draft.city ?? '',
      district: draft.district ?? '',
      state: draft.state ?? '',
      pincode: draft.pincode ?? '',
      altPhone: draft.altPhone ?? '',
      whatsapp: draft.whatsapp ?? '',
      facebookUrl: draft.facebookUrl ?? '',
      instagramUrl: draft.instagramUrl ?? '',
      linkedinUrl: draft.linkedinUrl ?? '',
      youtubeUrl: draft.youtubeUrl ?? '',
      googleMapsUrl: draft.googleMapsUrl ?? '',
      googleBusinessUrl: draft.googleBusinessUrl ?? '',
      reviewCount: draft.reviewCount ?? '',
      rating: draft.rating ?? '',
      sourceUrl: draft.sourceUrl ?? '',
      dateCollected: draft.dateCollected ?? '',
      websiteStatus: draft.websiteStatus ?? '',
    });
  }

  return { leads, unmappedHeaders, skippedRows };
}

// ─── CSV export ───────────────────────────────────────────────────────────────
// Inverse of the parser above: quotes any field containing a comma, quote, or
// newline, doubling embedded quotes (same RFC-4180 rules parseCSV assumes).

export function toCsv(headers: string[], rows: (string | number)[][]): string {
  const escape = (value: string | number): string => {
    const s = String(value);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers, ...rows].map((row) => row.map(escape).join(','));
  return lines.join('\r\n');
}

/** Browser-only — triggers a file download via Blob + anchor-click (same technique as the JSON backup export on /admin/settings). */
export function downloadCsv(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
