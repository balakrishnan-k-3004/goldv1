
import React from 'react';

const ExcelIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 6v12" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 6v12" />
    </svg>
);

export default ExcelIcon;
