import Link from "next/link";
import { BN } from "@coral-xyz/anchor";
import React, { useEffect, useMemo, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { motion } from "framer-motion";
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
import {
  CircleHelp,
  Copy,
  LoaderCircle,
  SquareArrowOutUpRight,
} from "lucide-react";
import { delay, getMarketPda, shortenWalletAddress } from "@/lib/utils";
import useFetchMarkets from "@/hooks/useFetchMarkets";
import useFetchVault from "@/hooks/useFetchVault";
import useProgram from "@/hooks/useProgram";
import useBalance from "@/hooks/useBalance";
import { buy, sell, withdraw } from "@/lib/methods";
import useSolPrice from "@/hooks/useSolPrice";
import useCustomToast from "@/hooks/useCustomToast";
import { ENVIRONMENT } from "@/config";

interface Props {
  data: IMarket | undefined;
  reload: {};
  setReload: ({}) => void;
}

const Trade: React.FC<Props> = ({ data, reload, setReload }) => {
  const wallet = useWallet();
  const program = useProgram();
  const { showToast } = useCustomToast();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [tabIndex, setTabIndex] = useState<number>(0);
  const [info, setInfo] = useState<IMarket | undefined>();

  const { vault } = useFetchVault(reload);
  const [marketPda] = getMarketPda(data?.name || "");
  const { market, markets } = useFetchMarkets(reload, data?.name || "");
  // Trade state variable
  const [yesOrNo, setYesOrNo] = useState(true);
  const [amount, setAmount] = useState<string>("0");
  const [yesAmount, setYesAmount] = useState<string>("0");
  const [noAmount, setNoAmount] = useState<string>("0");
  // Claim state variable
  const { solPrice } = useSolPrice();
  const { yesBalance, noBalance } = useBalance({ market });

  console.log("yesBalance", yesBalance);
  console.log("noBalance", noBalance);

  useEffect(() => {
    if (data) {
      setIsLoading(false);
    }
  }, [data]);

  const isResolved = useMemo(() => {
    if (market) {
      if (market.winTokenMint.toString() === market.yesTokenMint.toString()) {
        return 1;
      }
      if (market.winTokenMint.toString() === market.noTokenMint.toString()) {
        return 2;
      }
    }
    return 0;
  }, [market]);

  const { yesPrice, noPrice } = useMemo(() => {
    if (market) {
      const yesPrice =
        market.curveParamA.toNumber() *
          (market.yesTokenSupply.toNumber() / 1e9) ** 2 +
        market.curveParamB.toNumber();
      const noPrice =
        market.curveParamA.toNumber() *
          (market.noTokenSupply.toNumber() / 1e9) ** 2 +
        market.curveParamB.toNumber();
      return { yesPrice, noPrice };
    }
    return { yesPrice: 0, noPrice: 0 };
  }, [market]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAmount(value);
    if (!yesPrice || !noPrice) return;

    setYesAmount(
      (
        Math.round(((parseFloat(value) * 1e9) / yesPrice) * 10000) / 10000
      ).toString()
    );
    setNoAmount(
      (
        Math.round(((parseFloat(value) * 1e9) / noPrice) * 10000) / 10000
      ).toString()
    );
  };

  const handleAmountInput = (value: string) => {
    setAmount(value);
    if (!yesPrice || !noPrice) return;

    setYesAmount(
      (
        Math.round(((parseFloat(value) * 1e9) / yesPrice) * 10000) / 10000
      ).toString()
    );
    setNoAmount(
      (
        Math.round(((parseFloat(value) * 1e9) / noPrice) * 10000) / 10000
      ).toString()
    );
  };

  const handleTokenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (yesOrNo) {
      setYesAmount(value);
      setAmount(((parseFloat(value) * yesPrice) / 1e9).toString());
    } else {
      setNoAmount(value);
      setAmount(((parseFloat(value) * noPrice) / 1e9).toString());
    }
  };

  const handleTokenInput = (value: number) => {
    if (yesOrNo) {
      setYesAmount(value.toString());
      setAmount(((value * yesPrice) / 1e9).toString());
    } else {
      setNoAmount(value.toString());
      setAmount(((value * noPrice) / 1e9).toString());
    }
  };

  const handleBuy = async () => {
    if (!program || !vault || !market) return;

    const tokeMint = yesOrNo ? market.yesTokenMint : market.noTokenMint;
    const res = await buy(
      wallet,
      program,
      marketPda,
      vault.feeWallet,
      tokeMint,
      new BN(parseFloat(amount) * 1e9)
    );
    if (res) {
      setReload({});
      showToast("success", {
        title: "Purchased successfully.",
      });
    } else {
      showToast("error", {
        title: "Purchased Failed.",
      });
    }
  };

  const handleSell = async () => {
    if (!program || !vault || !market) return;

    const tokeMint = yesOrNo ? market.yesTokenMint : market.noTokenMint;
    const res = await sell(
      wallet,
      program,
      marketPda,
      vault.feeWallet,
      tokeMint,
      new BN(parseFloat(yesOrNo ? yesAmount : noAmount) * 1e9)
    );
    if (res) {
      showToast("success", {
        title: "Sold successfully.",
      });
      setReload({});
    } else {
      showToast("error", {
        title: "Sold failed.",
      });
    }
  };

  const handleWithdraw = async () => {
    if (!program || !vault || !market) return;

    const res = await withdraw(wallet, program, marketPda, market.winTokenMint);
    if (res) {
      setReload({});
      showToast("success", {
        title: "Withdrew successfully.",
      });
    } else {
      showToast("error", {
        title: "Withdrew failed.",
      });
    }

    onClose();
  };

  return (
    <>
      {isLoading ? (
        <VStack
          gap={0}
          w={["100%", "400px"]}
          h="507px"
          rounded="10px"
          border="1px solid"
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
              Loading information
            </Text>
            <Text fontSize="sm" color="grey.300">
              Waiting for a second...
            </Text>
          </VStack>
        </VStack>
      ) : (
        <VStack w={["100%", "auto"]} gap={["10px", "15px"]}>
          <VStack
            gap={0}
            w={["100%", "400px"]}
            rounded="10px"
            border="1px solid"
            borderColor="grey.500"
          >
            {!isResolved ? (
              <>
                <VStack w="100%" p={[3, 6]} pb="5px" gap={0}>
                  <SimpleGrid columns={2} w="100%" gap="15px">
                    <Button
                      size={["md", "lg"]}
                      bg={yesOrNo ? "green" : "grey.900"}
                      color="white"
                      fontSize="15px"
                      fontWeight="semiBold"
                      _hover={{ opacity: "0.9" }}
                      onClick={() => setYesOrNo(true)}
                    >
                      Yes {yesPrice / 1e9}
                    </Button>
                    <Button
                      size={["md", "lg"]}
                      bg={!yesOrNo ? "red" : "grey.900"}
                      color="white"
                      fontSize="15px"
                      border="1px solid"
                      fontWeight="semiBold"
                      borderColor="grey.500"
                      _hover={{ opacity: "0.9" }}
                      onClick={() => setYesOrNo(false)}
                    >
                      No {noPrice / 1e9}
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
                  <Progress
                    h="8px"
                    w="100%"
                    mt="10px"
                    value={14}
                    rounded="10px"
                  />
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
                            <Image
                              src="/tokens/sol.png"
                              alt="dollar"
                              w={6}
                              h={6}
                            />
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
                          value={amount.toString()}
                          onChange={handleAmountChange}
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
                                yesOrNo
                                  ? "/assets/thumbup.png"
                                  : "/assets/thumbdown.png"
                              }
                              alt="dollar"
                              w={6}
                              h={6}
                            />
                            <Text fontWeight="medium" fontSize="17px">
                              {yesOrNo ? "Yes" : "No"}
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
                          value={
                            yesOrNo ? yesAmount.toString() : noAmount.toString()
                          }
                          onChange={handleTokenChange}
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
                          onClick={() => handleAmountInput("0.5")}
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
                          onClick={() => handleAmountInput("1")}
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
                          onClick={() => handleAmountInput("5")}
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
                        onClick={handleBuy}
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
                                yesOrNo
                                  ? "/assets/thumbup.png"
                                  : "/assets/thumbdown.png"
                              }
                              alt="dollar"
                              w={6}
                              h={6}
                            />
                            <Text fontWeight="medium" fontSize="17px">
                              {yesOrNo ? "Yes" : "No"}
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
                          value={yesOrNo ? yesAmount : noAmount}
                          onChange={handleTokenChange}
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
                              src="/tokens/sol.png"
                              alt="dollar"
                              w={6}
                              h={6}
                            />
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
                          value={amount}
                          onChange={handleAmountChange}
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
                          onClick={() =>
                            handleTokenInput(
                              yesOrNo ? yesBalance / 4 : noBalance / 4
                            )
                          }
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
                          onClick={() =>
                            handleTokenInput(
                              yesOrNo ? yesBalance / 2 : noBalance / 2
                            )
                          }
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
                          onClick={() =>
                            handleTokenInput(
                              yesOrNo
                                ? (yesBalance * 2) / 3
                                : (noBalance * 2) / 3
                            )
                          }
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
                          onClick={() =>
                            handleTokenInput(yesOrNo ? yesBalance : noBalance)
                          }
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
                        onClick={handleSell}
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
                  {isResolved === 1 ? (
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
                  ) : (
                    <VStack mt={[3, 5]}>
                      <Image
                        src="/assets/thumbdown.png"
                        alt="yes token"
                        w={12}
                        h={12}
                        rounded="full"
                      />
                      <Text mt="6px" fontWeight="500" fontSize="2xl">
                        No
                      </Text>
                    </VStack>
                  )}
                  <VStack w="100%" mt={[3, 5]} gap={[2, 3]}>
                    <HStack w="100%" justifyContent="space-between">
                      <Text color="grey.300">Pot Address</Text>
                      <HStack gap="5px">
                        <Copy size={16} />
                        <Text>
                          {shortenWalletAddress(
                            info?.queryTokenMint.toString() || ""
                          )}
                        </Text>
                        <SquareArrowOutUpRight size={16} />
                      </HStack>
                    </HStack>
                    <HStack w="100%" justifyContent="space-between">
                      <Text color="grey.300">Final Pot</Text>
                      <Text>$21,210.55</Text>
                    </HStack>
                    <HStack w="100%" justifyContent="space-between">
                      <Text color="grey.300">Winning Token Price</Text>
                      <Text>${yesPrice / 1e9}</Text>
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
                      <Text>{yesBalance}</Text>
                    </HStack>
                    <HStack gap="15px" color="grey.300">
                      <Text color="grey.300">
                        $ {(yesBalance * yesPrice) / 1e9}
                      </Text>
                      <SquareArrowOutUpRight size={18} />
                      {isResolved === 1 ? (
                        <Button
                          w="66px"
                          h="35px"
                          bg="blue"
                          color="white"
                          rounded="6px"
                          fontSize="15px"
                          fontWeight="semiBold"
                          cursor={`${!yesBalance && "not-allowed"}`}
                          _hover={{
                            opacity: 0.9,
                          }}
                          onClick={() => {
                            yesBalance && onOpen();
                          }}
                        >
                          Claim
                        </Button>
                      ) : (
                        <Button
                          w="66px"
                          h="35px"
                          bg="grey.900"
                          rounded="6px"
                          fontSize="15px"
                          color="grey.400"
                          border="1px solid"
                          cursor="not-allowed"
                          fontWeight="semiBold"
                          borderColor="grey.500"
                          _hover={{
                            opacity: 1,
                          }}
                        >
                          Claim
                        </Button>
                      )}
                    </HStack>
                  </HStack>
                  <HStack w="100%" mt="6px" justifyContent="space-between">
                    <HStack gap="5px">
                      <Text color="red">No</Text>
                      <Text>{noBalance}</Text>
                    </HStack>
                    <HStack gap="15px" color="grey.300">
                      <Text color="grey.300">
                        $ {(noBalance * noPrice) / 1e9}
                      </Text>
                      <SquareArrowOutUpRight size={18} />
                      {isResolved === 2 ? (
                        <Button
                          w="66px"
                          h="35px"
                          bg="blue"
                          color="white"
                          rounded="6px"
                          fontSize="15px"
                          fontWeight="semiBold"
                          cursor={`${!noBalance && "not-allowed"}`}
                          _hover={{
                            opacity: 0.9,
                          }}
                          onClick={() => {
                            noBalance && onOpen();
                          }}
                        >
                          Claim
                        </Button>
                      ) : (
                        <Button
                          w="66px"
                          h="35px"
                          bg="grey.900"
                          rounded="6px"
                          fontSize="15px"
                          color="grey.400"
                          border="1px solid"
                          cursor="not-allowed"
                          fontWeight="semiBold"
                          borderColor="grey.500"
                          _hover={{
                            opacity: 1,
                          }}
                        >
                          Claim
                        </Button>
                      )}
                    </HStack>
                  </HStack>
                </VStack>
              </Box>
            )}
          </VStack>

          <HStack gap="5px" fontSize="sm" color="grey.300">
            <Link
              href={`https://explorer.solana.com/address/${
                data?.creator || ""
              }${ENVIRONMENT === "dev" && "?cluster=devnet"}`}
              target="_blank"
            >
              <HStack
                gap="5px"
                cursor="pointer"
                _hover={{
                  textDecoration: "underline",
                }}
              >
                <Text>
                  Creator: {shortenWalletAddress(data?.creator || "")}
                </Text>
                <SquareArrowOutUpRight size={16} />
              </HStack>
            </Link>
            {!!isResolved && (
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
                      <Text>
                        {shortenWalletAddress(
                          info?.queryTokenMint.toString() || ""
                        )}
                      </Text>
                      <SquareArrowOutUpRight size={16} cursor="pointer" />
                    </HStack>
                  </HStack>
                  <HStack w="100%" justifyContent="space-between">
                    <Text color="grey.300">Token Address</Text>
                    <HStack gap="5px">
                      <Copy size={16} cursor="pointer" />
                      <Text>
                        {shortenWalletAddress(
                          market?.queryTokenMint.toString() || ""
                        )}
                      </Text>
                      <Link
                        href={`https://explorer.solana.com/address/${market?.queryTokenMint.toString()}`}
                        target="_blank"
                      >
                        <SquareArrowOutUpRight size={16} cursor="pointer" />
                      </Link>
                    </HStack>
                  </HStack>
                  <HStack w="100%" justifyContent="space-between">
                    <Text color="grey.300">Token Balance</Text>
                    <Text>196,500.00</Text>
                  </HStack>
                  <HStack w="100%" justifyContent="space-between">
                    <Text color="grey.300">Winning Token Price</Text>
                    <Text>
                      $ {isResolved === 1 ? yesPrice / 1e9 : noPrice / 1e9} (
                      {isResolved === 1 ? yesPrice / 1e9 : noPrice / 1e9} SOL)
                    </Text>
                  </HStack>
                  <HStack w="100%" justifyContent="space-between">
                    <Text color="grey.300">Balance Value</Text>
                    <Text>
                      (
                      {isResolved === 1
                        ? (yesBalance * yesPrice) / 1e9
                        : (noBalance * noPrice) / 1e9}
                      &nbsp;SOL)
                    </Text>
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
                    onClick={() => handleWithdraw()}
                  >
                    Claim
                  </Button>
                  <Text fontSize="sm" color="grey.300">
                    You will receive the balance value minus platform and
                    network fees. You must have sufficient SOL in your wallet to
                    pay transaction fees.
                  </Text>
                </VStack>
              </ModalFooter>
            </ModalContent>
          </Modal>
        </VStack>
      )}
    </>
  );
};

export default Trade;
