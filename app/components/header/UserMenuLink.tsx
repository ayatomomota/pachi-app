import Link from "next/link";
import React from "react";

type PropsType = {
  text: string;
  icon: React.ReactNode;
  href: string;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const UserMenuLink = ({ text, icon, href, setIsOpen }: PropsType) => {
  return (
    <Link
      href={href}
      onClick={() => setIsOpen(false)}
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
    >
      {icon}
      <span>{text}</span>
    </Link>
  );
};

export default UserMenuLink;
