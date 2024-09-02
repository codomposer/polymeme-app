import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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
  Divider,
  useDisclosure,
  Box,
} from "@chakra-ui/react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
} from "@chakra-ui/react";
import { CircleHelp, Copy, SquareArrowOutUpRight } from "lucide-react";
import { markets } from "@/mockup";
import { shortenWalletAddress } from "@/lib/utils";

const Trade = () => {
  const params: any = useParams();

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedToken, setSelectedToken] = useState<string>("yes");
  const [tabIndex, setTabIndex] = useState<number>(0);
  const [info, setInfo] = useState<IMarket | undefined>();

  useEffect(() => {
    const info = markets.find(
      (item: IMarket) => item.address === params.address
    );
    setInfo(info);
  }, [params]);

  return (
    <VStack w={["100%", "auto"]} gap={["10px", "15px"]}>
      <VStack
        gap={0}
        w={["100%", "400px"]}
        rounded="10px"
        border="1px solid"
        borderColor="grey.500"
      >
        {info?.status === "opened" ? (
          <>
            <VStack w="100%" p={[3, 6]} pb="5px" gap={0}>
              <SimpleGrid columns={2} w="100%" gap="15px">
                <Button
                  size={["md", "lg"]}
                  bg={selectedToken === "yes" ? "green" : "grey.900"}
                  color="white"
                  fontSize="15px"
                  fontWeight="semiBold"
                  _hover={{ opacity: "0.9" }}
                  onClick={() => setSelectedToken("yes")}
                >
                  Yes {info?.yes}
                </Button>
                <Button
                  size={["md", "lg"]}
                  bg={selectedToken === "no" ? "red" : "grey.900"}
                  color="white"
                  fontSize="15px"
                  border="1px solid"
                  fontWeight="semiBold"
                  borderColor="grey.500"
                  _hover={{ opacity: "0.9" }}
                  onClick={() => setSelectedToken("no")}
                >
                  No {info?.no}
                </Button>
              </SimpleGrid>
              <HStack w="100%" mt={[3, 5]} justifyContent="space-between">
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
                  py={["10px", "15px"]}
                  px={[3, 6]}
                  borderBottom="2px solid"
                  _selected={{ color: "blue", borderBottomColor: "blue" }}
                  borderBottomColor="grey.500"
                >
                  Buy
                </Tab>
                <Tab
                  px={6}
                  py={["10px", "15px"]}
                  borderBottom="2px solid"
                  _selected={{ color: "blue", borderBottomColor: "blue" }}
                  borderBottomColor="grey.500"
                >
                  Sell
                </Tab>
              </TabList>

              <TabPanels>
                <TabPanel p={[3, 6]}>
                  <InputGroup>
                    <InputLeftElement
                      w="65px"
                      h={["50px", "60px"]}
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
                      h={["50px", "60px"]}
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
                      h={["50px", "60px"]}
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
                      h={["50px", "60px"]}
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
                    bg="blue"
                    size="lg"
                    color="white"
                    rounded="6px"
                    fontSize="15px"
                    fontWeight="semiBold"
                    mt={["15px", "34px"]}
                    _hover={{ opacity: "0.9" }}
                  >
                    Place Trade
                  </Button>
                </TabPanel>
                <TabPanel p={[3, 6]}>
                  <InputGroup>
                    <InputLeftElement
                      w="65px"
                      h={["50px", "60px"]}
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
                      h={["50px", "60px"]}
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
                      h={["50px", "60px"]}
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
                      h={["50px", "60px"]}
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
                    mt={["15px", "34px"]}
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
          </>
        ) : (
          <Box w="100%">
            <VStack w="100%" p={[3, 6]}>
              <Text fontSize="md" color="grey.300">
                Winner
              </Text>
              <VStack mt={[3, 5]}>
                <Image
                  src="/assets/thumbup.png"
                  alt="yes token"
                  w={12}
                  h={12}
                  rounded="full"
                />
                <Text mt="6px" fontWeight="500" fontSize="2xl">
                  Yes
                </Text>
              </VStack>
              <VStack w="100%" mt={[3, 5]} gap={[2, 3]}>
                <HStack w="100%" justifyContent="space-between">
                  <Text color="grey.300">Pot Address</Text>
                  <HStack gap="5px">
                    <Copy size={16} />
                    <Text>{shortenWalletAddress(info?.address || "")}</Text>
                    <SquareArrowOutUpRight size={16} />
                  </HStack>
                </HStack>
                <HStack w="100%" justifyContent="space-between">
                  <Text color="grey.300">Final Pot</Text>
                  <Text>$21,210.55</Text>
                </HStack>
                <HStack w="100%" justifyContent="space-between">
                  <Text color="grey.300">Winning Token Price</Text>
                  <Text>$0.00238</Text>
                </HStack>
              </VStack>
            </VStack>
            <Divider w="100%" />
            <VStack w="100%" p={[3, 6]}>
              <HStack w="100%" justifyContent="space-between">
                <Text color="grey.300">Claim</Text>
                <Tooltip
                  hasArrow
                  w="208px"
                  rounded="6px"
                  bg="grey.900"
                  fontSize="13px"
                  placement="top"
                  textAlign="center"
                  aria-label="A tooltip"
                  label="Swap winning tokens you hold for SOL. Learn More"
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
              <HStack
                w="100%"
                mt={["15px", "26px"]}
                justifyContent="space-between"
              >
                <HStack gap="5px">
                  <Text color="green">Yes</Text>
                  <Text>196.5k</Text>
                </HStack>
                <HStack gap="15px" color="grey.300">
                  <Text color="grey.300">$625.25</Text>
                  <SquareArrowOutUpRight size={18} />
                  <Button
                    w="66px"
                    h="35px"
                    bg="blue"
                    color="white"
                    rounded="6px"
                    fontSize="15px"
                    fontWeight="semiBold"
                    _hover={{
                      opacity: 0.9,
                    }}
                    onClick={onOpen}
                  >
                    Claim
                  </Button>
                </HStack>
              </HStack>
              <HStack w="100%" mt="6px" justifyContent="space-between">
                <HStack gap="5px">
                  <Text color="red">No</Text>
                  <Text>8,500</Text>
                </HStack>
                <HStack gap="15px" color="grey.300">
                  <Text color="grey.300">$0.00</Text>
                  <SquareArrowOutUpRight size={18} />
                  <Button
                    w="66px"
                    h="35px"
                    bg="grey.900"
                    rounded="6px"
                    fontSize="15px"
                    color="grey.400"
                    border="1px solid"
                    fontWeight="semiBold"
                    borderColor="grey.500"
                    _hover={{
                      opacity: 0.9,
                    }}
                  >
                    Claim
                  </Button>
                </HStack>
              </HStack>
            </VStack>
          </Box>
        )}
      </VStack>

      <HStack gap="5px" fontSize="sm" color="grey.300">
        <HStack
          gap="5px"
          cursor="pointer"
          _hover={{
            textDecoration: "underline",
          }}
        >
          <Text>Creator: 0Fds..34Og</Text>
          <SquareArrowOutUpRight size={16} />
        </HStack>
        {info?.status === "closed" && (
          <HStack
            gap="5px"
            cursor="pointer"
            _hover={{
              textDecoration: "underline",
            }}
          >
            <Text>TXN</Text>
            <SquareArrowOutUpRight size={16} />
          </HStack>
        )}
      </HStack>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent
          p={6}
          bg="black"
          top="50px"
          shadow="xl"
          border="1px solid"
          borderColor="grey.500"
          minW={["none", "562px"]}
        >
          <ModalHeader p={0}>
            <Text fontWeight="semiBold" fontSize="md" textAlign="center">
              Claim
            </Text>
          </ModalHeader>
          <ModalCloseButton w="18px" h="18px" />
          <ModalBody p={0} mt="30px">
            <VStack w="100%" gap={3}>
              <HStack w="100%" justifyContent="space-between">
                <Text color="grey.300">Pot Address</Text>
                <HStack gap="5px">
                  <Copy size={16} cursor="pointer" />
                  <Text>{shortenWalletAddress(info?.address || "")}</Text>
                  <SquareArrowOutUpRight size={16} cursor="pointer" />
                </HStack>
              </HStack>
              <HStack w="100%" justifyContent="space-between">
                <Text color="grey.300">Token Address</Text>
                <HStack gap="5px">
                  <Copy size={16} cursor="pointer" />
                  <Text>{shortenWalletAddress(info?.address || "")}</Text>
                  <SquareArrowOutUpRight size={16} cursor="pointer" />
                </HStack>
              </HStack>
              <HStack w="100%" justifyContent="space-between">
                <Text color="grey.300">Token Balance</Text>
                <Text>196,500.00</Text>
              </HStack>
              <HStack w="100%" justifyContent="space-between">
                <Text color="grey.300">Winning Token Price</Text>
                <Text>$0.00238 (0.311 SOL)</Text>
              </HStack>
              <HStack w="100%" justifyContent="space-between">
                <Text color="grey.300">Balance Value</Text>
                <Text>$625.25 (4.312 SOL)</Text>
              </HStack>
            </VStack>
          </ModalBody>

          <ModalFooter mt="55px" p={0}>
            <VStack w="100%" gap="10px">
              <Button
                w="full"
                bg="blue"
                rounded="6px"
                color="white"
                fontSize="15px"
                fontWeight="semiBold"
                _hover={{
                  opacity: 0.9,
                }}
              >
                Claim
              </Button>
              <Text fontSize="sm" color="grey.300">
                You will receive the balance value minus platform and network
                fees. You must have sufficient SOL in your wallet to pay
                transaction fees.
              </Text>
            </VStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </VStack>
  );
};

export default Trade;
