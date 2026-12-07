import React from "react";
import { FancyButton, Input } from "@use-stall/ui";
import Field from "../../components/field";
import { BLANK, fill, problem, type Draft } from "../../lib/customers";
import AddressSearch from "./address";

type Props = {
  busy: boolean;
  country: string;
  onSave: (draft: Draft) => void;
  onCancel: () => void;
};

const FIELDS: { key: keyof Draft; label: string; mode: "text" | "tel" | "email" }[] = [
  { key: "first_name", label: "First name", mode: "text" },
  { key: "last_name", label: "Last name", mode: "text" },
  { key: "phone", label: "Phone", mode: "tel" },
  { key: "email", label: "Email", mode: "email" },
  { key: "company", label: "Company", mode: "text" },
];

const ADDRESS: { key: keyof Draft; label: string }[] = [
  { key: "address_2", label: "Address line 2" },
  { key: "city", label: "City" },
  { key: "province", label: "Province or state" },
  { key: "postal_code", label: "Postal code" },
  { key: "country_code", label: "Country code" },
];

const Create = ({ busy, country, onSave, onCancel }: Props) => {
  const [draft, set_draft] = React.useState<Draft>({ ...BLANK, country_code: country });
  const set = (key: keyof Draft) => (value: string) => set_draft((current) => ({ ...current, [key]: value }));
  const issue = problem(draft);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!issue && !busy) onSave(draft);
      }}
      className="flex flex-col gap-4"
    >
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((field) => (
          <Field key={field.key} label={field.label} required={false} hint="">
            <Input
              type={field.mode}
              value={draft[field.key]}
              maxLength={120}
              onChange={(event) => set(field.key)(event.target.value)}
              className="h-11 rounded-xl"
            />
          </Field>
        ))}
      </div>
      <p className="pt-2 text-sm font-medium">Address</p>
      <Field label="Address line 1" required={false} hint="Suggestions need a connection.">
        <AddressSearch
          value={draft.address_1}
          country={draft.country_code}
          onChange={set("address_1")}
          onPick={(place) => set_draft((current) => fill(current, place))}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        {ADDRESS.map((field) => (
          <Field key={field.key} label={field.label} required={false} hint="">
            <Input
              value={draft[field.key]}
              maxLength={field.key === "country_code" ? 2 : 120}
              onChange={(event) => set(field.key)(event.target.value)}
              className="h-11 rounded-xl"
            />
          </Field>
        ))}
      </div>
      {issue && (draft.first_name || draft.email) ? <p className="text-sm text-destructive">{issue}</p> : null}
      <div className="flex gap-3">
        <FancyButton type="button" variant="ghost" className="h-12 flex-1 font-medium bg-background dark:bg-muted border border-border/50 dark:border-0" onClick={onCancel}>
          Cancel
        </FancyButton>
        <FancyButton type="submit" variant="primary" className="h-12 flex-1" disabled={!!issue || busy}>
          {busy ? "Adding..." : "Add customer"}
        </FancyButton>
      </div>
    </form>
  );
};

export default Create;
