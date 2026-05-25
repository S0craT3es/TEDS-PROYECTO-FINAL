import type { Patient, RecordEntry } from '@/types';

export function formatDate(dateString: string | undefined | null) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getInitials(fullName: string) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

const avatarClasses = ['bg-teal-50 text-teal-700', 'bg-sky-100 text-sky-700', 'bg-violet-100 text-violet-700', 'bg-amber-100 text-amber-700'];
export function getAvatarClass(fullName: string) {
  const hash = [...fullName].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatarClasses[hash % avatarClasses.length];
}

export function generateId(prefix = 'x') {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export function highlightText(text: string, query: string) {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  return text.replace(regex, '<span class="bg-teal-100 text-teal-700 rounded-sm px-0.5">$1</span>');
}

export function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function downloadCsv(rows: (string | number)[][], filename: string) {
  const csv = rows.map((columns) => columns.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function getLastRecord(patients: Patient[], records: RecordEntry[], patientId: string) {
  return records
    .filter((record) => record.patientId === patientId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
}

export function getRecentPatients(patients: Patient[]) {
  const now = new Date();
  return patients.filter((patient) => {
    const created = new Date(patient.createdAt);
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  });
}
