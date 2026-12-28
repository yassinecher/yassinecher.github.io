/** Two to four ways to see the same thing. */
export const Segmented = ({ label, options, value, onChange }) => (
  <div className="segmented" role="group" aria-label={label}>
    {options.map((option) => (
      <button key={option.id} type="button" data-option={option.id} aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
        {option.label}
      </button>
    ))}
  </div>
);
