import React from "react";

type ExampleTsComponentProps = {
  title?: string;
  count?: number;
  onIncrement?: () => void;
};

/**
 * Small TSX component to validate TypeScript wiring.
 * Optional props keep usage flexible while still typed.
 */
export function ExampleTsComponent({
  title = "TypeScript Component",
  count = 0,
  onIncrement,
}: ExampleTsComponentProps) {
  return (
    <div className="p-4 border rounded-md">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-gray-600">Count: {count}</p>
      <button
        type="button"
        className="mt-3 px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
        onClick={onIncrement}
      >
        Increment
      </button>
    </div>
  );
}

export default ExampleTsComponent;
