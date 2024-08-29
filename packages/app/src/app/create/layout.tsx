import React, { PropsWithChildren } from "react";
import { Box } from "@chakra-ui/react";

const layout: React.FC<PropsWithChildren> = ({ children }) => {
  return (
    <Box maxWidth="1165px" mx="auto" width="100%">
      {children}
    </Box>
  );
};

export default layout;
