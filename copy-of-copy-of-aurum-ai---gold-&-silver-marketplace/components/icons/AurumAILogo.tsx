import React from 'react';

const AurumAILogo: React.FC<{ className?: string }> = ({ className }) => (
    <svg 
        className={className} 
        viewBox="0 0 100 100" 
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
    >
        <defs>
            <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#f0c43e', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#b89b31', stopOpacity: 1 }} />
            </linearGradient>
        </defs>
        
        {/* Outer A shape */}
        <path 
            d="M50 10 L85 90 H68 L59 70 H41 L32 90 H15 Z" 
            fill="url(#gold-gradient)"
        />
        
        {/* Inner diamond shape */}
        <path 
            d="M50 35 L58 48 H42 Z" 
            fill="#1a103c" 
        />
        
        {/* A crossbar */}
        <path 
            d="M44 55 H56 L53 65 H47 Z"
            fill="url(#gold-gradient)"
        />
    </svg>
);

export default AurumAILogo;