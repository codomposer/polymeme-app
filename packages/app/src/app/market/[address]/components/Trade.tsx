import React, { useState } from "react";
import {
  Image,
  HStack,
  VStack,
  Text,
  Button,
  SimpleGrid,
  Progress,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  InputLeftElement,
  Input,
  InputGroup,
  Tooltip,
} from "@chakra-ui/react";
import { CircleHelp, SquareArrowOutUpRight } from "lucide-react";

const Trade = () => {
  const [selectedToken, setSelectedToken] = useState<string>("yes");
  const [tabIndex, setTabIndex] = useState<number>(0);

  return (
    <VStack gap="15px">
      <VStack
        gap={0}
        w="400px"
        rounded="10px"
        border="1px solid"
        borderColor="grey.500"
      >
        <VStack w="100%" p={6} pb="5px" gap={0}>
          <SimpleGrid columns={2} w="100%" gap="15px">
            <Button
              size="lg"
              bg={selectedToken === "yes" ? "green" : "grey.900"}
              color="white"
              fontSize="15px"
              fontWeight="semiBold"
              _hover={{ opacity: "0.9" }}
              onClick={() => setSelectedToken("yes")}
            >
              Yes 0.000124
            </Button>
            <Button
              size="lg"
              bg={selectedToken === "no" ? "red" : "grey.900"}
              color="white"
              fontSize="15px"
              border="1px solid"
              fontWeight="semiBold"
              borderColor="grey.500"
              _hover={{ opacity: "0.9" }}
              onClick={() => setSelectedToken("no")}
            >
              No 0.00006
            </Button>
          </SimpleGrid>
          <HStack w="100%" mt={5} justifyContent="space-between">
            <HStack fontWeight="semiBold">
              <Text color="grey.300">Progress: </Text>
              <Text color="blue">14.2%</Text>
            </HStack>
            <Tooltip
              hasArrow
              w="208px"
              rounded="6px"
              bg="grey.900"
              fontSize="13px"
              placement="top"
              textAlign="center"
              aria-label="A tooltip"
              label="Price increases as more bets are made. Learn More"
            >
              <HStack
                color="grey.300"
                cursor="pointer"
                fontWeight="semiBold"
                gap={1}
              >
                <CircleHelp size={14} />
                <Text>What’s this?</Text>
              </HStack>
            </Tooltip>
          </HStack>
          <Progress h="8px" w="100%" mt="10px" value={14} rounded="10px" />
        </VStack>

        <Tabs w="100%" onChange={(index: number) => setTabIndex(index)}>
          <TabList
            borderBottom="2px"
            borderBottomColor="grey.500"
            fontWeight="semiBold"
          >
            <Tab
              px={6}
              py="15px"
              borderBottom="2px solid"
              _selected={{ color: "blue", borderBottomColor: "blue" }}
              borderBottomColor="grey.500"
            >
              Buy
            </Tab>
            <Tab
              px={6}
              py="15px"
              borderBottom="2px solid"
              _selected={{ color: "blue", borderBottomColor: "blue" }}
              borderBottomColor="grey.500"
            >
              Sell
            </Tab>
          </TabList>

          <TabPanels>
            <TabPanel p={6}>
              <InputGroup>
                <InputLeftElement
                  w="65px"
                  h="60px"
                  pl="15px"
                  pointerEvents="none"
                  flexDirection="column"
                  alignItems="flex-start"
                >
                  <Text fontSize="13px" color="grey.300">
                    From
                  </Text>
                  <HStack gap="6px">
                    <Image src="/tokens/sol.png" alt="dollar" w={6} h={6} />
                    <Text fontWeight="medium" fontSize="17px">
                      SOL
                    </Text>
                  </HStack>
                </InputLeftElement>
                <Input
                  placeholder="Enter amount"
                  h="60px"
                  pl="90px"
                  rounded="10px"
                  fontSize="17px"
                  boxShadow="none"
                  textAlign="right"
                  border="1px solid"
                  borderColor="grey.500"
                  _focus={{
                    borderColor: "grey.300",
                  }}
                  _hover={{
                    borderColor: "grey.400",
                  }}
                />
              </InputGroup>
              <InputGroup mt="10px">
                <InputLeftElement
                  w="65px"
                  h="60px"
                  pl="15px"
                  pointerEvents="none"
                  flexDirection="column"
                  alignItems="flex-start"
                >
                  <Text fontSize="13px" color="grey.300">
                    To
                  </Text>
                  <HStack gap="6px">
                    <Image
                      src={
                        selectedToken === "yes"
                          ? "/assets/thumbup.png"
                          : "/assets/thumbdown.png"
                      }
                      alt="dollar"
                      w={6}
                      h={6}
                    />
                    <Text fontWeight="medium" fontSize="17px">
                      Yes
                    </Text>
                  </HStack>
                </InputLeftElement>
                <Input
                  placeholder="Enter amount"
                  h="60px"
                  pl="90px"
                  rounded="10px"
                  fontSize="17px"
                  boxShadow="none"
                  textAlign="right"
                  border="1px solid"
                  borderColor="grey.500"
                  _focus={{
                    borderColor: "grey.300",
                  }}
                  _hover={{
                    borderColor: "grey.400",
                  }}
                />
              </InputGroup>
              <HStack mt="10px" gap="10px" fontSize="sm" fontWeight="semiBold">
                <HStack
                  px={3}
                  h="33px"
                  bg="grey.900"
                  rounded="6px"
                  cursor="pointer"
                  border="1px solid"
                  borderColor="grey.600"
                  _hover={{
                    opacity: 0.9,
                  }}
                >
                  <Text>0.5 SOL</Text>
                </HStack>
                <HStack
                  px={3}
                  h="33px"
                  bg="grey.900"
                  rounded="6px"
                  cursor="pointer"
                  border="1px solid"
                  borderColor="grey.600"
                  _hover={{
                    opacity: 0.9,
                  }}
                >
                  <Text>1.0 SOL</Text>
                </HStack>
                <HStack
                  px={3}
                  h="33px"
                  bg="grey.900"
                  rounded="6px"
                  cursor="pointer"
                  border="1px solid"
                  borderColor="grey.600"
                  _hover={{
                    opacity: 0.9,
                  }}
                >
                  <Text>5.0 SOL</Text>
                </HStack>
              </HStack>
              <Button
                w="100%"
                mt="34px"
                bg="blue"
                size="lg"
                color="white"
                rounded="6px"
                fontSize="15px"
                fontWeight="semiBold"
                _hover={{ opacity: "0.9" }}
              >
                Place Trade
              </Button>
            </TabPanel>
            <TabPanel p={6}>
              <InputGroup>
                <InputLeftElement
                  w="65px"
                  h="60px"
                  pl="15px"
                  pointerEvents="none"
                  flexDirection="column"
                  alignItems="flex-start"
                >
                  <Text fontSize="13px" color="grey.300">
                    From
                  </Text>
                  <HStack gap="6px">
                    <Image
                      src={
                        selectedToken === "yes"
                          ? "/assets/thumbup.png"
                          : "/assets/thumbdown.png"
                      }
                      alt="dollar"
                      w={6}
                      h={6}
                    />
                    <Text fontWeight="medium" fontSize="17px">
                      Yes
                    </Text>
                  </HStack>
                </InputLeftElement>
                <Input
                  placeholder="Enter amount"
                  h="60px"
                  pl="90px"
                  rounded="10px"
                  fontSize="17px"
                  boxShadow="none"
                  textAlign="right"
                  border="1px solid"
                  borderColor="grey.500"
                  _focus={{
                    borderColor: "grey.300",
                  }}
                  _hover={{
                    borderColor: "grey.400",
                  }}
                />
              </InputGroup>
              <InputGroup mt="10px">
                <InputLeftElement
                  w="65px"
                  h="60px"
                  pl="15px"
                  pointerEvents="none"
                  flexDirection="column"
                  alignItems="flex-start"
                >
                  <Text fontSize="13px" color="grey.300">
                    To
                  </Text>
                  <HStack gap="6px">
                    <Image src="/tokens/sol.png" alt="dollar" w={6} h={6} />
                    <Text fontWeight="medium" fontSize="17px">
                      SOL
                    </Text>
                  </HStack>
                </InputLeftElement>
                <Input
                  placeholder="Enter amount"
                  h="60px"
                  pl="90px"
                  rounded="10px"
                  fontSize="17px"
                  boxShadow="none"
                  textAlign="right"
                  border="1px solid"
                  borderColor="grey.500"
                  _focus={{
                    borderColor: "grey.300",
                  }}
                  _hover={{
                    borderColor: "grey.400",
                  }}
                />
              </InputGroup>
              <HStack mt="10px" gap="10px" fontSize="sm" fontWeight="semiBold">
                <HStack
                  px={3}
                  h="33px"
                  bg="grey.900"
                  rounded="6px"
                  cursor="pointer"
                  border="1px solid"
                  borderColor="grey.600"
                  _hover={{
                    opacity: 0.9,
                  }}
                >
                  <Text>25%</Text>
                </HStack>
                <HStack
                  px={3}
                  h="33px"
                  bg="grey.900"
                  rounded="6px"
                  cursor="pointer"
                  border="1px solid"
                  borderColor="grey.600"
                  _hover={{
                    opacity: 0.9,
                  }}
                >
                  <Text>50%</Text>
                </HStack>
                <HStack
                  px={3}
                  h="33px"
                  bg="grey.900"
                  rounded="6px"
                  cursor="pointer"
                  border="1px solid"
                  borderColor="grey.600"
                  _hover={{
                    opacity: 0.9,
                  }}
                >
                  <Text>75%</Text>
                </HStack>
                <HStack
                  px={3}
                  h="33px"
                  bg="grey.900"
                  rounded="6px"
                  cursor="pointer"
                  border="1px solid"
                  borderColor="grey.600"
                  _hover={{
                    opacity: 0.9,
                  }}
                >
                  <Text>100%</Text>
                </HStack>
              </HStack>
              <Button
                w="100%"
                mt="34px"
                bg="blue"
                size="lg"
                color="white"
                rounded="6px"
                fontSize="15px"
                fontWeight="semiBold"
                _hover={{ opacity: "0.9" }}
              >
                Place Trade
              </Button>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </VStack>

      <HStack
        color="grey.300"
        fontSize="sm"
        cursor="pointer"
        _hover={{
          textDecoration: "underline",
        }}
      >
        <Text>Creator: 0Fds..34Og</Text>
        <SquareArrowOutUpRight size={16} />
      </HStack>
    </VStack>
  );
};

export default Trade;
