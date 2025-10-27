import { Patient } from '../types';

export const MOCK_DRUG_DATABASE = [
  "Metformin", "Lisinopril", "Amlodipine", "Simvastatin", "Atorvastatin",
  "Omeprazole", "Levothyroxine", "Albuterol", "Gabapentin", "Hydrochlorothiazide", "Aspirin"
];

export const MOCK_PATIENTS: Patient[] = [
  {
    id: 'p1',
    name: 'John Doe',
    risk: 'Medium',
    adherence: 85,
    reminders: [
      { id: 'r1', title: 'Take Metformin 500mg', time: '08:00 AM', completed: true, type: 'medication' },
      { id: 'r2', title: 'Check blood sugar', time: '08:15 AM', completed: true, type: 'activity' },
      { id: 'r3', title: '30-minute walk', time: '10:00 AM', completed: false, type: 'activity' },
      { id: 'r4', title: 'Take Lisinopril 10mg', time: '08:00 PM', completed: false, type: 'medication' },
    ],
    adherenceHistory: [
      { date: 'Day 1', value: 90 }, { date: 'Day 2', value: 80 }, { date: 'Day 3', value: 85 },
      { date: 'Day 4', value: 75 }, { date: 'Day 5', value: 95 }, { date: 'Day 6', value: 85 },
      { date: 'Day 7', value: 88 },
    ],
    clinicianMessages: [
        {id: 'm1', text: "Great job on your adherence this week, John! Keep it up.", timestamp: new Date().toISOString(), read: false }
    ],
  },
  {
    id: 'p2',
    name: 'Jane Smith',
    risk: 'Low',
    adherence: 95,
    reminders: [
       { id: 'r5', title: 'Take Atorvastatin 20mg', time: '09:00 PM', completed: false, type: 'medication' },
       { id: 'r6', title: 'Hydration reminder', time: 'Throughout the day', completed: false, type: 'activity' }
    ],
    adherenceHistory: [
      { date: 'Day 1', value: 100 }, { date: 'Day 2', value: 95 }, { date: 'Day 3', value: 98 },
      { date: 'Day 4', value: 92 }, { date: 'Day 5', value: 100 }, { date: 'Day 6', value: 97 },
      { date: 'Day 7', value: 95 },
    ],
    clinicianMessages: [],
  },
    {
    id: 'p3',
    name: 'Robert Brown',
    risk: 'High',
    adherence: 62,
    reminders: [
       { id: 'r7', title: 'Take Amlodipine 5mg', time: '07:00 AM', completed: true, type: 'medication' },
       { id: 'r8', title: 'Monitor blood pressure', time: '07:15 AM', completed: false, type: 'activity' }
    ],
    adherenceHistory: [
      { date: 'Day 1', value: 50 }, { date: 'Day 2', value: 65 }, { date: 'Day 3', value: 70 },
      { date: 'Day 4', value: 55 }, { date: 'Day 5', value: 60 }, { date: 'Day 6', value: 68 },
      { date: 'Day 7', value: 62 },
    ],
    clinicianMessages: [],
  },
];
