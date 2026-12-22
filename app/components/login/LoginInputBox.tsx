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
      <label className="text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        className="border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring focus:ring-blue-200"
        placeholder={placeholder}
        value={value} // Pass value prop
        onChange={onChange} // Pass onChange prop
      />
    </div>
  );
};

export default LoginInputBox;
