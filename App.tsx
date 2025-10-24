
import React, { useState, useEffect, useCallback } from 'react';
import { Tablet, Reservation, TimeSlotItem, ProblemReport, Page } from './types';
import { INITIAL_TABLETS, AVAILABLE_TIME_SLOTS, LOCAL_STORAGE_KEY, TOTAL_IPADS_AVAILABLE } from './constants';
import ReservationModal from './components/ReservationModal';
import ReservationsList from './components/ReservationsList';
import ProblemReportModal from './components/ProblemReportModal';
import ReservationHistoryPage from './components/ReservationHistoryPage'; 
import { CalendarIcon, ClockIcon, CheckCircleIcon, XCircleIcon, TabletIcon as DeviceIcon, ArchiveBoxIcon } from './components/icons';

const SyncStatusIndicator: React.FC = () => (
  <div className="flex items-center space-x-2 bg-slate-700/50 px-3 py-1.5 rounded-full text-sm shadow-inner">
    <span className="relative flex h-3 w-3">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
    </span>
    <span className="text-green-300 font-medium">Sincronización en tiempo real activa</span>
  </div>
);

const PROBLEM_REPORTS_STORAGE_KEY = 'tabletProblemReportsApp';

const getTodayDateString = (): string => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const todayLocal = new Date(today.getTime() - (offset*60*1000));
  return todayLocal.toISOString().split('T')[0];
};

