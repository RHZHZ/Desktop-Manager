import type { ElementType, HTMLAttributes, ReactNode } from 'react';

type PanelVariant = 'default' | 'subtle' | 'hero' | 'dark';

type PanelProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  variant?: PanelVariant;
  children: ReactNode;
};

const variantClassMap: Record<PanelVariant, string> = {
  default: 'app-panel',
  subtle: 'app-panel-subtle',
  hero: 'app-panel-hero',
  dark: 'app-panel-dark',
};

export function Panel({ as: Component = 'div', variant = 'default', className = '', children, ...props }: PanelProps) {
  const classes = [variantClassMap[variant], className].filter(Boolean).join(' ');

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}

