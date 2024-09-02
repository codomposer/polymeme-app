import React from "react";
import {
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Box,
  Flex,
  HStack,
  Text,
  VStack,
} from "@chakra-ui/react";

import { guides, rules } from "@/config/create";

const Description = () => {
  return (
    <VStack spacing={0} alignItems="flex-start">
      <Text color="grey.300">Create Market</Text>
      <Text
        fontWeight="semiBold"
        fontSize={["2xl", "4xl"]}
        mt={["5px", "15px"]}
      >
        Create a Polymeme Market
      </Text>
      <VStack
        mt={["10px", "30px"]}
        gap={["10px", "30px"]}
        alignItems="flex-start"
      >
        {guides.map((item: IGuide) => (
          <HStack
            gap={["10px", "20px"]}
            alignItems="flex-start"
            key={`guide-${item.id}`}
          >
            <Flex
              w={9}
              h={9}
              minW={9}
              bg="grey.900"
              rounded="full"
              alignItems="center"
              justifyContent="center"
            >
              <Text fontWeight="semiBold" fontSize="md">
                {item.id}
              </Text>
            </Flex>
            <VStack gap="5px" alignItems="flex-start">
              <Text fontSize={["md", "lg"]}>{item.title}</Text>
              <Text color="grey.300" fontSize={["sm", "15px"]}>
                {item.content}
              </Text>
            </VStack>
          </HStack>
        ))}
      </VStack>
      <Accordion mt={["15px", "30px"]} w="100%">
        {rules.map((item: IRule) => (
          <AccordionItem
            key={`rule-${item.id}`}
            border="none"
            borderBottom="1px solid"
            borderBottomColor="grey.500"
          >
            <AccordionButton h={["50px", "62px"]}>
              <Box
                as="span"
                flex="1"
                textAlign="left"
                fontWeight="medium"
                fontSize={["md", "lg"]}
              >
                {item.title}
              </Box>
              <AccordionIcon w="18px" h="18px" color="grey.300" />
            </AccordionButton>
            <AccordionPanel
              pb={[3, 4]}
              color="grey.300"
              fontSize={["sm", "15px"]}
            >
              {item.content}
            </AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </VStack>
  );
};

export default Description;
