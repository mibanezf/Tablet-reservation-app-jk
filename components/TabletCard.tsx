
import React from 'react';
import { Tablet } from '../types';
import { TabletIcon } from './icons';

interface TabletCardProps {
  tablet: Tablet;
  // onSelect is kept for potential future use or if we decide to make it clickable again
  onSelect?: (tablet: Tablet) => void; 
  isSelected?: boolean; // Kept for styling consistency if used
}

const TabletCard: React.FC<TabletCardProps> = ({ tablet, onSelect, isSelected }) => {
  // If onSelect is not provided, make it non-interactive in terms of selection clicks
  const cardClasses = `
    bg-white rounded-xl shadow-lg overflow-hidden border
    ${isSelected ? 'ring-4 ring-blue-500 shadow-2xl border-blue-500' : 'border-gray-200'}
    ${onSelect ? 'transform transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-105 cursor-pointer' : ''}
  `;

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(tablet);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={cardClasses}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      aria-pressed={onSelect ? isSelected : undefined}
    >
      <img className="w-full h-48 object-cover" src={tablet.imageUrl} alt={tablet.name} />
      <div className="p-6">
        <div className="flex items-center text-blue-600 mb-2">
          <TabletIcon className="w-5 h-5 mr-2" />
          <h3 className="text-xl font-semibold ">{tablet.name}</h3>
        </div>
        <p className="text-gray-500 text-sm mb-1">{tablet.model}</p>
        <p className="text-gray-700 text-sm mb-4 h-10 overflow-hidden">{tablet.description}</p>
        {onSelect && ( // Only show button if onSelect is interactive
          <button
            onClick={(e) => { e.stopPropagation(); handleCardClick(); }}
            className={`w-full py-2 px-4 rounded-md font-semibold text-sm transition-colors duration-150
              ${isSelected 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
            `}
            aria-label={`Select ${tablet.name}`}
          >
            {isSelected ? 'Selected' : 'Select Tablet'}
          </button>
        )}
      </div>
    </div>
  );
};

export default TabletCard;
