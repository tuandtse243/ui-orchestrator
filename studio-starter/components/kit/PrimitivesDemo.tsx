'use client';

import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import styles from './PrimitivesDemo.module.scss';

export function PrimitivesDemo() {
  const [lastAction, setLastAction] = useState('none');
  const [plan, setPlan] = useState<string>('');

  return (
    <div className={styles.grid}>
      <article className={styles.card}>
        <h3>Dialog</h3>
        <p>Focus is trapped inside, Escape closes, focus returns to the trigger.</p>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="primary" data-testid="dialog-trigger" data-shoot="cta">
              Open dialog
            </Button>
          </DialogTrigger>
          <DialogContent title="Confirm order" description="This sends the order to the warehouse.">
            <div className={styles.row}>
              <DialogClose asChild>
                <Button variant="secondary" data-testid="dialog-cancel">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="primary" data-testid="dialog-confirm">Confirm</Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </article>

      <article className={styles.card}>
        <h3>Dropdown menu</h3>
        <p>
          Arrow keys move, Enter selects. Last action: <strong data-testid="menu-result">{lastAction}</strong>
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button data-testid="menu-trigger">Actions ▾</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Order</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => setLastAction('edit')}>Edit</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setLastAction('duplicate')}>Duplicate</DropdownMenuItem>
            <DropdownMenuItem disabled>Archive (disabled)</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setLastAction('delete')}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </article>

      <article className={styles.card}>
        <h3>Popover</h3>
        <p>Non-modal floating panel for hints and quick settings.</p>
        <Popover>
          <PopoverTrigger asChild>
            <Button data-testid="popover-trigger">Shipping info</Button>
          </PopoverTrigger>
          <PopoverContent data-testid="popover-content">
            <p className={styles.small}>Orders placed before 14:00 ship the same day.</p>
            <div className={styles.row}>
              <PopoverClose asChild>
                <Button variant="ghost" data-testid="popover-close">Got it</Button>
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </article>

      <article className={styles.card}>
        <h3>Select</h3>
        <p>
          Current plan: <strong data-testid="select-result">{plan || 'none'}</strong>
        </p>
        <Select value={plan} onValueChange={setPlan}>
          <SelectTrigger aria-label="Plan" data-testid="select-trigger">
            <SelectValue placeholder="Choose a plan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="starter">Starter</SelectItem>
            <SelectItem value="growth">Growth</SelectItem>
            <SelectItem value="scale">Scale</SelectItem>
          </SelectContent>
        </Select>
      </article>

      <article className={`${styles.card} ${styles.wide}`}>
        <h3>Tabs</h3>
        <Tabs defaultValue="overview">
          <TabsList aria-label="Order details">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="shipping" data-testid="tab-shipping">Shipping</TabsTrigger>
            <TabsTrigger value="history" data-testid="tab-history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">Three items, paid by card, ready to pack.</TabsContent>
          <TabsContent value="shipping">Express courier, arriving in two business days.</TabsContent>
          <TabsContent value="history">Created, paid, and confirmed — no issues logged.</TabsContent>
        </Tabs>
      </article>
    </div>
  );
}
