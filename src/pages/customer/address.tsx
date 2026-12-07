import React from "react";
import { host } from "@use-stall/extensions/host";
import type { Place } from "@use-stall/extensions";
import { Input } from "@use-stall/ui";

const { address } = host;

type Props = {
  value: string;
  country: string;
  onChange: (value: string) => void;
  onPick: (place: Place) => void;
};

const AddressSearch = ({ value, country, onChange, onPick }: Props) => {
  const [places, set_places] = React.useState<Place[]>([]);
  const [open, set_open] = React.useState(false);
  const [note, set_note] = React.useState("");

  React.useEffect(() => {
    const query = value.trim();
    if (!open || query.length < 3) {
      set_places([]);
      return;
    }
    let live = true;
    const timer = setTimeout(() => {
      address
        .autocomplete(query, country)
        .then((found) => {
          if (!live) return;
          set_places(found);
          set_note("");
        })
        .catch((error: unknown) => {
          if (!live) return;
          set_places([]);
          set_note(error instanceof Error ? error.message : "Address search isn't available");
        });
    }, 300);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [value, country, open]);

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          set_open(true);
        }}
        onBlur={() => setTimeout(() => set_open(false), 150)}
        placeholder="Start typing an address"
        className="h-11 rounded-xl"
      />
      {open && (places.length || note) ? (
        <div className="absolute inset-x-0 top-12 z-20 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
          {places.map((place) => (
            <button
              key={place.id}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onPick(place);
                set_open(false);
              }}
              className="block w-full px-4 py-2 text-left hover:bg-muted"
            >
              <span className="block truncate text-sm">{place.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{place.detail}</span>
            </button>
          ))}
          {note ? <p className="px-4 py-2 text-xs text-muted-foreground">{note}</p> : null}
        </div>
      ) : null}
    </div>
  );
};

export default AddressSearch;
