
import * as React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "w-12 h-12" }) => {
  const [hasError, setHasError] = React.useState(false);
  const logoUrl = "https://lh3.googleusercontent.com/gg-dl/ABS2GSn_PEoICjPWVY7BstRf4TV-7qIGsuUFAgDnLlj0rOzkL_6GndXW3ZgufqUGyqQ6AUXZIkUAyRnM86pu9R4Pzhz--YDVGeP9MkSwE3fYb9gLtM0DCbDdMi3z8W_-9geS-qc-ug56P0ZGodSMa6xMjtemEHDiXoUCSIkqTvtbNezg8Ng8Ig=s1024-rj";

  return (
    <div className={`${className} flex items-center justify-center overflow-hidden rounded-full bg-black shadow-[0_0_15px_rgba(0,208,156,0.4)] ring-2 ring-primary/50 relative`}>
      {!hasError ? (
        <img 
          src={logoUrl}
          alt="香港開波 Logo"
          className="w-full h-full object-cover scale-[1.05]"
          onError={() => {
            console.warn("Logo image failed to load, switching to fallback.");
            setHasError(true);
          }}
          loading="eager"
        />
      ) : (
        <div className="text-primary text-[9px] font-black leading-tight text-center px-1 uppercase tracking-tighter">
          HK<br/>GAME
        </div>
      )}
    </div>
  );
};
