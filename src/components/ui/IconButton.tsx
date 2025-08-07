import React from "react";

/**
 * IconButton
 * Standardized icon-only button with enforced 40x40 hit area, focus-visible ring,
 * and required aria-label. Consumers should ensure any inner SVG is decorative
 * and marked aria-hidden="true". If not provided, this component will attempt to
 * clone a single ReactElement SVG child to add aria-hidden="true".
 */
export type IconButtonProps = {
  ariaLabel: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;
  title?: string;
  type?: "button" | "submit" | "reset";
  children: React.ReactNode;
};

function ensureSvgAriaHidden(child: React.ReactNode): React.ReactNode {
  if (!React.isValidElement(child)) return child;
  // Only attempt to set aria-hidden on SVG elements when not already specified
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyChild: any = child;
  const isSvg = typeof anyChild.type === "string" && anyChild.type.toLowerCase() === "svg";
  const hasAriaHidden = anyChild.props && ("aria-hidden" in anyChild.props);
  if (isSvg && !hasAriaHidden) {
    return React.cloneElement(anyChild, { "aria-hidden": "true" });
  }
  return child;
}

const baseClasses =
  "inline-flex items-center justify-center w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";

const IconButton: React.FC<IconButtonProps> = ({
  ariaLabel,
  onClick,
  className = "",
  title,
  type = "button",
  children,
}) => {
  if (!ariaLabel || typeof ariaLabel !== "string") {
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn("[IconButton] ariaLabel is required for accessibility.");
    }
  }

  let content: React.ReactNode = children;
  // If a single child, try to ensure aria-hidden on SVG
  const isSingleChild = React.Children.count(children) === 1;
  if (isSingleChild) {
    const onlyChild = React.Children.only(children);
    content = ensureSvgAriaHidden(onlyChild);
  }

  return (
    <button
      type={type}
      aria-label={ariaLabel}
      title={title}
      onClick={onClick}
      className={`${baseClasses} ${className}`.trim()}
    >
      {content}
    </button>
  );
};

export default IconButton;