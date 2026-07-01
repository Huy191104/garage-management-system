import React from "react";

function TextAreaInput({ label, name, value, onChange, error, placeholder, rows = 3, required = false, ...props }) {
  return (
    <div className="field">
      {label && (
        <label htmlFor={name}>
          {label} {required && <span style={{ color: "var(--danger)" }}>*</span>}
        </label>
      )}
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={`form-control ${error ? "is-invalid" : ""}`}
        required={required}
        {...props}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}

export default TextAreaInput;
