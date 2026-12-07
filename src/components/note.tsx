import React from "react";
import { Dialog, DialogFooter, DialogHeader, DialogPopup, DialogTitle, FancyButton, Textarea } from "@use-stall/ui";

type Props = {
  open: boolean;
  value: string;
  onClose: () => void;
  onSave: (value: string) => void;
};

const NoteDialog = ({ open, value, onClose, onSave }: Props) => {
  const [text, set_text] = React.useState(value);
  React.useEffect(() => {
    if (open) set_text(value);
  }, [open, value]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>Add note</DialogTitle>
        </DialogHeader>
        <div className="px-6">
          <Textarea
            autoFocus
            value={text}
            maxLength={500}
            onChange={(event) => set_text(event.target.value)}
            placeholder="e.g. Table 4, Invoice #123..."
            className="min-h-24"
          />
        </div>
        <DialogFooter>
          <FancyButton variant="primary" className="h-11 w-full" onClick={() => onSave(text.trim())}>
            Save note
          </FancyButton>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
};

export default NoteDialog;
