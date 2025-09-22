import { useState, useRef, useEffect } from 'react';

interface Option {
  value: string;
  label: string;
}

interface PixelSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  label?: string;
  className?: string;
  fullWidth?: boolean;
}

export default function PixelSelect({ value, onChange, options, label, className = '', fullWidth = false }: PixelSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Calculate minimum width based on longest option (only for non-full-width)
  const longestLabel = !fullWidth ? options.reduce((longest, option) =>
    option.label.length > longest.length ? option.label : longest
  , selectedOption?.label || '') : '';

  const containerClass = fullWidth ? 'w-full' : 'inline-block';

  return (
    <div className={`${containerClass} ${className}`}>
      {label && (
        <label className="block text-pixel-text-muted mb-2 uppercase tracking-wider">
          {label}
        </label>
      )}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`pixel-input text-left flex items-center justify-between ${fullWidth ? 'w-full' : ''}`}
          style={!fullWidth ? { minWidth: `${longestLabel.length * 0.6 + 3}rem` } : undefined}
        >
          <span className="truncate flex-1 mr-2">{selectedOption?.label}</span>
          <svg
            className={`w-5 h-5 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-pixel-bg border-2 border-pixel-border shadow-lg max-h-60 overflow-y-auto">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-left transition-colors ${
                  option.value === value
                    ? 'bg-pixel-accent text-white font-bold'
                    : 'text-pixel-text hover:bg-pixel-bg-light'
                }`}
                title={option.label}
              >
                <span className="truncate block">{option.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
