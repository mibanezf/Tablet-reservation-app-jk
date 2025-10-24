
import React from 'react';
import { Reservation } from '../types';
import { ClockIcon, UserIcon, TabletIcon as DeviceIcon, TrashIcon, TagIcon, WrenchScrewdriverIcon } from './icons';

interface ReservationsListProps {
  reservations: Reservation[];
  onCancelReservation: (reservationId: string) => void;
  onOpenProblemReportModal: (reservation: Reservation) => void;
}

const ReservationsList: React.FC<ReservationsListProps> = ({ reservations, onCancelReservation, onOpenProblemReportModal }) => {
  if (reservations.length === 0) {
    return (
      <div className="text-center py-10 px-6 bg-slate-700/50 rounded-lg shadow-inner">
        <DeviceIcon className="w-16 h-16 text-slate-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-300 mb-2">No Hay Reservas para Hoy</h3>
        <p className="text-slate-400 text-sm">Cuando se realice una reserva para hoy, aparecerá aquí.</p>
      </div>
    );
  }

  // Sorting by time slot for today's view
  const sortedReservations = [...reservations].sort((a, b) => {
    return a.timeSlot.localeCompare(b.timeSlot);
  });

  return (
    <div className="space-y-3">
      {sortedReservations.map((reservation) => (
          <div key={reservation.id} className="bg-slate-700 p-4 rounded-lg shadow-lg border border-slate-600">
            <div className="flex justify-between items-start">
              <div className="flex-grow">
                <h4 className="font-semibold text-blue-400 mb-2 flex items-center">
                  <ClockIcon className="w-5 h-5 mr-2 flex-shrink-0" /> {reservation.timeSlot}
                </h4>
                <div className="space-y-1.5 text-sm text-slate-300 pl-1">
                  <p className="flex items-center"><UserIcon className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" /> {reservation.teacherName}</p>
                  <p className="flex items-center"><DeviceIcon className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" /> {reservation.quantity} x {reservation.tabletName}</p>
                  {reservation.selectedTabletIds && reservation.selectedTabletIds.length > 0 && (
                    <p className="flex items-start">
                      <TagIcon className="w-4 h-4 mr-2 mt-0.5 text-slate-400 flex-shrink-0" /> 
                      <span className="break-all">IDs: {reservation.selectedTabletIds.join(', ')}</span>
                    </p>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0 flex flex-col space-y-2">
                 <button
                  onClick={() => onCancelReservation(reservation.id)}
                  className="flex items-center justify-center text-red-400 hover:text-red-300 transition-colors text-xs font-medium p-2 rounded-md border border-red-500/30 hover:bg-red-500/20"
                  title="Cancelar Reserva"
                  aria-label={`Cancelar reserva de las ${reservation.timeSlot}`}
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onOpenProblemReportModal(reservation)}
                  className="flex items-center justify-center text-yellow-400 hover:text-yellow-300 transition-colors text-xs font-medium p-2 rounded-md border border-yellow-500/30 hover:bg-yellow-500/20"
                  title="Reportar Problema Técnico"
                  aria-label={`Reportar problema para la reserva de ${reservation.timeSlot}`}
                >
                  <WrenchScrewdriverIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};

export default ReservationsList;
