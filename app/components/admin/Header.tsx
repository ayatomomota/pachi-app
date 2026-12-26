"use client";

type PropsType = {
  title: string;
  description: string;
};

const Header = ({ title, description }: PropsType) => {
  return (
    <header className="mb-4 sm:mb-8">
      <p className="eyebrow">
        Admin
      </p>
      <h1 className="page-title">
        {title}
      </h1>
      <p className="mt-1 text-sm sm:mt-2 text-slate-500 sm:text-base">{description}</p>
    </header>
  );
};

export default Header;
