'use client';

import * as RadixSelect from '@radix-ui/react-select';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import styles from './Select.module.scss';

const cx = (...c: (string | undefined)[]) => c.filter(Boolean).join(' ');

export const Select = RadixSelect.Root;
export const SelectValue = RadixSelect.Value;
export const SelectGroup = RadixSelect.Group;

export const SelectTrigger = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof RadixSelect.Trigger>>(
  function SelectTrigger({ className, children, ...props }, ref) {
    return (
      <RadixSelect.Trigger ref={ref} className={cx(styles.trigger, className)} {...props}>
        {children}
        <RadixSelect.Icon className={styles.icon} aria-hidden="true">
          ▾
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
    );
  },
);

export const SelectContent = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof RadixSelect.Content>>(
  function SelectContent({ className, children, position = 'popper', sideOffset = 6, ...props }, ref) {
    return (
      <RadixSelect.Portal>
        <RadixSelect.Content
          ref={ref}
          position={position}
          sideOffset={sideOffset}
          className={cx(styles.content, className)}
          {...props}
        >
          <RadixSelect.Viewport className={styles.viewport}>{children}</RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    );
  },
);

export const SelectItem = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof RadixSelect.Item>>(
  function SelectItem({ className, children, ...props }, ref) {
    return (
      <RadixSelect.Item ref={ref} className={cx(styles.item, className)} {...props}>
        <RadixSelect.ItemIndicator className={styles.indicator} aria-hidden="true">
          ✓
        </RadixSelect.ItemIndicator>
        <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
      </RadixSelect.Item>
    );
  },
);
