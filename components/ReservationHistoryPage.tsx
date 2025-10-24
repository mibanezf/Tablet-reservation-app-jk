
import React, { useMemo } from 'react';
import { Reservation } from '../types';
import { CalendarIcon, ClockIcon, UserIcon, TabletIcon as DeviceIcon, AcademicCapIcon, TargetIcon, TagIcon, WrenchScrewdriverIcon, ArchiveBoxIcon, ArrowDownTrayIcon } from './icons';

interface ReservationHistoryPageProps {
  reservations: Reservation[];
  onOpenProblemReportModal: (reservation: Reservation) => void;
}

const ReservationHistoryPage: React.FC<ReservationHistoryPageProps> = ({ reservations, onOpenProblemReportModal }) => {
  const sixMonthsAgo = useMemo(() => {
    const date = new Date();
    date.setMonth(date.getMonth() - 6);
    date.setHours(0, 0, 0, 0); // Start of the day
    return date;
  }, []);

  const historicalReservations = useMemo(() => {
    return reservations
      .filter(res => {
        const reservationDate = new Date(res.date + 'T00:00:00'); // Ensure comparison is date-only
        return reservationDate >= sixMonthsAgo;
      })
      .sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        if (dateB !== dateA) return dateB - dateA; // Sort by date descending (most recent first)
        
        const timeSlotA = parseInt(a.timeSlot.split(':')[0]) * 60 + parseInt(a.timeSlot.split(':')[1].split('-')[0]);
        const timeSlotB = parseInt(b.timeSlot.split(':')[0]) * 60 + parseInt(b.timeSlot.split(':')[1].split('-')[0]);
        return timeSlotB - timeSlotA; // Sort by time descending
      });
  }, [reservations, sixMonthsAgo]);

  const escapeCsvCell = (cellData: any): string => {
    const stringValue = String(cellData == null ? "" : cellData); // handle null/undefined
    if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const handleDownloadCSV = () => {
    if (historicalReservations.length === 0) {
      alert("No hay datos históricos para descargar.");
      return;
    }

    const headers = [
      "ID Reserva", 
      "Tablet", 
      "Docente", 
      "Curso/Grado", 
      "Objetivo", 
      "Fecha", 
      "Hora", 
      "Cantidad", 
      "IDs Tablets Seleccionadas"
    ];

    const csvRows = [
      headers.join(','), // Header row
      ...historicalReservations.map(res => [
        escapeCsvCell(res.id),
        escapeCsvCell(res.tabletName),
        escapeCsvCell(res.teacherName),
        escapeCsvCell(res.courseGrade),
        escapeCsvCell(res.objective),
        escapeCsvCell(res.date),
        escapeCsvCell(res.timeSlot),
        escapeCsvCell(res.quantity),
        escapeCsvCell(res.selectedTabletIds.join('; ')), // Use semicolon if IDs themselves might have commas, or ensure IDs are simple numbers
      ].join(','))
    ];

    const csvString = csvRows.join('\r\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    
    const link = document.createElement("a");
    if (link.download !== undefined) { // Feature detection
      const url = URL.createObjectURL(blob);
      const today = new Date().toISOString().split('T')[0];
      link.setAttribute("href", url);
      link.setAttribute("download", `historial_reservas_${today}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="container mx-auto max-w-5xl py-8 px-4">
      <header className="mb-8 text-center">
        <div className="flex flex-col sm:flex-row justify-center items-center sm:space-x-4 space-y-4 sm:space-y-0">
          <h2 className="text-3xl font-bold text-sky-400 flex items-center justify-center">
            <ArchiveBoxIcon className="w-8 h-8 mr-3" />
            Historial de Reservas (Últimos 6 Meses)
          </h2>
          {historicalReservations.length > 0 && (
            <button
              onClick={handleDownloadCSV}
              className="flex items-center justify-center bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg shadow-md transition-colors duration-150"
              title="Descargar historial como CSV"
            >
              <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
              Descargar CSV
            </button>
          )}
        </div>
      </header>

      {historicalReservations.length === 0 ? (
        <div className="text-center py-12 px-6 bg-slate-800 rounded-lg shadow-xl border border-slate-700">
          <ArchiveBoxIcon className="w-20 h-20 text-slate-600 mx-auto mb-6" />
          <h3 className="text-2xl font-semibold text-slate-300 mb-3">Historial Vacío</h3>
          <p className="text-slate-400">No se encontraron reservas en los últimos 6 meses.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {historicalReservations.map((reservation) => {
            const reservationDateObj = new Date(reservation.date + 'T00:00:00');
            const formattedDate = reservationDateObj.toLocaleDateString(undefined, {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            });

            return (
              <div key={reservation.id} className="bg-slate-800 p-6 rounded-xl shadow-xl border border-slate-700 hover:border-slate-600 transition-colors duration-300">
                <div className="flex flex-col md:flex-row justify-between md:items-start">
                  <div className="flex-grow mb-4 md:mb-0">
                    <h4 className="text-xl font-semibold text-blue-400 mb-3 flex items-center">
                      <DeviceIcon className="w-6 h-6 mr-2.5 flex-shrink-0" /> {reservation.tabletName}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-300">
                      <p className="flex items-center"><UserIcon className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" /> Docente: {reservation.teacherName}</p>
                      <p className="flex items-center"><CalendarIcon className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" /> Fecha: {formattedDate}</p>
                      <p className="flex items-center"><AcademicCapIcon className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" /> Curso/Grado: {reservation.courseGrade}</p>
                      <p className="flex items-center"><ClockIcon className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" /> Hora: {reservation.timeSlot}</p>
                      <p className="flex items-center sm:col-span-2"><DeviceIcon className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" /> Cantidad: {reservation.quantity}</p>
                      {reservation.selectedTabletIds && reservation.selectedTabletIds.length > 0 && (
                        <p className="flex items-start sm:col-span-2">
                          <TagIcon className="w-4 h-4 mr-2 mt-0.5 text-slate-400 flex-shrink-0" /> IDs Tablets: <span className="break-all">{reservation.selectedTabletIds.join(', ')}</span>
                        </p>
                      )}
                       <p className="flex items-start sm:col-span-2"><TargetIcon className="w-4 h-4 mr-2 mt-0.5 text-slate-400 flex-shrink-0" /> Objetivo: <span className="break-all">{reservation.objective}</span></p>
                    </div>
                  </div>
                  <div className="flex-shrink-0 mt-4 md:mt-0 md:ml-6">
                    <button
                      onClick={() => onOpenProblemReportModal(reservation)}
                      className="w-full md:w-auto flex items-center justify-center text-yellow-400 hover:text-yellow-300 transition-colors text-sm font-medium py-2.5 px-4 rounded-md border border-yellow-500 hover:bg-yellow-500 hover:text-slate-800"
                      title="Reportar Problema Técnico para esta reserva pasada"
                      aria-label={`Reportar problema para la reserva de ${reservation.tabletName} del ${formattedDate}`}
                    >
                      <WrenchScrewdriverIcon className="w-4 h-4 mr-2" />
                      Reportar Problema
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ReservationHistoryPage;
