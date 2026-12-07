import React from "react";

const Pending = ({ text }: { text: string }) => (
  <p className="animate-pulse py-6 text-center text-sm text-muted-foreground">{text}</p>
);

export default Pending;
