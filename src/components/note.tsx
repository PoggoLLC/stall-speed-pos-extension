import React from "react";
import { Dialog, DialogFooter, DialogPopup, FancyButton, Textarea } from "@use-stall/ui";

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
      <DialogPopup showCloseButton={false}>
        <Textarea
          autoFocus
          aria-label="Note"
          value={text}
          maxLength={500}
          onChange={(event) => set_text(event.target.value)}
          onKeyDown={(event) => event.stopPropagation()}
          placeholder="e.g. Table 4, Invoice #123..."
          className="h-32 rounded-none border-0 bg-transparent px-6 py-5 text-base shadow-none focus-visible:ring-0"
        />
        <DialogFooter className="justify-start!">
          <FancyButton variant="neutral" size="small" className="w-full max-sm:bg-accent sm:w-24" onClick={onClose}>
            Cancel
          </FancyButton>
          <FancyButton variant="primary" size="small" className="w-full sm:w-24" onClick={() => onSave(text.trim())}>
            Save
          </FancyButton>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
};

export default NoteDialog;
