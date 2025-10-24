
import React, { useState, useEffect, useMemo } from 'react';
import { Tablet, TimeSlotItem } from '../types';
import { UserIcon, CalendarIcon, ClockIcon, AcademicCapIcon, TargetIcon, TabletIcon as DeviceIcon, CheckIcon, ArrowUturnLeftIcon, XMarkIcon } from './icons';
import { TOTAL_IPADS_AVAILABLE } from '../constants';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  tablet: Tablet | null;
  date: string | null;
  timeSlot: TimeSlotItem | null;
  onConfirm: (teacherName: string, courseGrade: string, objective: string, selectedTabletIds: number[]) => void;
  reservedTabletIdsForSlot: number[]; 
}

const MAX_TABLETS_PER_RESERVATION = 25;

const ReservationModal: React.FC<ReservationModalProps> = ({ isOpen, onClose, tablet, date, timeSlot, onConfirm, reservedTabletIdsForSlot }) => {
  const [teacherName, setTeacherName] = useState('');
  const [courseGrade, setCourseGrade] = useState('');
  const [objective, setObjective] = useState('');
  const [localSelectedTabletIds, setLocalSelectedTabletIds] = useState<number[]>([]);
  const [showConfirmationStep, setShowConfirmationStep] = useState(false);
  
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const availableTabletCountForSlot = useMemo(() => {
    return TOTAL_IPADS_AVAILABLE - reservedTabletIdsForSlot.length;
  }, [reservedTabletIdsForSlot]);

  useEffect(() => {
    if (isOpen) {
      setTeacherName('');
      setCourseGrade('');
      setObjective('');
      setLocalSelectedTabletIds([]);
      setShowConfirmationStep(false);
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen || !tablet || !date || !timeSlot) return null;

  const validateFormFields = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!teacherName.trim()) newErrors.teacherName = 'Por favor, ingrese el nombre del docente.';
    if (!courseGrade.trim()) newErrors.courseGrade = 'Por favor, ingrese el curso/grado.';
    if (!objective.trim()) newErrors.objective = 'Por favor, ingrese el objetivo de la reserva.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTabletIdSelect = (id: number) => {
    if (reservedTabletIdsForSlot.includes(id)) return; 

    setLocalSelectedTabletIds(prevSelectedIds => {
      const isCurrentlySelected = prevSelectedIds.includes(id);

      if (isCurrentlySelected) {
        // If removing, no need to check for limit
        const newIds = prevSelectedIds.filter(selectedId => selectedId !== id);
        // Clear error if we go under the limit
        if (errors.tabletSelection) {
          setErrors(prev => ({ ...prev, tabletSelection: '' }));
        }
        return newIds;
      } else {
        // If adding, check for limit
        if (prevSelectedIds.length >= MAX_TABLETS_PER_RESERVATION) {
          setErrors(prev => ({ ...prev, tabletSelection: `No puede seleccionar más de ${MAX_TABLETS_PER_RESERVATION} tablets.` }));
          return prevSelectedIds; // Do not add the new ID
        }
        return [...prevSelectedIds, id];
      }
    });
  };

  const handleSelectRange = (start: number, end: number) => {
    const range = Array.from({ length: end - start + 1 }, (_, i) => start + i);
    const availableInRange = range.filter(id => !reservedTabletIdsForSlot.includes(id));

    setLocalSelectedTabletIds(prevSelectedIds => {
      const newSelectionSet = new Set([...prevSelectedIds, ...availableInRange]);
      const newSelectedArray = Array.from(newSelectionSet).sort((a,b) => a-b);
      
      if (newSelectedArray.length > MAX_TABLETS_PER_RESERVATION) {
        setErrors(prev => ({ ...prev, tabletSelection: `No puede seleccionar más de ${MAX_TABLETS_PER_RESERVATION} tablets. Se seleccionaron las disponibles hasta el límite.` }));
        return newSelectedArray.slice(0, MAX_TABLETS_PER_RESERVATION);
      }
      
      if (errors.tabletSelection) {
          setErrors(prev => ({...prev, tabletSelection: ''}));
      }
      return newSelectedArray;
    });
  };

  const handleProceedToConfirmation = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateFormFields()) {
      if (localSelectedTabletIds.length === 0) {
        setErrors(prev => ({ ...prev, tabletSelection: 'Debe seleccionar al menos una tablet.' }));
        return;
      }
       if (localSelectedTabletIds.length > MAX_TABLETS_PER_RESERVATION) {
         setErrors(prev => ({ ...prev, tabletSelection: `No puede reservar más de ${MAX_TABLETS_PER_RESERVATION} tablets.` }));
         return;
      }
      setErrors(prev => ({ ...prev, tabletSelection: '' }));
      setShowConfirmationStep(true);
    }
  };
  
  const handleFinalConfirm = () => {
     if (localSelectedTabletIds.length === 0) { 
        setErrors(prev => ({ ...prev, tabletSelection: 'Error: No hay tablets seleccionadas.' }));
        setShowConfirmationStep(false); 
        return;
      }
    onConfirm(teacherName.trim(), courseGrade.trim(), objective.trim(), [...localSelectedTabletIds].sort((a,b) => a-b) );
  };

  const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const renderQuickSelectButtons = () => (
    <div className="mb-4">
      <label className="block text-xs font-medium text-slate-400 mb-2">Selección Rápida por Rango:</label>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[[1, 10], [11, 20], [21, 30], [31, 40], [41, 50], [51, 60]].map(([start, end]) => (
          <button
            type="button"
            key={`${start}-${end}`}
            onClick={() => handleSelectRange(start, end)}
            className="px-2 py-1.5 rounded-md text-xs font-semibold border transition-colors duration-150 bg-slate-600 text-sky-300 hover:bg-sky-700 border-sky-600"
            aria-label={`Seleccionar tablets del ${start} al ${end}`}
          >
            {`${start} - ${end}`}
          </button>
        ))}
      </div>
    </div>
  );

  const renderTabletGrid = () => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-slate-300 mb-2">
        Seleccione los IDs de las Tablets ({localSelectedTabletIds.length} / {MAX_TABLETS_PER_RESERVATION} max.)
        <span className="text-slate-400 font-normal"> - {availableTabletCountForSlot} disponibles en este horario.</span>
      </label>
      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2 max-h-60 overflow-y-auto p-2 bg-slate-700 rounded border border-slate-600">
        {Array.from({ length: TOTAL_IPADS_AVAILABLE }, (_, i) => i + 1).map(id => {
          const isReserved = reservedTabletIdsForSlot.includes(id);
          const isSelected = localSelectedTabletIds.includes(id);
          return (
            <button
              type="button"
              key={id}
              onClick={() => handleTabletIdSelect(id)}
              disabled={isReserved}
              aria-pressed={isSelected}
              aria-label={isReserved ? `Tablet ID ${id} (Reservada)` : `Seleccionar Tablet ID ${id}`}
              className={`
                p-2 rounded-md text-xs font-medium border transition-all duration-150
                flex items-center justify-center aspect-square
                ${isReserved 
                  ? 'bg-slate-600 text-slate-400 cursor-not-allowed line-through' 
                  : isSelected 
                    ? 'bg-sky-500 text-white ring-2 ring-sky-400' 
                    : 'bg-slate-600 text-sky-300 hover:bg-sky-700 border-sky-600 hover:border-sky-500'
                }
              `}
            >
              {id}
            </button>
          );
        })}
      </div>
      {errors.tabletSelection && <p className="text-red-400 text-xs mt-1">{errors.tabletSelection}</p>}
    </div>
  );

  const inputBaseClasses = "mt-1 block w-full pl-10 pr-3 py-2 rounded-md shadow-sm focus:outline-none sm:text-sm bg-slate-700 text-slate-200 placeholder-slate-400";
  const inputBorderClasses = (hasError: boolean) => 
    `border ${hasError ? 'border-red-500' : 'border-slate-600'} focus:ring-sky-500 focus:border-sky-500`;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50 transition-opacity duration-300 ease-in-out" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="bg-slate-800 text-slate-100 rounded-lg shadow-xl p-6 sm:p-8 w-full max-w-xl transform transition-all duration-300 ease-in-out max-h-[90vh] overflow-y-auto relative">
        <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 transition-colors"
            aria-label="Cerrar modal"
        >
            <XMarkIcon className="w-6 h-6" />
        </button>
        {!showConfirmationStep ? (
          <>
            <h2 id="modal-title" className="text-2xl font-bold text-sky-400 mb-6 text-center pr-8">Solicitar Reserva</h2>
            <div className="mb-6 space-y-3 text-slate-300">
              <div className="flex items-center">
                <DeviceIcon className="w-5 h-5 mr-3 text-sky-400 flex-shrink-0" />
                <span>Tablet: <span className="font-semibold text-slate-100">{tablet.name}</span> ({tablet.model})</span>
              </div>
              <div className="flex items-center">
                <CalendarIcon className="w-5 h-5 mr-3 text-sky-400 flex-shrink-0" />
                <span>Fecha: <span className="font-semibold text-slate-100">{formattedDate}</span></span>
              </div>
              <div className="flex items-center">
                <ClockIcon className="w-5 h-5 mr-3 text-sky-400 flex-shrink-0" />
                <span>Hora: <span className="font-semibold text-slate-100">{timeSlot.label}</span></span>
              </div>
               <div className="flex items-center p-3 bg-sky-700/20 border border-sky-600/50 rounded-md">
                <DeviceIcon className="w-5 h-5 mr-3 text-sky-400 flex-shrink-0" />
                <span className="text-sky-300">Tablets IDs disponibles para este horario: <span className="font-bold text-sky-200">{availableTabletCountForSlot} de {TOTAL_IPADS_AVAILABLE}</span></span>
              </div>
            </div>

            <form onSubmit={handleProceedToConfirmation} className="space-y-4">
              <div>
                <label htmlFor="teacherName" className="block text-sm font-medium text-slate-300 mb-1">Nombre del Docente</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><UserIcon className="h-5 w-5 text-slate-400" /></div>
                  <input type="text" id="teacherName" value={teacherName} onChange={(e) => { setTeacherName(e.target.value); if (errors.teacherName) setErrors(prev => ({...prev, teacherName: ''})); }}
                    className={`${inputBaseClasses} ${inputBorderClasses(!!errors.teacherName)}`}
                    placeholder="Ingrese nombre completo del docente" aria-required="true" aria-invalid={!!errors.teacherName} aria-describedby={errors.teacherName ? "teacherName-error" : undefined} />
                </div>
                {errors.teacherName && <p id="teacherName-error" className="text-red-400 text-xs mt-1">{errors.teacherName}</p>}
              </div>
              
              <div>
                <label htmlFor="courseGrade" className="block text-sm font-medium text-slate-300 mb-1">Curso/Grado</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><AcademicCapIcon className="h-5 w-5 text-slate-400" /></div>
                  <input type="text" id="courseGrade" value={courseGrade} onChange={(e) => { setCourseGrade(e.target.value); if (errors.courseGrade) setErrors(prev => ({...prev, courseGrade: ''})); }}
                    className={`${inputBaseClasses} ${inputBorderClasses(!!errors.courseGrade)}`}
                    placeholder="Ej: 10mo A, Bachillerato" aria-required="true" aria-invalid={!!errors.courseGrade} aria-describedby={errors.courseGrade ? "courseGrade-error" : undefined} />
                </div>
                {errors.courseGrade && <p id="courseGrade-error" className="text-red-400 text-xs mt-1">{errors.courseGrade}</p>}
              </div>

              <div>
                <label htmlFor="objective" className="block text-sm font-medium text-slate-300 mb-1">Objetivo de la Reserva</label>
                <div className="relative">
                    <div className="absolute top-3 left-0 pl-3 flex items-center pointer-events-none"><TargetIcon className="h-5 w-5 text-slate-400" /></div>
                  <textarea id="objective" value={objective} onChange={(e) => { setObjective(e.target.value); if (errors.objective) setErrors(prev => ({...prev, objective: ''})); }} rows={3}
                    className={`${inputBaseClasses} ${inputBorderClasses(!!errors.objective)}`}
                    placeholder="Describa el propósito de la reserva" aria-required="true" aria-invalid={!!errors.objective} aria-describedby={errors.objective ? "objective-error" : undefined} />
                </div>
                {errors.objective && <p id="objective-error" className="text-red-400 text-xs mt-1">{errors.objective}</p>}
              </div>
              
              {renderQuickSelectButtons()}
              {renderTabletGrid()}

              <div className="flex flex-col sm:flex-row sm:justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-4">
                <button type="button" onClick={onClose}
                  className="w-full sm:w-auto px-4 py-2 border border-slate-600 rounded-md shadow-sm text-sm font-medium text-slate-300 bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500 transition-colors">
                  Cancelar
                </button>
                <button type="submit"
                  className="w-full sm:w-auto px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500 transition-colors"
                  disabled={availableTabletCountForSlot === 0 && localSelectedTabletIds.length === 0}
                >
                  Siguiente
                </button>
              </div>
            </form>
          </>
        ) : (
          // Confirmation Step
          <div className="text-center">
             <h2 id="modal-title-confirm" className="text-2xl font-bold text-sky-400 mb-4 pr-8">Confirmar Selección</h2>
            <DeviceIcon className="w-16 h-16 text-sky-400 mx-auto mb-4"/>
            <p className="text-slate-300 text-lg mb-2">
              Ha seleccionado <span className="font-bold text-sky-300">{localSelectedTabletIds.length}</span> tablet(s).
            </p>
            {localSelectedTabletIds.length > 0 && (
              <p className="text-slate-400 text-sm mb-6 max-h-24 overflow-y-auto p-2 bg-slate-700 rounded">
                IDs: {localSelectedTabletIds.join(', ')}
              </p>
            )}
            <p className="text-slate-400 mb-1">Docente: <span className="font-semibold text-slate-200">{teacherName}</span></p>
            <p className="text-slate-400 mb-1">Curso/Grado: <span className="font-semibold text-slate-200">{courseGrade}</span></p>
            <p className="text-slate-400 mb-6">Objetivo: <span className="font-semibold text-slate-200">{objective}</span></p>

            <div className="flex flex-col sm:flex-row sm:justify-center space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                type="button"
                onClick={() => setShowConfirmationStep(false)}
                className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 border border-slate-500 rounded-md shadow-sm text-sm font-medium text-slate-300 bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500 transition-colors"
              >
                <ArrowUturnLeftIcon className="w-5 h-5 mr-2" />
                Regresar
              </button>
              <button
                type="button"
                onClick={handleFinalConfirm}
                className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-green-500 transition-colors"
              >
                <CheckIcon className="w-5 h-5 mr-2" />
                Confirmar Reserva
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReservationModal;
