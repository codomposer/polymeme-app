"use client";

import { PropsWithChildren } from "react";
import { ChakraProvider } from "@chakra-ui/react";

import InitializeData from "./initialize.proivder";
import theme from "@/theme/theme";

export default function Provider(props: PropsWithChildren) {
  return (
    <ChakraProvider theme={theme}>
      <InitializeData />
      {props.children}
    </ChakraProvider>
  );
}
