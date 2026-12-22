import React from "react";

type PropsType = {
  label: string;
  type: string;
  name: string;
  placeholder: string;
  value?: string; // Add optional value prop
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; // Add optional onChange prop
};

const LoginInputBox = ({ label, type, name, placeholder, value, onChange }: PropsType) => {
  return (
    <div className="flex flex-col">
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input
        id={name}
        type={type}
        name={name}
        className="input py-3"
        placeholder={placeholder}
        value={value} // Pass value prop
        onChange={onChange} // Pass onChange prop
      />
    </div>
  );
};

export default LoginInputBox;
