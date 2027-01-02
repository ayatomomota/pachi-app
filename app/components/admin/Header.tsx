"use client";

type PropsType = {
  title: string;
};

const Header = ({ title }: PropsType) => {
  return (
    <header className="mb-4 sm:mb-8">
      <p className="eyebrow">
        Admin
      </p>
      <h1 className="page-title">
        {title}
      </h1>
    </header>
  );
};

export default Header;
