"use client";

import { useRequireSession } from "@/lib/auth";

export const AuthWrapped = ({ children }: { children: React.ReactNode }) => {
  useRequireSession("/login");
  return children;
};
