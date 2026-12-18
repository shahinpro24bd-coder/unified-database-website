import { useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type AccountOption = { id: string; email: string; removedAt?: string | null };

export function AdminLeadTransfer({
  leadId,
  serial,
  currentOwnerId,
  accounts,
  pending,
  onTransfer,
}: {
  leadId: string;
  serial: number;
  currentOwnerId: string;
  accounts: AccountOption[];
  pending: boolean;
  onTransfer: (targetUserId: string) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');
  const destinations = accounts.filter(account => account.id !== currentOwnerId && !account.removedAt);
  const currentOwner = accounts.find(account => account.id === currentOwnerId);

  const changeOpen = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) setTargetUserId('');
  };

  const transfer = async () => {
    if (!targetUserId) return;
    try {
      await onTransfer(targetUserId);
      changeOpen(false);
    } catch {
      // The parent mutation displays the error and keeps this dialog available to retry.
    }
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        title="Transfer lead to another account"
        aria-label={`Transfer lead #${serial} to another account`}
        disabled={pending || destinations.length === 0}
        onClick={() => setOpen(true)}
      >
        <ArrowRightLeft />
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer lead #{serial}</DialogTitle>
          <DialogDescription>
            Current account: {currentOwner?.email ?? 'Removed account'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor={`lead-transfer-${leadId}`}>
            Send to account
          </label>
          <Select value={targetUserId} onValueChange={setTargetUserId}>
            <SelectTrigger id={`lead-transfer-${leadId}`} aria-label="Choose destination account">
              <SelectValue placeholder="Choose an account" />
            </SelectTrigger>
            <SelectContent>
              {destinations.map(account => (
                <SelectItem key={account.id} value={account.id}>
                  {account.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            Lead details and status stay the same. Its serial number will continue from the destination account.
          </p>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={pending} onClick={() => changeOpen(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={!targetUserId || pending} onClick={() => void transfer()}>
            {pending ? 'Transferring…' : 'Transfer lead'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}