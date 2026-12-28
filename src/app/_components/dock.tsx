import React from "react";
import { FloatingDock } from "@/components/ui/floating-dock";
import { ILink } from "../_types/navigation";

export function FloatingDockDemo({ links }: { links: ILink[] }) {
  return <FloatingDock items={links} />;
}
