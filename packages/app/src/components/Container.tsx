import { Box } from "@chakra-ui/react";
import { PropsWithChildren } from "react";

const Container: React.FC<PropsWithChildren> = ({ children }) => {
  return (
    <Box
      mx="auto"
      width="100%"
      maxWidth="1440px"
      px={{ base: "10px", lg: "30px" }}
    >
      {children}
    </Box>
  );
};

export default Container;
