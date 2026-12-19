import React from "react";
import MainNavBar from "@/components/main-nav-bar";

export const dynamic = "force-dynamic";

const MainLayout = async ({ children }) => {
  return (
    <div className="container mx-auto mt-24 mb-20 max-w-7xl px-4">
      <MainNavBar />
      {children}
    </div>
  );
};

export default MainLayout;
