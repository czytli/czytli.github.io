import type { ComponentProps } from "react";
import { Icon } from "./Icon.tsx";

interface Props {
  /** Read by screen readers and shown when pointed at. */
  label: string;
  icon: ComponentProps<typeof Icon>["name"];
  filled?: boolean;
  onClick: () => void;
}

export function IconButton({ label, icon, filled, onClick }: Props) {
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon name={icon} filled={filled ?? false} />
    </button>
  );
}
