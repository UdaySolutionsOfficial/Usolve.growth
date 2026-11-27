'use client';

import React, { useState, useEffect, startTransition } from 'react';

/**
 * Framer HamburgerMenu Component
 * Source: https://framer.com/m/HamburgerMenu-Qm4u.js@TafFXUpjYkFu9WJ1j0Q9
 */
export interface FramerHamburgerMenuProps {
  strokeColor?: string;
  strokeWidth?: number;
  size?: number;
  defaultChecked?: boolean;
  isOpen?: boolean;
  onToggle?: (isOpen: boolean) => void;
  onClick?: () => void;
  className?: string;
  'aria-label'?: string;
}

export function FramerHamburgerMenu({
  strokeColor = '#FFFFFF',
  strokeWidth = 2.4,
  size = 36,
  defaultChecked = false,
  isOpen,
  onToggle,
  onClick,
  className = '',
  'aria-label': ariaLabel = 'Toggle navigation menu',
}: FramerHamburgerMenuProps) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);

  const isChecked = isOpen !== undefined ? isOpen : internalChecked;

  useEffect(() => {
    if (isOpen !== undefined) {
      setInternalChecked(isOpen);
    }
  }, [isOpen]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isChecked;
    if (isOpen === undefined) {
      startTransition(() => {
        setInternalChecked(nextState);
      });
    }
    if (onToggle) {
      onToggle(nextState);
    }
    if (onClick) {
      onClick();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center cursor-pointer select-none focus:outline-none transition-transform active:scale-95 ${className}`}
      style={{
        width: size,
        height: size,
      }}
      aria-label={ariaLabel}
      aria-expanded={isChecked}
    >
      <svg
        viewBox="0 0 32 32"
        style={{
          width: '100%',
          height: '100%',
          transform: isChecked ? 'rotate(-45deg)' : 'rotate(0deg)',
          transition: 'transform 600ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        aria-hidden="true"
      >
        <path
          className="line line-top-bottom"
          d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
          fill="none"
          stroke={strokeColor}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          strokeDasharray={isChecked ? '20 300' : '12 63'}
          strokeDashoffset={isChecked ? -32.42 : 0}
          style={{
            transition:
              'stroke-dasharray 600ms cubic-bezier(0.4, 0, 0.2, 1), stroke-dashoffset 600ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
        <path
          className="line"
          d="M7 16 27 16"
          fill="none"
          stroke={strokeColor}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth}
          style={{
            transition:
              'stroke-dasharray 600ms cubic-bezier(0.4, 0, 0.2, 1), stroke-dashoffset 600ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </svg>
    </button>
  );
}

export default FramerHamburgerMenu;
