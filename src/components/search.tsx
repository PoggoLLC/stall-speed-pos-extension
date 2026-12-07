import React from "react";
import { Input } from "@use-stall/ui";

const Search = ({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) => (
  <Input
    value={value}
    autoFocus
    onChange={(event) => onChange(event.target.value)}
    placeholder={placeholder}
    className="h-11 rounded-xl"
  />
);

export default Search;
