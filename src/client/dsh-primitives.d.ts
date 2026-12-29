declare module '@deepseek-ai/dsh-client-ui-primitives' {
  import type {
    ButtonHTMLAttributes,
    ForwardRefExoticComponent,
    JSX,
    ReactNode,
    RefAttributes,
  } from 'react';

  export interface IconProps {
    size?: number;
    className?: string;
    'aria-hidden'?: boolean | 'true' | 'false';
  }

  export type IconComponent = (props: IconProps) => JSX.Element;

  export const IconCodeOutlineRegular: IconComponent;

  export type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'toolbar';

  export const Button: ForwardRefExoticComponent<
    {
      variant?: ButtonVariant;
      size?: 'md' | 'sm';
      icon?: ReactNode;
      className?: string | undefined;
      children?: ReactNode;
    } & ButtonHTMLAttributes<HTMLButtonElement> &
      RefAttributes<HTMLButtonElement>
  >;

  export function Switch(props: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label: string;
    disabled?: boolean;
    title?: string | undefined;
    className?: string | undefined;
  }): JSX.Element;

  export interface SegmentedOption<T extends string = string> {
    value: T;
    label: ReactNode;
    disabled?: boolean;
  }

  export function SegmentedControl<T extends string = string>(props: {
    id: string;
    value: T;
    options: readonly SegmentedOption<T>[];
    onChange: (value: T) => void;
    disabled?: boolean;
    className?: string | undefined;
    'aria-label'?: string | undefined;
  }): JSX.Element;

  export function CodeBlock(props: {
    code: string;
    lang?: string;
    className?: string;
    lineNumbers?: boolean;
    copyLabel: string;
    copiedLabel: string;
  }): JSX.Element;
}
