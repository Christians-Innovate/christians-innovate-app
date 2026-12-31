interface SegmentedControlProps<Value extends string> {
  /** Read out by screen readers, e.g. "View". */
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  options: { value: Value; label: string }[];
}

/** A choice between two or three views of the same thing. Fills the width on phones. */
const SegmentedControl = <Value extends string>({ label, value, onChange, options }: SegmentedControlProps<Value>) => (
  <div role="group" aria-label={label} className="flex w-full rounded-control bg-ink/8 p-1 sm:inline-flex sm:w-auto">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={`min-h-11 flex-1 rounded-[10px] px-3 font-semibold focus-visible:outline-2 focus-visible:outline-accent sm:flex-none sm:px-4 ${
          option.value === value ? 'bg-accent text-white' : 'hover:bg-ink/8'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default SegmentedControl;
