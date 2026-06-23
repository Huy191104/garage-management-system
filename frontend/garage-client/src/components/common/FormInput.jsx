import React from "react";

function FormInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  required = false,
  hint,
  ...props
}) {
  return (
    <div className="field">
      {label && (
        <label htmlFor={name}>
          {label}
          {required && <span className="field-required"> *</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`form-control ${error ? "is-invalid" : ""}`}
        required={required}
        {...props}
      />
      {hint && !error && (
        <span style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>{hint}</span>
      )}
      {error && (
        <div className="invalid-feedback">
          <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
}

export default FormInput;
