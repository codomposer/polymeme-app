import React from "react";
import { Text, VStack } from "@chakra-ui/react";
import { LoaderCircle } from "lucide-react";
import { motion } from "framer-motion";

const Loading = () => {
  return (
    <VStack
      h="430px"
      spacing={0}
      rounded="10px"
      border="1px solid"
      alignItems="center"
      borderColor="grey.500"
      justifyContent="center"
    >
      <VStack spacing={0}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
          }}
          style={{ display: "inline-block" }}
        >
          <LoaderCircle size={24} />
        </motion.div>
        <Text fontWeight="semiBold" fontSize="lg">
          Creating Market
        </Text>
        <Text fontSize="sm" color="grey.300">
          Waiting for confirmation...
        </Text>
      </VStack>
    </VStack>
  );
};

export default Loading;
