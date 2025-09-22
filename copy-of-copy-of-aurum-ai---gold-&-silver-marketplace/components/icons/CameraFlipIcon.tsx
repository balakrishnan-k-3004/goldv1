import React from 'react';

const CameraFlipIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M5.5 9.5a7 7 0 0111.48-2.48l3.02 3.02M20 20v-5h-5M18.5 14.5a7 7 0 01-11.48 2.48l-3.02-3.02" />
    </svg>
);

export default CameraFlipIcon;