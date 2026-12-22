"use client";

type PropsType = {
  title: string;
  description: string;
};

const Header = ({ title, description }: PropsType) => {
  return (
    <header className="mb-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
        Admin
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-sm text-slate-500 sm:text-base">{description}</p>
    </header>
  );
};

export default Header;
