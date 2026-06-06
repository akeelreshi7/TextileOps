"use client";

import React, { createContext, useContext } from "react";

interface ReadonlyContextType {
  isReadOnly: boolean;
  status: string;
  trialEndsAt: Date | null;
}

const ReadonlyContext = createContext<ReadonlyContextType>({
  isReadOnly: false,
  status: "ACTIVE",
  trialEndsAt: null,
});

export function ReadonlyProvider({
  children,
  isReadOnly,
  status,
  trialEndsAt,
}: {
  children: React.ReactNode;
  isReadOnly: boolean;
  status: string;
  trialEndsAt: Date | null;
}) {
  return (
    <ReadonlyContext.Provider value={{ isReadOnly, status, trialEndsAt }}>
      {children}
    </ReadonlyContext.Provider>
  );
}

export function useReadonly() {
  return useContext(ReadonlyContext);
}
