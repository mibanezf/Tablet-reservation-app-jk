import { Tablet, TimeSlotItem } from './types';

export const INITIAL_TABLETS: Tablet[] = [
  { 
    id: 'ipad-10th-gen', 
    name: 'iPad 10ma Generación', 
    model: 'Chip A14 Bionic', 
    imageUrl: 'https://picsum.photos/seed/ipad10gen/400/300', // Placeholder, replace with actual or preferred image
    description: 'Versátil y potente, ideal para estudio, trabajo y entretenimiento.'
  }
];

export const TOTAL_IPADS_AVAILABLE = 60;

// Generates time slots from 08:00 to 14:40 in 40-minute intervals
const generateTimeSlots = (): TimeSlotItem[] => {
  const slots: TimeSlotItem[] = [];
  let currentTime = 8 * 60; // Start at 08:00 in minutes
  const endTime = 14 * 60 + 40; // End at 14:40 in minutes
  const interval = 40; // 40 minutes interval

  while (currentTime < endTime) {
    const startHour = Math.floor(currentTime / 60).toString().padStart(2, '0');
    const startMinute = (currentTime % 60).toString().padStart(2, '0');
    
    const slotEndTime = currentTime + interval;
    const endHour = Math.floor(slotEndTime / 60).toString().padStart(2, '0');
    const endMinute = (slotEndTime % 60).toString().padStart(2, '0');

    const slotId = `${startHour}:${startMinute}-${endHour}:${endMinute}`;
    const slotLabel = `${startHour}:${startMinute} - ${endHour}:${endMinute}`;
    
    slots.push({ id: slotId, label: slotLabel });
    currentTime += interval;
  }
  return slots;
};

export const AVAILABLE_TIME_SLOTS: TimeSlotItem[] = generateTimeSlots();

export const LOCAL_STORAGE_KEY = 'tabletReservationsApp';
