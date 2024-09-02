"use client";

import React, { useState } from "react";
import { SimpleGrid } from "@chakra-ui/react";
import Init from "./components/Init";
import Loading from "./components/Loading";
import Created from "./components/Created";
import Description from "./components/Description";

const Create = () => {
  const [status, setStatus] = useState<string>("init"); // init, loading, created

  const renderContent = () => {
    switch (status) {
      case "loading":
        return <Loading />;
      case "created":
        return <Created />;
      default:
        return <Init setStatus={setStatus} />;
    }
  };

  return (
    <SimpleGrid
      columns={{ base: 1, lg: 2 }}
      gap={[6, 10]}
      py={["15px", "30px"]}
    >
      <Description />
      {renderContent()}
    </SimpleGrid>
  );
};

export default Create;
