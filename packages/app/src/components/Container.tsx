import { Box } from "@chakra-ui/react";
import { PropsWithChildren } from "react";

const Container: React.FC<PropsWithChildren> = ({ children }) => {
  return (
    <Box maxWidth="1440px" mx="auto" px="30px" width="100%">
      {children}
    </Box>
  );
};

export default Container;
