import type { ReactNode } from "react";
import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";

type OptionCardProps = {
  title: string;
  description?: string;
  /** Icon, logo or small illustration shown above the title. */
  media?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** `radio` cards with the same `name` exclude each other. */
  type?: "checkbox" | "radio";
  name?: string;
  disabled?: boolean;
};

/**
 * Large answer card for one-question-per-screen wizards (e.g. the interactive
 * offer): looks like `ChoiceCard`, toggles like `CheckCard`. Use `ChoiceCard`
 * when the card navigates and `CheckCard` for compact lists.
 */
export function OptionCard({
  title,
  description,
  media,
  checked,
  onChange,
  type = "radio",
  name,
  disabled,
}: OptionCardProps) {
  return (
    <label
      className={cn(
        "relative flex min-h-[176px] min-w-0 flex-1 cursor-pointer flex-col justify-end gap-1 rounded-[18px] border-[1.5px] p-5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-beige",
        checked
          ? "border-beige bg-beige/8 hover:bg-beige/12"
          : "border-line-soft hover:border-line hover:bg-tint/2",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <input
        type={type}
        name={name}
        className="sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      {checked ? (
        <CheckCircleIcon
          weight="fill"
          className="absolute top-5 right-5 size-5 text-beige"
        />
      ) : (
        <CircleIcon
          weight="fill"
          className="absolute top-5 right-5 size-5 text-tint/12"
        />
      )}
      {media && (
        <span
          className={cn(
            "mb-auto flex h-9 items-center pb-7 [box-sizing:content-box] [&>svg]:h-full [&>svg]:w-auto",
            checked ? "text-beige" : "text-fg-3",
          )}
        >
          {media}
        </span>
      )}
      <span className="pr-2 font-title text-lg leading-[1.25] font-medium text-fg">
        {title}
      </span>
      {description && (
        <span className="max-w-[34ch] font-text text-[13px] leading-[1.45] text-fg-2">
          {description}
        </span>
      )}
    </label>
  );
}
