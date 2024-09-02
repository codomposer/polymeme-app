import React, { useState } from "react";

import {
  Box,
  Button,
  HStack,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Select,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Tabs, TabList, TabPanels, Tab, TabPanel } from "@chakra-ui/react";
import { shortenWalletAddress, waitForTwoSeconds } from "@/lib/utils";
import { Copy, SquareArrowOutUpRight, X } from "lucide-react";

interface Props {
  setStatus: (status: string) => void;
}

const Init: React.FC<Props> = ({ setStatus }) => {
  const [tabIndex, setTabIndex] = useState(0);

  const handleCreatedClick = () => {
    console.log("first");
    setStatus("loading");
    waitForTwoSeconds(() => {
      console.log("2 seconds have passed!");
      setStatus("created");
    });
  };

  return (
    <VStack
      spacing={0}
      rounded="10px"
      h="fit-content"
      border="1px solid"
      alignItems="flex-start"
      borderColor="grey.500"
    >
      <VStack w="100%" p={[3, 6]} spacing={0}>
        <VStack w="100%" spacing={["6px", "10px"]} alignItems="flex-start">
          <Text>Token Address</Text>
          <InputGroup size={["md", "lg"]} w="100%">
            <Input
              type="text"
              fontSize="15px"
              border="1px solid"
              fontWeight="medium"
              borderColor="grey.500"
              pl={["0.5rem", "1rem"]}
              pr={["5.5rem", "4.5rem"]}
              placeholder="Enter token address"
              value="KENMdm22KMgjgGhQ19yeJBmg3v9KwuFnM3"
              _focus={{
                borderColor: "grey.300",
              }}
              _hover={{
                borderColor: "grey.400",
              }}
            />
            <InputRightElement width={20} right="9px">
              <Button
                h="31px"
                size="sm"
                bg="blue"
                color="white"
                fontWeight={["normal", "semiBold"]}
                _hover={{
                  opacity: 0.9,
                }}
              >
                Validate
              </Button>
            </InputRightElement>
          </InputGroup>
          <HStack w="100%" spacing={2} justifyContent="space-between">
            <HStack spacing="10px">
              <Image src="/tokens/token-1.png" alt="token" w="50px" h="50px" />
              <VStack spacing="3px" alignItems="flex-start">
                <Text fontWeight="semiBold" fontSize="md">
                  KEN
                </Text>
                <HStack gap="5px" color="grey.300">
                  <Copy size={16} />
                  <Text fontSize="sm">
                    {shortenWalletAddress(
                      "Hv4a1D4q6G7D3G3A6x3v3fKzS4DAH7vT4zRqZaN5t6s7"
                    )}
                  </Text>
                  <SquareArrowOutUpRight size={16} />
                </HStack>
              </VStack>
            </HStack>
            <HStack gap={6}>
              <VStack spacing={0}>
                <Text fontSize="17px" fontWeight="semiBold">
                  $6.23m
                </Text>
                <Text fontSize="sm" color="grey.300">
                  Market cap
                </Text>
              </VStack>
              <HStack
                w="29px"
                h="29px"
                bg="grey.900"
                rounded="6px"
                cursor="pointer"
                border="1px solid"
                borderColor="grey.500"
                justifyContent="center"
                _hover={{
                  opacity: 0.9,
                }}
              >
                <X size={20} stroke="#7B8286" />
              </HStack>
            </HStack>
          </HStack>
        </VStack>
      </VStack>

      <Tabs w="100%" isFitted onChange={(index) => setTabIndex(index)}>
        <TabList fontWeight="semiBold" fontSize={["md", "17px"]} border="none">
          <Tab
            borderBottom="1px solid"
            borderBottomColor="grey.500"
            _selected={{ color: "blue", borderBottomColor: "blue" }}
          >
            Market Cap
          </Tab>
          <Tab
            borderBottom="1px solid"
            borderBottomColor="grey.500"
            _selected={{ color: "blue", borderBottomColor: "blue" }}
          >
            Price
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel p={[3, 6]}>
            <Text>Target</Text>
            <InputGroup mt="10px">
              <InputLeftElement
                w="65px"
                h={["50px", "60px"]}
                pl="15px"
                pointerEvents="none"
                flexDirection="column"
                alignItems="flex-start"
              >
                <Text fontSize="13px" color="grey.300">
                  USD
                </Text>
                <HStack gap="6px">
                  <Image src="/tokens/dollar.png" alt="dollar" w={6} h={6} />
                  <Text fontWeight="medium" fontSize="17px">
                    USD
                  </Text>
                </HStack>
              </InputLeftElement>
              <Input
                placeholder="Enter amount"
                h={["50px", "60px"]}
                rounded="10px"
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
                h={["50px", "60px"]}
                pl="15px"
                pointerEvents="none"
                flexDirection="column"
                alignItems="flex-start"
              >
                <Text fontSize="13px" color="grey.300">
                  SOL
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
                h={["50px", "60px"]}
                bg="grey.900"
                rounded="10px"
                boxShadow="none"
                color="grey.300"
                textAlign="right"
                border="1px solid"
                borderColor="grey.600"
                _focus={{
                  borderColor: "grey.400",
                }}
                _hover={{
                  borderColor: "grey.500",
                }}
              />
            </InputGroup>
            <VStack gap="10px" mt={["15px", "23px"]} alignItems="flex-start">
              <Text>Deadline</Text>
              <SimpleGrid columns={2} w="100%" gap="10px">
                <Input
                  placeholder="Select Date and Time"
                  size={["md", "lg"]}
                  color="grey.400"
                  border="1px solid"
                  borderColor="grey.500"
                  _focus={{
                    borderColor: "grey.300",
                  }}
                  _hover={{
                    borderColor: "grey.400",
                  }}
                  type="datetime-local"
                />
                <Select
                  placeholder="Time (UTC)"
                  size={["md", "lg"]}
                  color="grey.400"
                  border="1px solid"
                  borderColor="grey.500"
                  _focus={{
                    borderColor: "grey.300",
                  }}
                  _hover={{
                    borderColor: "grey.400",
                  }}
                >
                  <option value="option1">Time (GMT)</option>
                  <option value="option2">Time (EST)</option>
                  <option value="option3">Time (MST)</option>
                </Select>
              </SimpleGrid>
              <Box w="100%" mt={["15px", "23px"]}>
                <Box as="span" fontSize="md" color="grey.300">
                  Condition: If this token hits{" "}
                  <Box as="span" color="blue">
                    $10,000,000 market cap
                  </Box>{" "}
                  before{" "}
                  <Box as="span" color="blue">
                    No date selected, No time selected
                  </Box>{" "}
                  the market will pay to{" "}
                  <Box as="span" color="green">
                    Yes
                  </Box>
                </Box>
              </Box>
              <Button
                w="100%"
                bg="blue"
                color="white"
                fontSize="15px"
                size={["md", "lg"]}
                mt={["10px", "30px"]}
                fontWeight="semiBold"
                _hover={{ opacity: "0.9" }}
                onClick={() => handleCreatedClick()}
              >
                Create Market
              </Button>
              <Box mt="9px" fontSize="sm" color="grey.300">
                By creating this market you agree to the{" "}
                <Box as="u">Polymeme Terms and Conditions.</Box> You must have
                at least 0.25 SOL in your wallet to cover market creation fees.
              </Box>
            </VStack>
          </TabPanel>

          <TabPanel p={[3, 6]}>
            <Text>Target</Text>
            <InputGroup mt="10px">
              <InputLeftElement
                w="65px"
                h={["50px", "60px"]}
                pl="15px"
                pointerEvents="none"
                flexDirection="column"
                alignItems="flex-start"
              >
                <Text fontSize="13px" color="grey.300">
                  USD
                </Text>
                <HStack gap="6px">
                  <Image src="/tokens/dollar.png" alt="dollar" w={6} h={6} />
                  <Text fontWeight="medium" fontSize="17px">
                    USD
                  </Text>
                </HStack>
              </InputLeftElement>
              <Input
                placeholder="Enter amount"
                h={["50px", "60px"]}
                rounded="10px"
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
                h={["50px", "60px"]}
                pl="15px"
                pointerEvents="none"
                flexDirection="column"
                alignItems="flex-start"
              >
                <Text fontSize="13px" color="grey.300">
                  SOL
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
                h={["50px", "60px"]}
                bg="grey.900"
                rounded="10px"
                boxShadow="none"
                color="grey.300"
                textAlign="right"
                border="1px solid"
                borderColor="grey.600"
                _focus={{
                  borderColor: "grey.400",
                }}
                _hover={{
                  borderColor: "grey.500",
                }}
              />
            </InputGroup>
            <VStack gap="10px" mt={["15px", "23px"]} alignItems="flex-start">
              <Text>Deadline</Text>
              <SimpleGrid columns={2} w="100%" gap="10px">
                <Input
                  placeholder="Select Date and Time"
                  size={["md", "lg"]}
                  color="grey.400"
                  border="1px solid"
                  borderColor="grey.500"
                  _focus={{
                    borderColor: "grey.300",
                  }}
                  _hover={{
                    borderColor: "grey.400",
                  }}
                  type="datetime-local"
                />
                <Select
                  placeholder="Time (UTC)"
                  size={["md", "lg"]}
                  color="grey.400"
                  border="1px solid"
                  borderColor="grey.500"
                  _focus={{
                    borderColor: "grey.300",
                  }}
                  _hover={{
                    borderColor: "grey.400",
                  }}
                >
                  <option value="option1">Time (GMT)</option>
                  <option value="option2">Time (EST)</option>
                  <option value="option3">Time (MST)</option>
                </Select>
              </SimpleGrid>
              <Box w="100%" mt={["15px", "23px"]}>
                <Box as="span" fontSize="md" color="grey.300">
                  Condition: If this token hits{" "}
                  <Box as="span" color="blue">
                    $10,000,000 price
                  </Box>{" "}
                  before{" "}
                  <Box as="span" color="blue">
                    No date selected, No time selected
                  </Box>{" "}
                  the market will pay to{" "}
                  <Box as="span" color="green">
                    Yes
                  </Box>
                </Box>
              </Box>
              <Button
                w="100%"
                bg="blue"
                color="white"
                fontSize="15px"
                size={["md", "lg"]}
                mt={["10px", "30px"]}
                fontWeight="semiBold"
                _hover={{ opacity: "0.9" }}
                onClick={() => handleCreatedClick()}
              >
                Create Market
              </Button>
              <Box mt="9px" fontSize="sm" color="grey.300">
                By creating this market you agree to the{" "}
                <Box as="u">Polymeme Terms and Conditions.</Box> You must have
                at least 0.25 SOL in your wallet to cover market creation fees.
              </Box>
            </VStack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </VStack>
  );
};

export default Init;
