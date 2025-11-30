
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  
  const baseStyles = "font-bold rounded-lg transition-all duration-200 transform active:scale-95 uppercase tracking-widest border border-transparent disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 flex items-center justify-center gap-2";
  
  const sizes = {
    sm: "text-xs py-2 px-3",
    md: "text-sm sm:text-base py-3 px-6",
    lg: "text-base sm:text-lg py-4 px-8"
  };

  const variants = {
    primary: "bg-neon-green/10 text-neon-green border-neon-green shadow-neon-green hover:bg-neon-green hover:text-black",
    secondary: "bg-neon-blue/10 text-neon-blue border-neon-blue shadow-neon-blue hover:bg-neon-blue hover:text-black",
    danger: "bg-neon-red/10 text-neon-red border-neon-red hover:bg-neon-red hover:text-white",
    outline: "border-gray-600 text-gray-400 hover:border-white hover:text-white",
    ghost: "text-gray-400 hover:text-white hover:bg-white/5",
    glass: "bg-white/5 border-white/10 hover:bg-white/10 text-white backdrop-blur-md"
  };

  return (
    <button 
      className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
