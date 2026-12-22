"use client";

type PropsType = {
  title: string;
  description: string;
};

const Header = ({ title, description }: PropsType) => {
  return (
    <header className="mb-10">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">
        {title}
      </h1>
      <p className="mt-2 text-lg text-gray-600">{description}</p>
    </header>
  );
};

export default Header;
