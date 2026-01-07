
import * as React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "w-10 h-10" }) => {
  return (
    <div className={`${className} flex items-center justify-center overflow-hidden rounded-full bg-white shadow-sm ring-1 ring-gray-100`}>
      <img 
        src="https://lh3.googleusercontent.com/gg-dl/ABS2GSn_PEoICjPWVY7BstRf4TV-7qIGsuUFAgDnLlj0rOzkL_6GndXW3ZgufqUGyqQ6AUXZIkUAyRnM86pu9R4Pzhz--YDVGeP9MkSwE3fYb9gLtM0DCbDdMi3z8W_-9geS-qc-ug56P0ZGodSMa6xMjtemEHDiXoUCSIkqTvtbNezg8Ng8Ig=s1024-rj" 
        alt="香港開波 Logo"
        className="w-full h-full object-cover"
      />
    </div>
  );
};
