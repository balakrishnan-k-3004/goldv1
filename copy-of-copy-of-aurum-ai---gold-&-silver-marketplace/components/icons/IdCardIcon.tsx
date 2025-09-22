
import React from 'react';

const IdCardIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 012-2h4a2 2 0 012 2v1" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 16h6" />
    </svg>
);

export default IdCardIcon;