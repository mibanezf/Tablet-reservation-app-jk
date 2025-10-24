
import React, { useState, useEffect } from 'react';
import { Reservation, ProblemReport } from '../types';
import { UserIcon, CalendarIcon, TabletIcon as DeviceIcon, WrenchScrewdriverIcon, ExclamationTriangleIcon, IdentificationIcon, DocumentTextIcon } from './icons';

interface ProblemReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservation: Reservation | null;
  onSubmitReport: (reportData: ProblemReport) => void;
}

const PROBLEM_TYPES = [
  "No enciende",
  "Pantalla dañada/rota",
  "Software lento o no responde",
  "Problemas de conexión Wi-Fi/Internet",
  "Batería no carga / dura poco",
  "Problemas con aplicaciones específicas",
  "Audio/Sonido defectuoso",
  "Botones no funcionan",
  "Sobrecalentamiento",
  "Otro (especificar)",
];

const getTodayDateString = (): string => {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const todayLocal = new Date(today.getTime() - (offset*60*1000));
  return todayLocal.toISOString().split('T')[0];
};


const ProblemReportModal: React.FC<ProblemReportModalProps> = ({ isOpen, onClose, reservation, onSubmitReport }) => {
  const [affectedTabletIds, setAffectedTabletIds] = useState('');
  const [problemType, setProblemType] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [reportedBy, setReportedBy] = useState('');
  const [incidentDate, setIncidentDate] = useState(getTodayDateString());
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (isOpen && reservation) {
      setAffectedTabletIds(reservation.selectedTabletIds.join(', '));
      setReportedBy(reservation.teacherName);
      setIncidentDate(getTodayDateString()); // Reset date to today when opening
      setProblemType('');
      setProblemDescription('');
      setErrors({});
    }
  }, [isOpen, reservation]);

  if (!isOpen || !reservation) return null;

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (!affectedTabletIds.trim()) newErrors.affectedTabletIds = 'Por favor, ingrese los IDs de las tablets afectadas.';
    if (!problemType) newErrors.problemType = 'Por favor, seleccione un tipo de problema.';
    if (!problemDescription.trim()) newErrors.problemDescription = 'Por favor, describa el problema.';
    if (problemDescription.trim().length < 10) newErrors.problemDescription = 'La descripción debe tener al menos 10 caracteres.';
    if (!reportedBy.trim()) newErrors.reportedBy = 'Por favor, ingrese el nombre de quien reporta.';
    if (!incidentDate) newErrors.incidentDate = 'Por favor, seleccione la fecha del incidente.';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      const reportData: ProblemReport = {
        id: Date.now().toString(),
        reservationId: reservation.id,
        affectedTabletIds,
        problemType,
        problemDescription,
        reportedBy,
        incidentDate,
        status: 'open',
      };
      onSubmitReport(reportData);
    }
  };

  const formattedReservationDate = new Date(reservation.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const affectedTabletIdsInputClasses = [
    'mt-1', 'block', 'w-full', 'pl-10', 'pr-3', 'py-2',
    'bg-slate-600', 'border', 'text-slate-200', 'rounded-md', 'shadow-sm',
    'focus:outline-none', 'focus:ring-yellow-500', 'focus:border-yellow-500', 'sm:text-sm',
    errors.affectedTabletIds ? 'border-red-500' : 'border-slate-500'
  ].join(' ');

  const problemTypeSelectClasses = [
    'mt-1', 'block', 'w-full', 'pl-10', 'pr-3', 'py-2',
    'bg-slate-600', 'border', 'text-slate-200', 'rounded-md', 'shadow-sm',
    'focus:outline-none', 'focus:ring-yellow-500', 'focus:border-yellow-500', 'sm:text-sm',
    errors.problemType ? 'border-red-500' : 'border-slate-500'
  ].join(' ');

  const problemDescriptionTextareaClasses = [
    'mt-1', 'block', 'w-full', 'pl-10', 'pr-3', 'py-2',
    'bg-slate-600', 'border', 'text-slate-200', 'rounded-md', 'shadow-sm',
    'focus:outline-none', 'focus:ring-yellow-500', 'focus:border-yellow-500', 'sm:text-sm',
    errors.problemDescription ? 'border-red-500' : 'border-slate-500'
  ].join(' ');
  
  const reportedByInputClasses = [
    'mt-1', 'block', 'w-full', 'pl-10', 'pr-3', 'py-2',
    'bg-slate-600', 'border', 'text-slate-200', 'rounded-md', 'shadow-sm',
    'focus:outline-none', 'focus:ring-yellow-500', 'focus:border-yellow-500', 'sm:text-sm',
    errors.reportedBy ? 'border-red-500' : 'border-slate-500'
  ].join(' ');

  const incidentDateInputClasses = [
    'mt-1', 'block', 'w-full', 'pl-10', 'pr-3', 'py-2',
    'bg-slate-600', 'border', 'text-slate-200', 'rounded-md', 'shadow-sm',
    'focus:outline-none', 'focus:ring-yellow-500', 'focus:border-yellow-500', 'sm:text-sm',
    errors.incidentDate ? 'border-red-500' : 'border-slate-500'
  ].join(' ');

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-80 flex items-center justify-center p-4 z-50 transition-opacity duration-300 ease-in-out" aria-labelledby="problem-modal-title" role="dialog" aria-modal="true">
      <div className="bg-slate-700 text-gray-100 rounded-lg shadow-xl p-6 sm:p-8 w-full max-w-xl transform transition-all duration-300 ease-in-out max-h-[90vh] overflow-y-auto">
        <h2 id="problem-modal-title" className="text-2xl font-bold text-yellow-400 mb-6 text-center flex items-center justify-center">
          <WrenchScrewdriverIcon className="w-7 h-7 mr-3" />
          Reportar Problema Técnico
        </h2>
        
        <div className="mb-6 p-3 bg-slate-600 rounded-md border border-slate-500 text-sm">
            <p className="flex items-center mb-1"><DeviceIcon className="w-4 h-4 mr-2 text-sky-400"/> Tablet(s) de la Reserva: <span className="font-semibold">{reservation.tabletName}</span></p>
            <p className="flex items-center"><CalendarIcon className="w-4 h-4 mr-2 text-sky-400"/> Fecha Reserva: <span className="font-semibold">{formattedReservationDate}</span> @ <span className="font-semibold">{reservation.timeSlot}</span></p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="affectedTabletIds" className="block text-sm font-medium text-slate-300 mb-1">IDs de Tablets Afectadas</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><IdentificationIcon className="h-5 w-5 text-slate-400" /></div>
                <input 
                    type="text" 
                    id="affectedTabletIds" 
                    value={affectedTabletIds} 
                    onChange={(e) => {setAffectedTabletIds(e.target.value); if(errors.affectedTabletIds) setErrors(prev => ({...prev, affectedTabletIds: ''}));}}
                    className={affectedTabletIdsInputClasses}
                    placeholder="Ej: 3, 15, 20-25" 
                    aria-required="true" 
                    aria-invalid={!!errors.affectedTabletIds} 
                    aria-describedby={errors.affectedTabletIds ? "affectedTabletIds-error" : undefined} 
                />
            </div>
            {errors.affectedTabletIds && <p id="affectedTabletIds-error" className="text-red-400 text-xs mt-1">{errors.affectedTabletIds}</p>}
          </div>

          <div>
            <label htmlFor="problemType" className="block text-sm font-medium text-slate-300 mb-1">Tipo de Problema</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><ExclamationTriangleIcon className="h-5 w-5 text-slate-400" /></div>
                <select 
                    id="problemType" 
                    value={problemType} 
                    onChange={(e) => {setProblemType(e.target.value); if(errors.problemType) setErrors(prev => ({...prev, problemType: ''}));}}
                    className={problemTypeSelectClasses}
                    aria-required="true" 
                    aria-invalid={!!errors.problemType} 
                    aria-describedby={errors.problemType ? "problemType-error" : undefined}>
                    <option value="" disabled>Seleccione un tipo</option>
                    {PROBLEM_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
            </div>
            {errors.problemType && <p id="problemType-error" className="text-red-400 text-xs mt-1">{errors.problemType}</p>}
          </div>

          <div>
            <label htmlFor="problemDescription" className="block text-sm font-medium text-slate-300 mb-1">Descripción del Problema</label>
             <div className="relative">
                <div className="absolute top-3 left-0 pl-3 flex items-center pointer-events-none"><DocumentTextIcon className="h-5 w-5 text-slate-400" /></div>
                <textarea 
                    id="problemDescription" 
                    value={problemDescription} 
                    onChange={(e) => {setProblemDescription(e.target.value); if(errors.problemDescription) setErrors(prev => ({...prev, problemDescription: ''}));}} 
                    rows={3}
                    className={problemDescriptionTextareaClasses}
                    placeholder="Detalle el problema observado..." 
                    aria-required="true" 
                    aria-invalid={!!errors.problemDescription} 
                    aria-describedby={errors.problemDescription ? "problemDescription-error" : undefined} />
            </div>
            {errors.problemDescription && <p id="problemDescription-error" className="text-red-400 text-xs mt-1">{errors.problemDescription}</p>}
          </div>

          <div>
            <label htmlFor="reportedBy" className="block text-sm font-medium text-slate-300 mb-1">Reportado por</label>
            <div className="relative">
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><UserIcon className="h-5 w-5 text-slate-400" /></div>
                <input 
                    type="text" 
                    id="reportedBy" 
                    value={reportedBy} 
                    onChange={(e) => {setReportedBy(e.target.value); if(errors.reportedBy) setErrors(prev => ({...prev, reportedBy: ''}));}}
                    className={reportedByInputClasses}
                    placeholder="Nombre de quien reporta" 
                    aria-required="true" 
                    aria-invalid={!!errors.reportedBy} 
                    aria-describedby={errors.reportedBy ? "reportedBy-error" : undefined}/>
            </div>
            {errors.reportedBy && <p id="reportedBy-error" className="text-red-400 text-xs mt-1">{errors.reportedBy}</p>}
          </div>

          <div>
            <label htmlFor="incidentDate" className="block text-sm font-medium text-slate-300 mb-1">Fecha del Incidente</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><CalendarIcon className="h-5 w-5 text-slate-400" /></div>
                <input 
                    type="date" 
                    id="incidentDate" 
                    value={incidentDate} 
                    onChange={(e) => {setIncidentDate(e.target.value); if(errors.incidentDate) setErrors(prev => ({...prev, incidentDate: ''}));}}
                    className={incidentDateInputClasses}
                    aria-required="true" 
                    aria-invalid={!!errors.incidentDate} 
                    aria-describedby={errors.incidentDate ? "incidentDate-error" : undefined}/>
            </div>
            {errors.incidentDate && <p id="incidentDate-error" className="text-red-400 text-xs mt-1">{errors.incidentDate}</p>}
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-4">
            <button type="button" onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 border border-slate-500 rounded-md shadow-sm text-sm font-medium text-slate-300 bg-slate-600 hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-700 focus:ring-yellow-500 transition-colors">
              Cancelar
            </button>
            <button type="submit"
              className="w-full sm:w-auto px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-slate-900 bg-yellow-400 hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-700 focus:ring-yellow-600 transition-colors">
              Enviar Reporte
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProblemReportModal;
    