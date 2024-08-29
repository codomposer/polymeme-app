"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import {
  Box,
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
import {
  CircleHelp,
  Clock5,
  Copy,
  Download,
  Globe,
  SquareArrowOutUpRight,
} from "lucide-react";
import { shortenWalletAddress } from "@/lib/utils";
import TVChartContainer from "@/components/tvChartContainer/TVChartContainer";

const Market = () => {
  const params: any = useParams();

  const [selectedToken, setSelectedToken] = useState<string>("yes");
  const [tabIndex, setTabIndex] = useState<number>(0);

  return (
    <HStack w="100%" gap="30px" alignItems="flex-start">
      <VStack flexGrow={1} spacing={0}>
        <HStack w="100%" justifyContent="space-between">
          <HStack gap="20px">
            <Image
              src="/tokens/token-1.png"
              w="70px"
              h="70px"
              rounded="full"
              alt="token"
            />
            <VStack gap={3} alignItems="flex-start">
              <HStack gap={6}>
                <Text>$23,221.42 Pot</Text>
                <HStack gap="5px" color="grey.300">
                  <Clock5 size={16} />
                  <Text>14 Aug, 23:59</Text>
                </HStack>
                <HStack gap="5px" color="grey.300">
                  <Copy size={16} />
                  <Text>{shortenWalletAddress(params.address as string)}</Text>
                  <SquareArrowOutUpRight size={16} />
                </HStack>
                <HStack gap={3} color="grey.300">
                  <Globe size={18} />
                  <Download size={18} />
                  <Download size={18} />
                </HStack>
              </HStack>
              <Text fontWeight="semiBold" fontSize="2xl">
                KEN will reach $10m market cap before midnight
              </Text>
            </VStack>
          </HStack>

          <Button
            h="35px"
            color="blue"
            variant="outline"
            borderColor="blue"
            border="1px solid"
            alignSelf="flex-start"
            _hover={{
              opacity: 0.9,
            }}
          >
            Open
          </Button>
        </HStack>

        <HStack w="100%" mt="34px" justifyContent="space-between">
          <VStack gap="2px" alignItems="flex-start">
            <Text fontWeight="semiBold" fontSize="2xl">
              62%
            </Text>
            <HStack gap="2px">
              <Text color="green">Yes</Text>
              <Text color="grey.300">($17,242.22)</Text>
            </HStack>
          </VStack>
          <VStack gap="2px" alignItems="flex-start">
            <Text fontWeight="semiBold" fontSize="2xl">
              38%
            </Text>
            <HStack gap="2px">
              <Text color="green">No </Text>
              <Text color="grey.300">($6,322.05)</Text>
            </HStack>
          </VStack>
          <VStack gap="2px" alignItems="flex-start">
            <Text fontWeight="semiBold" fontSize="2xl">
              $6.23m
            </Text>
            <HStack gap="2px">
              <Text color="grey.300">Market Cap </Text>
              <Text color="green">(+14.2%)</Text>
            </HStack>
          </VStack>
          <VStack gap="10px" alignItems="flex-start">
            <HStack gap="23px" fontSize="md" fontWeight="semiBold">
              <Text color="grey.300">24h Vol </Text>
              <Text>$18.5k</Text>
            </HStack>
            <HStack gap="23px" fontSize="md" fontWeight="semiBold">
              <Text color="grey.300">Holders </Text>
              <Text>256</Text>
            </HStack>
          </VStack>
          <VStack gap="10px" alignItems="flex-start">
            <HStack gap="23px" fontSize="md" fontWeight="semiBold">
              <Text color="grey.300">TXNs </Text>
              <Text>1,462</Text>
            </HStack>
            <HStack gap="23px" fontSize="md" fontWeight="semiBold">
              <Text color="grey.300">Age </Text>
              <Text>6h</Text>
            </HStack>
          </VStack>
        </HStack>

        <HStack w="100%" mt="30px" color="grey.300" alignItems="flex-start">
          <Text>Condition: If this token hits</Text>
          <Text color="blue"> $10m market cap</Text>
          <Text> before</Text>
          <Text color="blue"> 14 Aug 2024, 23:59 (UTC)</Text>
          <Text> the market will pay to</Text>
          <Text color="green"> Yes</Text>
        </HStack>

        <HStack
          w="100%"
          h="550px"
          mt="30px"
          maxH="550px"
          rounded="10px"
          overflow="hidden"
          border="1px solid"
          borderColor="grey.500"
        >
          <TVChartContainer
            symbol={`ETH/$SLIMER`}
            address="0xfDF6283C5d5C863c5E8dc9f34480d760010a3633"
          />
        </HStack>
      </VStack>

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
                <HStack
                  mt="10px"
                  gap="10px"
                  fontSize="sm"
                  fontWeight="semiBold"
                >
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
                <HStack
                  mt="10px"
                  gap="10px"
                  fontSize="sm"
                  fontWeight="semiBold"
                >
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
    </HStack>
  );
};

export default Market;
