type Option<T extends string> = { value: T; label: string; sub?: string; sample?: string };

type Props<T extends string> = {
  label: string;
  options: Option<T>[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  multiple?: boolean;
  sampleLang?: string;
};

export function OptionList<T extends string>({ label, options, selected, onToggle, multiple = false, sampleLang }: Props<T>) {
  const mark = multiple ? "✓" : "→";
  return (
    <ul className="options" role={multiple ? "group" : "radiogroup"} aria-label={label}>
      {options.map((option) => {
        const on = selected.includes(option.value);
        return (
          <li key={option.value}>
            <button
              type="button"
              className="option"
              role={multiple ? undefined : "radio"}
              aria-checked={multiple ? undefined : on}
              aria-pressed={multiple ? on : undefined}
              onClick={() => onToggle(option.value)}
            >
              <span className="option-text">
                <span className="option-label">{option.label}</span>
                {option.sub && <span className="option-sub">{option.sub}</span>}
                {option.sample && (
                  <span className="option-sample" lang={sampleLang}>
                    {option.sample}
                  </span>
                )}
              </span>
              <span className="mark" aria-hidden="true">
                {on ? mark : ""}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
