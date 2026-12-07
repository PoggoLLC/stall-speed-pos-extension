import * as React from "react";
import { motion } from "framer-motion";
import { Tabs as Root, TabsList, TabsTrigger } from "@use-stall/ui";

type Props<T extends string> = {
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
};

const CLEAR = { backgroundColor: "transparent", boxShadow: "none" };

const Tabs = <T extends string>({ value, options, onChange }: Props<T>) => {
  const id = React.useId();
  return (
    <Root value={value} onValueChange={(next) => onChange(next as T)}>
      <TabsList className="flex h-11 w-full gap-1 rounded-10 p-1">
        {options.map((item) => (
          <TabsTrigger
            key={item.id}
            value={item.id}
            style={CLEAR}
            className="relative h-9 flex-1 rounded-sm text-sm font-medium cursor-pointer transition-colors"
          >
            {value === item.id ? (
              <motion.span
                layoutId={`tab-${id}`}
                transition={{ type: "spring", bounce: 0.15, duration: 0.35 }}
                className="absolute inset-0 rounded-sm bg-background shadow-sm"
              />
            ) : null}
            <span className="relative z-10">{item.label}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Root>
  );
};

export default Tabs;
