"use client";

import React from "react";
import { HStack, VStack } from "@chakra-ui/react";
import Chat from "./components/Chat";
import Trade from "./components/Trade";
import Detail from "./components/Detail";

const Market = () => {
  return (
    <HStack w="100%" gap="30px" alignItems="flex-start">
      <VStack gap={6} flexGrow={1}>
        <Detail />
        <Chat />
      </VStack>
      <Trade />
    </HStack>
  );
};

export default Market;
