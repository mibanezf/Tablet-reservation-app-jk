
export interface Tablet {
  id: string;
  name: string;
  model: string;
  imageUrl: string;
  description: string;
}

export interface Reservation {
  id:string;
  tabletId: string;
  tabletName: string;
  teacherName: string;
  courseGrade: string;
  objective: string;
  date: string;
  timeSlot: string;
  quantity: number; // Will be derived from selectedTabletIds.length
  selectedTabletIds: number[]; // Array of specific tablet IDs chosen
}

export interface TimeSlotItem {
  id: string;
  label: string;
}

export interface ProblemReport {
  id: string;
  reservationId: string; // To link back to the reservation if needed
  reportedBy: string;
  incidentDate: string;
  affectedTabletIds: string; // User input string, could be multiple IDs or ranges
  problemType: string;
  problemDescription: string;
  status?: 'open' | 'in-progress' | 'resolved'; // Optional status
}

export type Page = 'reservations' | 'history';
