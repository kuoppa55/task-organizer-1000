import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    children: ReactNode;
}

/**
 * Skeuomorphic 3D button component.
 *
 * Args:
 *     variant: Button style variant.
 *     size: Button size.
 *     children: Button content.
 */
export function Button({
    variant = 'primary',
    size = 'md',
    children,
    className = '',
    disabled,
    ...props
}: ButtonProps) {
    const baseStyles = `
        btn-3d rounded-lg font-medium transition-all
        focus:outline-none focus:ring-2 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    `;

    const variantStyles = {
        primary: `
            bg-gradient-to-b from-amber-100 to-amber-200
            border-amber-300 text-amber-900
            hover:from-amber-50 hover:to-amber-100
            focus:ring-amber-400
        `,
        secondary: `
            bg-gradient-to-b from-gray-100 to-gray-200
            border-gray-300 text-gray-700
            hover:from-gray-50 hover:to-gray-100
            focus:ring-gray-400
        `,
        danger: `
            bg-gradient-to-b from-red-100 to-red-200
            border-red-300 text-red-800
            hover:from-red-50 hover:to-red-100
            focus:ring-red-400
        `,
    };

    const sizeStyles = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
    };

    return (
        <button
            className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
            disabled={disabled}
            {...props}
        >
            {children}
        </button>
    );
}
