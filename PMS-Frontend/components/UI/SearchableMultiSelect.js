import { useState, useRef, useEffect, memo, useCallback, useMemo } from "react";
import {
  ChevronDownIcon,
  MagnifyingGlassIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

export default memo(function SearchableMultiSelect({
  options = [],
  value = [],
  onChange,
  placeholder = "Select options",
  searchPlaceholder = "Search...",
  className = "",
  error = false,
  disabled = false,
  name = "",
  id = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOptions, setFilteredOptions] = useState(options);
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const filtered = options.filter((option) =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredOptions(filtered);
  }, [searchTerm, options]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen]);

  const handleToggle = useCallback((option) => {
    const newValue = value.includes(option.value)
      ? value.filter((v) => v !== option.value)
      : [...value, option.value];

    onChange({ target: { name, value: newValue } });
  }, [onChange, name, value]);

  const selectedOptions = options.filter((option) =>
    value.includes(option.value)
  );
  
  const displayText = useMemo(() => {
    if (selectedOptions.length === 0) {
      return placeholder;
    }
    
    // Show all selected names, separated by commas
    return selectedOptions.map(option => option.label).join(', ');
  }, [selectedOptions, placeholder]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className={`relative w-full cursor-default rounded-md border py-2 pl-3 pr-10 text-left shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 sm:text-sm ${
          error ? "border-red-300" : "border-gray-300"
        } ${
          disabled ? "bg-gray-50 cursor-not-allowed" : "bg-white"
        } ${className}`}
      >
        <span className={`block truncate ${selectedOptions.length > 0 ? 'text-gray-900' : 'text-gray-500'}`}>
          {displayText}
        </span>
        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
          <ChevronDownIcon className="h-5 w-5 text-gray-400" />
        </span>
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
          {/* Search Input */}
          <div className="px-3 py-2 border-b border-gray-200">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                ref={searchRef}
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Options */}
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleToggle(option)}
                className={`relative w-full cursor-default select-none py-2 pl-3 pr-9 ${
                  value.includes(option.value)
                    ? "bg-blue-50 text-blue-900"
                    : "text-gray-900 hover:bg-gray-100"
                }`}
              >
                <span className="block truncate">{option.label}</span>
                {value.includes(option.value) && (
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                    <CheckIcon className="h-5 w-5 text-blue-600" />
                  </span>
                )}
              </button>
            ))
          ) : (
            <div className="relative cursor-default select-none py-2 pl-3 pr-9 text-gray-500">
              No options found
            </div>
          )}
        </div>
      )}
    </div>
  );
});
