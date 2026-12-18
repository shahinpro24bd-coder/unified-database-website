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

type TransferAccount = { id: string; email: string; removedAt?: string | null };

export function AdminSelectedLeadTransfer({
  currentAccountId,
  accounts,
  selectedCount,
  pending,
  onTransfer,
}: {
  currentAccountId: string;
  accounts: TransferAccount[];
  selectedCount: number;
  pending: boolean;
  onTransfer: (targetUserId: string) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');
  const destinations = accounts.filter(account => account.id !== currentAccountId && !account.removedAt);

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
      // The parent mutation displays the error and refreshes the selected account's leads.
    }
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending || selectedCount === 0 || destinations.length === 0}
        onClick={() => setOpen(true)}
      >
        <ArrowRightLeft className="mr-2 size-4" /> Transfer selected
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer {selectedCount} selected leads</DialogTitle>
          <DialogDescription>Choose the account that should receive these leads.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="selected-lead-transfer-account">
            Send to account
          </label>
          <Select value={targetUserId} onValueChange={setTargetUserId}>
            <SelectTrigger id="selected-lead-transfer-account" aria-label="Choose destination account">
              <SelectValue placeholder="Choose an account" />
            </SelectTrigger>
            <SelectContent>
              {destinations.map(account => (
                <SelectItem key={account.id} value={account.id}>
                  {account.email.split('@')[0]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            Lead links, phone numbers, status and dates stay unchanged.
          </p>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" disabled={pending} onClick={() => changeOpen(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={!targetUserId || pending} onClick={() => void transfer()}>
            {pending ? 'Transferring…' : 'Transfer leads'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}