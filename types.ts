export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
}

export interface PrescriptionData {
  medications: Medication[];
  diseaseProfile: string;
  reasoning?: string;
}

export interface Reminder {
  id: string;
  title: string;
  time: string;
  completed: boolean;
  type: 'medication' | 'activity';
}

export type HealthRisk = 'Low' | 'Medium' | 'High';

export interface ClinicianMessage {
  id: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export interface Patient {
  id: string;
  name: string;
  risk: HealthRisk;
  adherence: number; // percentage
  reminders: Reminder[];
  adherenceHistory: { date: string; value: number }[];
  clinicianMessages: ClinicianMessage[];
}

export interface Clinician {
  id: string;
  name: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface BaseUser {
  id: string;
  email: string;
  name: string;
  role: 'patient' | 'clinician';
  profileId: string | null;
}

export interface AuthenticatedUser {
  user: BaseUser;
  profile: Patient | Clinician | null;
}
