"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

export function DeleteEntryDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-foreground/20 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[101] w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-6 shadow-lifted">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-accent-rose/30">
            <AlertTriangle className="h-5 w-5 text-foreground" strokeWidth={1.75} />
          </div>
          <Dialog.Title className="font-serif text-2xl text-foreground">
            Delete this entry?
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
            This will permanently remove &ldquo;{title}&rdquo;. This action
            cannot be undone.
          </Dialog.Description>

          <div className="mt-6 flex justify-end gap-3">
            <Dialog.Close asChild>
              <Button variant="outline">Cancel</Button>
            </Dialog.Close>
            <Button
              onClick={() => {
                onOpenChange(false);
                onConfirm();
              }}
              className="bg-accent-rose text-foreground hover:bg-accent-rose/80"
            >
              Delete
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}