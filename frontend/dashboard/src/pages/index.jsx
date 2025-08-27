import { useState } from "react";
import Navbar from "@/components/Navbar";
import AllData from "@/components/AllData";
import CurrentData from "@/components/CurrentData";

const Index = () => {
  const [currentTab, setCurrentTab] = useState("current");

  return (
    <div className="min-h-screen">
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      {currentTab === "all" ? <AllData /> : <CurrentData />}
    </div>
  );
};

export default Index;