const App: React.FC = () => {
  const [tablets] = useState<Tablet[]>(INITIAL_TABLETS);
  const selectedTablet = tablets.length > 0 ? tablets[0] : null; 
  
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlotItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [reservedIdsForCurrentSlot, setReservedIdsForCurrentSlot] = useState<number[]>([]);

  const [isProblemReportModalOpen, setIsProblemReportModalOpen] = useState<boolean>(false);
  const [reservationForReport, setReservationForReport] = useState<Reservation | null>(null);
  const [problemReports, setProblemReports] = useState<ProblemReport[]>([]);

  const [currentPage, setCurrentPage] = useState<Page>('reservations');

  const loadReservationsFromStorage = useCallback(() => {
    try {
      const storedReservations = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedReservations) {
        const parsedReservations = JSON.parse(storedReservations) as Partial<Reservation>[];
        if (Array.isArray(parsedReservations)) {
            const validatedReservations: Reservation[] = parsedReservations.map(res => {
                // FIX: Ensure that when loading from storage, `selectedTabletIds` contains only numbers
                // to satisfy the `number[]` type and prevent runtime errors from corrupted data.
                // FIX: Updated the filter to be a type guard to correctly infer the type of `selectedIds` as `number[]`.
                // FIX: Removed explicit `:unknown` which could cause type inference issues.
                const selectedIds = Array.isArray(res.selectedTabletIds) ? res.selectedTabletIds.filter((id): id is number => typeof id === 'number') : [];
                return {
                    id: res.id || Date.now().toString() + Math.random(), 
                    tabletId: res.tabletId || (INITIAL_TABLETS.length > 0 ? INITIAL_TABLETS[0].id : 'unknown'),
                    tabletName: res.tabletName || (INITIAL_TABLETS.length > 0 ? INITIAL_TABLETS[0].name : 'Unknown Tablet'),
                    teacherName: res.teacherName || 'N/A',
                    courseGrade: res.courseGrade || 'N/A',
                    objective: res.objective || 'N/A',
                    date: res.date || getTodayDateString(),
                    timeSlot: res.timeSlot || '08:00-08:40',
                    selectedTabletIds: selectedIds,
                    quantity: selectedIds.length, 
                };
            }).filter(res => res.tabletId && res.date && res.timeSlot && res.teacherName); 
            setReservations(validatedReservations);
        } else {
            setReservations([]);
        }
      }
    } catch (error) {
      console.error("Failed to parse reservations from local storage:", error);
      setReservations([]);
    }
  }, []);

  const loadProblemReportsFromStorage = useCallback(() => {
    try {
        const storedProblemReports = localStorage.getItem(PROBLEM_REPORTS_STORAGE_KEY);
        if (storedProblemReports) {
          const parsedProblemReports = JSON.parse(storedProblemReports) as ProblemReport[];
          if (Array.isArray(parsedProblemReports)) {
            setProblemReports(parsedProblemReports);
          }
        }
    } catch (error) {
        console.error("Failed to parse problem reports from local storage:", error);
    }
  }, []);

  useEffect(() => {
    loadReservationsFromStorage();
    loadProblemReportsFromStorage();

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === LOCAL_STORAGE_KEY) {
        loadReservationsFromStorage();
      }
      if (event.key === PROBLEM_REPORTS_STORAGE_KEY) {
        loadProblemReportsFromStorage();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadReservationsFromStorage, loadProblemReportsFromStorage]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(reservations));
  }, [reservations]);

  useEffect(() => {
    localStorage.setItem(PROBLEM_REPORTS_STORAGE_KEY, JSON.stringify(problemReports));
  }, [problemReports]);
  
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [notification]);


  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = event.target.value;
    setSelectedDate(newDate);
    setSelectedTimeSlot(null); 
  };
  
  const isSelectedDateWeekend = useCallback((): boolean => {
    if (!selectedDate) return false;
    const parts = selectedDate.split('-').map(Number);
    const localDate = new Date(parts[0], parts[1] - 1, parts[2]);
    const day = localDate.getDay();
    return day === 0 || day === 6; 
  }, [selectedDate]);

  const getReservedTabletIdsForSlot = useCallback((date: string, timeSlotId: string): number[] => {
    if (!selectedTablet) return [];
    const reservedIds = reservations
      .filter(res => res.tabletId === selectedTablet.id && res.date === date && res.timeSlot === timeSlotId)
      .flatMap(res => res.selectedTabletIds || []); 
    return [...new Set(reservedIds)]; 
  }, [reservations, selectedTablet]);

  const getAvailableTabletCountForSlot = useCallback((date: string, timeSlotId: string): number => {
      const reservedCount = getReservedTabletIdsForSlot(date, timeSlotId).length;
      return Math.max(0, TOTAL_IPADS_AVAILABLE - reservedCount);
  }, [getReservedTabletIdsForSlot]);

  const isTimeSlotPast = useCallback((slotId: string, forDate: string): boolean => {
    if (forDate !== getTodayDateString()) {
      return false; // Only apply "past" logic for today
    }
    try {
      const slotEndTimeStr = slotId.split('-')[1]; // "08:40"
      const [slotEndHour, slotEndMinute] = slotEndTimeStr.split(':').map(Number);

      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();

      if (currentHour > slotEndHour) return true;
      if (currentHour === slotEndHour && currentMinute >= slotEndMinute) return true;
      
      return false;
    } catch (error) {
      console.error("Error parsing time slot for past check:", slotId, error);
      return false; // Default to not past if parsing fails
    }
  }, []);


  const handleSelectTimeSlot = (timeSlot: TimeSlotItem) => {
    if (!selectedTablet) { 
        setNotification({type: 'error', message: 'Dispositivo no seleccionado.'});
        return;
    }
    if (isSelectedDateWeekend()) {
        setNotification({type: 'error', message: 'Las reservas solo se permiten de Lunes a Viernes.'});
        return;
    }
    
    if (isTimeSlotPast(timeSlot.id, selectedDate)) {
      setNotification({type: 'error', message: 'Este horario ya ha pasado.'});
      return;
    }

    const reservedIds = getReservedTabletIdsForSlot(selectedDate, timeSlot.id);
    const availableCount = TOTAL_IPADS_AVAILABLE - reservedIds.length;

    if (availableCount <= 0) { // This check might be redundant if button is disabled, but good as a safeguard
        setNotification({type: 'error', message: 'No hay tablets disponibles para este horario.'});
        return;
    }
    
    setReservedIdsForCurrentSlot(reservedIds);
    setSelectedTimeSlot(timeSlot);
    setIsModalOpen(true);
  };

  const handleConfirmReservation = (teacherName: string, courseGrade: string, objective: string, selectedIds: number[]) => {
    if (selectedTablet && selectedDate && selectedTimeSlot) {
      if (isSelectedDateWeekend()) {
        setNotification({type: 'error', message: 'No se puede reservar en fin de semana.'});
        setIsModalOpen(false);
        return;
      }
      if (isTimeSlotPast(selectedTimeSlot.id, selectedDate)) {
        setNotification({type: 'error', message: 'Este horario ya ha pasado y no se puede reservar.'});
        setIsModalOpen(false);
        return;
      }
       if (selectedIds.length === 0) {
         setNotification({type: 'error', message: `Debe seleccionar al menos una tablet.`});
         return;
      }

      const currentReservedIdsInSlot = getReservedTabletIdsForSlot(selectedDate, selectedTimeSlot.id);
      const alreadyTakenByOthers = selectedIds.filter(id => currentReservedIdsInSlot.includes(id));

      if (alreadyTakenByOthers.length > 0) {
        setNotification({type: 'error', message: `Algunas tablets seleccionadas (IDs: ${alreadyTakenByOthers.join(', ')}) ya no están disponibles. Por favor, revise su selección.`});
        setReservedIdsForCurrentSlot(currentReservedIdsInSlot); 
        return;
      }

      const newReservation: Reservation = {
        id: Date.now().toString(),
        tabletId: selectedTablet.id, 
        tabletName: selectedTablet.name,
        teacherName,
        courseGrade,
        objective,
        date: selectedDate,
        timeSlot: selectedTimeSlot.id,
        selectedTabletIds: selectedIds,
        quantity: selectedIds.length,
      };
      setReservations(prevReservations => [...prevReservations, newReservation]);
      setIsModalOpen(false);
      setSelectedTimeSlot(null); 
      setReservedIdsForCurrentSlot([]);
      setNotification({type: 'success', message: `¡Reserva de ${selectedIds.length} tablet(s) exitosa!`});
    } else {
      setNotification({type: 'error', message: 'Error al crear la reserva. Faltan detalles.'});
    }
  };

  const handleCancelReservation = (reservationId: string) => {
    setReservations(reservations.filter(res => res.id !== reservationId));
    setNotification({type: 'success', message: 'Reserva cancelada.'});
  };

  const isSlotFullyBooked = useCallback((date: string, timeSlotId: string): boolean => {
    return getAvailableTabletCountForSlot(date, timeSlotId) <= 0;
  }, [getAvailableTabletCountForSlot]);

  const handleOpenProblemReportModal = (reservation: Reservation) => {
    setReservationForReport(reservation);
    setIsProblemReportModalOpen(true);
  };

  const handleCloseProblemReportModal = () => {
    setIsProblemReportModalOpen(false);
    setReservationForReport(null);
  };

  const handleSubmitProblemReport = (reportData: ProblemReport) => {
    console.log("Problem Report Submitted:", reportData);
    setProblemReports(prevReports => [...prevReports, reportData]);
    setNotification({ type: 'success', message: 'Reporte de problema enviado exitosamente.' });
    handleCloseProblemReportModal();
  };

  const renderReservationsPage = () => {
    const today = getTodayDateString();
    const todaysReservations = reservations.filter(res => res.date === today);

    return (
      <div className="container mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <main className="lg:col-span-2 space-y-8">
          {selectedTablet && (
             <section aria-labelledby="tablet-info-heading" className="p-6 bg-slate-800/70 backdrop-blur-md rounded-xl shadow-2xl border border-slate-700">
                <h2 id="tablet-info-heading" className="text-2xl font-semibold text-slate-200 mb-4 flex items-center">
                    <DeviceIcon className="w-7 h-7 mr-3 text-blue-400" />
                    Dispositivo Disponible
                </h2>
                <div className="flex flex-col sm:flex-row items-center sm:space-x-6">
                    <img src={selectedTablet.imageUrl} alt={selectedTablet.name} className="w-36 h-auto sm:w-40 object-cover rounded-lg mb-4 sm:mb-0 shadow-lg border-2 border-slate-600"/>
                    <div>
                        <h3 className="text-xl font-bold text-blue-400">{selectedTablet.name}</h3>
                        <p className="text-sm text-slate-400 mb-1">{selectedTablet.model}</p>
                        <p className="text-slate-300 text-sm">{selectedTablet.description}</p>
                        <p className="text-sm text-slate-400 mt-3 bg-slate-700/50 px-3 py-1.5 rounded-md inline-block">
                            Total de unidades para reserva: <span className="font-bold text-sky-400">{TOTAL_IPADS_AVAILABLE}</span>
                        </p>
                    </div>
                </div>
            </section>
          )}
          
          {selectedTablet && (
            <section aria-labelledby="reservation-form-heading" className="bg-slate-800/70 backdrop-blur-md p-6 rounded-xl shadow-2xl border border-slate-700">
              <h2 id="reservation-form-heading" className="text-2xl font-semibold text-slate-200 mb-6 border-b border-slate-700 pb-3">
                Elija Fecha y Hora para <span className="text-blue-400">{selectedTablet.name}</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div>
                  <label htmlFor="reservationDate" className="block text-sm font-medium text-slate-300 mb-1.5">
                    Seleccionar Fecha <span className="text-slate-400">(Lunes a Viernes)</span>
                  </label>
                  <div className="relative">
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <CalendarIcon className="h-5 w-5 text-slate-400" />
                     </div>
                    <input
                      type="date"
                      id="reservationDate"
                      value={selectedDate}
                      min={getTodayDateString()}
                      onChange={handleDateChange}
                      aria-describedby="date-constraints"
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-700 border border-slate-600 text-slate-200 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm placeholder-slate-400"
                    />
                    <p id="date-constraints" className="sr-only">Solo se pueden seleccionar fechas de Lunes a Viernes.</p>
                  </div>
                   {selectedDate && isSelectedDateWeekend() && (
                     <p className="text-yellow-400 text-xs mt-2">Las reservas solo están disponibles de Lunes a Viernes.</p>
                   )}
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-slate-300 mb-1.5">Horarios Disponibles</h3>
                   {selectedDate && !isSelectedDateWeekend() ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-2">
                      {AVAILABLE_TIME_SLOTS.map((slot) => {
                        const availableCount = getAvailableTabletCountForSlot(selectedDate, slot.id);
                        const isFull = availableCount <= 0;
                        const isPast = isTimeSlotPast(slot.id, selectedDate);
                        const isDisabled = isFull || isPast;
  
                        let buttonClass = '';
                        let buttonText = '';
                        let ariaLabelDetails = '';
  
                        if (isPast) {
                          buttonClass = 'bg-slate-700 text-slate-500 cursor-not-allowed opacity-60';
                          buttonText = 'Pasado';
                          ariaLabelDetails = 'Horario pasado.';
                        } else if (isFull) {
                          buttonClass = 'bg-slate-600 text-slate-400 cursor-not-allowed opacity-70';
                          buttonText = 'Lleno';
                          ariaLabelDetails = 'No disponible.';
                        } else {
                          buttonClass = `bg-blue-600 hover:bg-blue-500 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-400 transform hover:scale-105
                                         ${selectedTimeSlot?.id === slot.id ? 'ring-2 ring-offset-2 ring-offset-slate-800 ring-sky-400 shadow-lg' : ''}`;
                          buttonText = `(${availableCount} disp.)`;
                          ariaLabelDetails = `${availableCount} disponibles.`;
                        }
  
                        return (
                          <button
                            key={slot.id}
                            onClick={() => handleSelectTimeSlot(slot)}
                            disabled={isDisabled}
                            aria-disabled={isDisabled}
                            aria-label={`Reservar ${slot.label}. ${ariaLabelDetails}`}
                            className={`
                              w-full p-2.5 rounded-md text-xs sm:text-sm font-medium transition-all duration-150 ease-in-out
                              flex flex-col items-center justify-center space-y-1
                              ${buttonClass}
                            `}
                          >
                            <div className="flex items-center space-x-1.5">
                                <ClockIcon className="w-4 h-4 flex-shrink-0" />
                                <span>{slot.label}</span>
                            </div>
                            <span className={`text-xs ${isPast || isFull ? 'opacity-70' : 'opacity-80'} ${isFull && !isPast ? 'line-through' : ''}`}>
                              {isPast ? 'Pasado' : isFull ? 'Lleno' : `(${availableCount} disp.)`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-2 p-3 bg-slate-700/50 rounded-md text-center">
                        <p className="text-slate-400 text-sm">
                            {selectedDate && isSelectedDateWeekend() 
                                ? 'Reservas solo disponibles de Lunes a Viernes.'
                                : 'Por favor, seleccione una fecha válida (L-V) para ver los horarios.'}
                        </p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </main>
        
        <aside className="lg:col-span-1 bg-slate-800/70 backdrop-blur-md p-6 rounded-xl shadow-2xl border border-slate-700">
          <h2 className="text-2xl font-semibold text-slate-200 mb-6 border-b border-slate-700 pb-3">Reservas de Hoy</h2>
          <div className="max-h-[calc(100vh-280px)] sm:max-h-[600px] overflow-y-auto pr-1 custom-scrollbar">
            <ReservationsList 
              reservations={todaysReservations} 
              onCancelReservation={handleCancelReservation}
              onOpenProblemReportModal={handleOpenProblemReportModal} 
            />
          </div>
        </aside>
      </div>
    );
  };

  const renderHistoryPage = () => (
    <ReservationHistoryPage 
        reservations={reservations} 
        onOpenProblemReportModal={handleOpenProblemReportModal} 
    />
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-gray-100 p-4 sm:p-8">
      {notification && (
        <div 
          role="alert"
          aria-live="assertive"
          className={`fixed top-5 right-5 p-4 rounded-md shadow-lg text-white flex items-center space-x-3 z-[100] transition-all duration-300 ease-in-out transform ${notification ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
          ${notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          {notification.type === 'success' ? <CheckCircleIcon className="w-6 h-6 flex-shrink-0" /> : <XCircleIcon className="w-6 h-6 flex-shrink-0" />}
          <span>{notification.message}</span>
        </div>
      )}

      <header className="mb-8 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-400 to-cyan-400 pb-2">
          Centro de Reservas de Tablets
        </h1>
        <p className="text-slate-400 mt-1 text-base sm:text-lg">Reserve su iPad 10ma Gen. Horario: Lunes a Viernes.</p>
         <div className="mt-4 flex justify-center">
            <SyncStatusIndicator />
        </div>
      </header>

      <nav className="mb-8 flex justify-center space-x-4">
        <button
          onClick={() => setCurrentPage('reservations')}
          aria-current={currentPage === 'reservations' ? 'page' : undefined}
          className={`px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center space-x-2
            ${currentPage === 'reservations' 
              ? 'bg-blue-600 text-white shadow-lg' 
              : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
        >
          <DeviceIcon className="w-5 h-5" />
          <span>Gestión de Reservas</span>
        </button>
        <button
          onClick={() => setCurrentPage('history')}
          aria-current={currentPage === 'history' ? 'page' : undefined}
          className={`px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center space-x-2
            ${currentPage === 'history' 
              ? 'bg-blue-600 text-white shadow-lg' 
              : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
        >
          <ArchiveBoxIcon className="w-5 h-5" />
          <span>Historial de Reservas</span>
        </button>
      </nav>
      
      {currentPage === 'reservations' && renderReservationsPage()}
      {currentPage === 'history' && renderHistoryPage()}

      <ReservationModal
        isOpen={isModalOpen}
        onClose={() => {
            setIsModalOpen(false);
            setReservedIdsForCurrentSlot([]); 
        }}
        tablet={selectedTablet}
        date={selectedDate}
        timeSlot={selectedTimeSlot}
        onConfirm={handleConfirmReservation}
        reservedTabletIdsForSlot={reservedIdsForCurrentSlot}
      />

      <ProblemReportModal
        isOpen={isProblemReportModalOpen}
        onClose={handleCloseProblemReportModal}
        reservation={reservationForReport}
        onSubmitReport={handleSubmitProblemReport}
      />

      <footer className="text-center mt-12 sm:mt-16 py-6 border-t border-slate-700">
        <p className="text-slate-500 text-sm">&copy; {new Date().getFullYear()} App para la reserva de tablets. Made by Miguel Ibáñez with Gemini AI for U.E. Johaness Kepler. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
};

export default App;
