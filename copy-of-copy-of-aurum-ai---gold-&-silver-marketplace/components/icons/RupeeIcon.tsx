
import React from 'react';

const RupeeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 8h6m-5 4h5m2 5H7.5a3.5 3.5 0 01-3.5-3.5V8.5A3.5 3.5 0 017.5 5H15a2 2 0 012 2v1.5M12 15.5V5" />
    </svg>
);

export default RupeeIcon;