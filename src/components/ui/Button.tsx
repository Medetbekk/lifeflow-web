// Figma component "Button": Type = Primary / Secondary / Ghost (+ Danger), states Default / Hover / Pressed / Disabled (in CSS).
import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'sm';
  icon?: IconName;
  block?: boolean;
}

export function Button({ variant = 'primary', size = 'md', icon, block, className = '', children, type = 'button', ...rest }: Props) {
  return (
    <button type={type} className={`btn btn-${variant} ${size === 'sm' ? 'sm' : ''} ${block ? 'block' : ''} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children}
    </button>
  );
}

export function IconButton({ icon, label, plain, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconName; label: string; plain?: boolean }) {
  return (
    <button type="button" className={`icon-btn ${plain ? 'plain' : ''} ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={plain ? 18 : 20} />
    </button>
  );
}
