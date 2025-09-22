
import React, { useState, useRef, useEffect } from 'react';
import { exportData } from '../../utils/exportUtils';
import Button from './Button';
import CsvIcon from '../icons/CsvIcon';
import ExcelIcon from '../icons/ExcelIcon';
import PdfIcon from '../icons/PdfIcon';
import GoogleSheetsIcon from '../icons/GoogleSheetsIcon';

interface ExportDropdownProps {
  data: any[];
  type: 'submissions' | 'enquiries';
}

const ExportDropdown: React.FC<ExportDropdownProps> = ({ data, type }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    const handleExport = (format: 'csv' | 'pdf' | 'excel' | 'sheets') => {
        exportData(format, type, data);
        setIsOpen(false);
    };

    return (
        <div ref={wrapperRef} className="relative inline-block text-left">
            <div>
                <Button variant="secondary" onClick={() => setIsOpen(!isOpen)} className="text-sm">
                    Export Options
                    <svg className="-mr-1 ml-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </Button>
            </div>

            {isOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-brand-purple ring-1 ring-brand-gold-dark ring-opacity-50 focus:outline-none z-10" role="menu" aria-orientation="vertical" aria-labelledby="menu-button">
                    <div className="py-1" role="none">
                        <button onClick={() => handleExport('csv')} className="text-brand-silver-light hover:bg-brand-dark hover:text-white group flex items-center w-full px-4 py-2 text-sm" role="menuitem">
                            <CsvIcon className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-300" />
                            Export as CSV
                        </button>
                        <button onClick={() => handleExport('excel')} className="text-brand-silver-light hover:bg-brand-dark hover:text-white group flex items-center w-full px-4 py-2 text-sm" role="menuitem">
                            <ExcelIcon className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-300" />
                            Export as Excel
                        </button>
                        <button onClick={() => handleExport('pdf')} className="text-brand-silver-light hover:bg-brand-dark hover:text-white group flex items-center w-full px-4 py-2 text-sm" role="menuitem">
                            <PdfIcon className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-300" />
                            Save as PDF
                        </button>
                        <div className="border-t border-gray-700 my-1"></div>
                        <button onClick={() => handleExport('sheets')} className="text-brand-silver-light hover:bg-brand-dark hover:text-white group flex items-center w-full px-4 py-2 text-sm" role="menuitem">
                            <GoogleSheetsIcon className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-300" />
                            Sync to Google Sheets
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExportDropdown;
