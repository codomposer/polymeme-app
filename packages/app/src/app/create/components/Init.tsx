import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  HStack,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  useToast,
  Select,
  SimpleGrid,
  Text,
  VStack,
  SkeletonCircle,
  SkeletonText,
} from "@chakra-ui/react";
import { Copy, SquareArrowOutUpRight, X } from "lucide-react";
import { Tabs, TabList, TabPanels, Tab, TabPanel } from "@chakra-ui/react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import moment from "moment";
import { LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";
import { useWallet } from "@solana/wallet-adapter-react";
import useProgram from "@/hooks/useProgram";
import useFetchVault from "@/hooks/useFetchVault";
import {
  getMarketPda,
  isValidPublicKey,
  shortenWalletAddress,
  waitForNewMarketWasAdded,
  waitForTwoSeconds,
} from "@/lib/utils";
import { createPrediction, initializeVault, updateVault } from "@/lib/methods";
import { fetchTokenDataByAccountAddressAPI } from "@/apis/dexscreener";
import Link from "next/link";

interface Props {
  setStatus: (status: string) => void;
  setInfo: (info: Record<string, string>) => void;
}

const Init: React.FC<Props> = ({ setStatus, setInfo }) => {
  const [tabIndex, setTabIndex] = useState(0);
  const toast = useToast();
  const [isValidated, setIsValidated] = useState<boolean>(false);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [tokenUrl, setTokenUrl] = useState<string>("");
  const [imgUrl, setImgUrl] = useState<string>("");
  const [tokenName, setTokenName] = useState<string>("");
  const [mintAccount, setMintAccount] = useState<string>("");
  const [mcp, setMcp] = useState<number>(0);
  const [exchangeRate, setExchangeRate] = useState<number>(132);
  const wallet = useWallet();
  const program = useProgram();
  const [reload, setReload] = useState({});
  const { vault } = useFetchVault(reload);
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ICreateMarketInput>({
    defaultValues: {
      queryToken: "9xwl2kwsrgskduocchzidzeycbdrqqhtmsx9kxkcpjsi",
      targetUSD: 0,
      targetSol: 0,
      expireAt: moment().format("YYYY-MM-DDTHH:mm"),
      expireTimeZone: "Time (UTC)",
    },
  });

  const usdValue = watch("targetUSD");
  const solValue = watch("targetSol");
  const expireAt = watch("expireAt");
  const queryToken = watch("queryToken");

  useEffect(() => {
    if (usdValue !== undefined) {
      setValue("targetSol", usdValue / exchangeRate);
    }
  }, [usdValue, exchangeRate, setValue]);

  useEffect(() => {
    if (solValue !== undefined) {
      setValue("targetUSD", solValue * exchangeRate);
    }
  }, [solValue, exchangeRate, setValue]);

  const onSubmit: SubmitHandler<ICreateMarketInput> = async (data) => {
    if (!program || !vault) {
      toast({
        title: `Connect your wallet accont.`,
        status: "warning",
        isClosable: true,
        containerStyle: {
          backgroundColor: "error",
        },
      });
      return;
    }

    if (!isValidated) {
      toast({
        title: `Please validate the token to create the market.`,
        status: "error",
        isClosable: true,
        containerStyle: {
          backgroundColor: "error",
        },
      });
      return;
    }

    if (!solValue) {
      toast({
        title: `Please input the tarnget sol or usd amount.`,
        status: "warning",
        isClosable: true,
        containerStyle: {
          backgroundColor: "warning",
        },
      });
      return;
    }

    setStatus("loading");
    const description = `${tokenName} will reach $${usdValue} ${
      tabIndex === 0 ? "market cap" : "price"
    }`;

    const marketName = `${new Date().getTime()}`;

    const tx = await createPrediction(
      wallet,
      program,
      marketName,
      description,
      new BN(Math.floor(new Date(expireAt).getTime() / 1000)),
      new PublicKey(mintAccount),
      tabIndex === 0 ? 0 : 2,
      new BN(solValue * 1e9),
      new BN(1),
      new BN(100000)
    );

    toast({
      title: "New market is creating now.",
      description: "It will take some time.",
      status: "info",
      duration: 2000,
      isClosable: true,
      containerStyle: {
        backgroundColor: "success",
      },
    });
    const [market] = getMarketPda(marketName);
    const res = await waitForNewMarketWasAdded(market.toString());

    if (tx && res) {
      toast({
        title: "New market was created.",
        status: "success",
        duration: 2000,
        isClosable: true,
        containerStyle: {
          backgroundColor: "blue",
        },
      });
      setInfo({
        description,
        marketUrl: market.toString(),
        tx: tx,
      });
      setReload({});
      setStatus("created");
    } else {
      toast({
        title: `Failed`,
        status: "error",
        isClosable: true,
        containerStyle: {
          backgroundColor: "error",
        },
      });
      setStatus("init");
    }
  };

  const handleValidate = async () => {
    if (!queryToken) {
      toast({
        title: `Please input the correct token address`,
        status: "error",
        isClosable: true,
        containerStyle: {
          backgroundColor: "error",
        },
      });
      return;
    }

    try {
      setIsValidating(true);

      const { pair } = await fetchTokenDataByAccountAddressAPI(queryToken);
      console.log("result", pair);
      setTokenUrl(pair.url);
      setTokenName(pair.baseToken.name);
      setImgUrl(pair.info.imageUrl);
      setMintAccount(pair.baseToken.address);
      setMcp(pair.fdv);
      setIsValidated(true);
    } catch (err) {
      toast({
        title: `Failed`,
        status: "error",
        isClosable: true,
        containerStyle: {
          backgroundColor: "error",
        },
      });
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <VStack
        spacing={0}
        rounded="10px"
        h="fit-content"
        border="1px solid"
        borderColor="grey.500"
        alignItems="flex-start"
      >
        <VStack w="100%" p={[3, 6]} spacing={0}>
          <VStack w="100%" spacing={["6px", "10px"]} alignItems="flex-start">
            <Text>Token Address</Text>
            <InputGroup size={["md", "lg"]} w="100%">
              <Controller
                name="queryToken"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <Input
                    type="text"
                    fontSize="15px"
                    border="1px solid"
                    fontWeight="medium"
                    size={["md", "lg"]}
                    borderColor="grey.500"
                    pl={["0.5rem", "1rem"]}
                    pr={["5.5rem", "4.5rem"]}
                    placeholder="Enter token address"
                    _focus={{
                      borderColor: "grey.300",
                    }}
                    _hover={{
                      borderColor: "grey.400",
                    }}
                    {...field}
                  />
                )}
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
                  onClick={handleValidate}
                >
                  Validate
                </Button>
              </InputRightElement>
            </InputGroup>
            <HStack w="100%" spacing={2} justifyContent="space-between">
              <HStack spacing="10px">
                {isValidating ? (
                  <SkeletonCircle size="50px" />
                ) : (
                  <Image
                    src={imgUrl || "/tokens/token-1.png"}
                    alt="token"
                    w="50px"
                    h="50px"
                    rounded="full"
                  />
                )}
                <VStack spacing="3px" alignItems="flex-start">
                  {isValidating ? (
                    <SkeletonText
                      w={20}
                      spacing={3}
                      noOfLines={2}
                      skeletonHeight={2}
                    />
                  ) : (
                    <>
                      <Text fontWeight="semiBold" fontSize="md">
                        {tokenName || "token"}
                      </Text>
                      <HStack gap="5px" color="grey.300">
                        <Copy size={16} />
                        <Text fontSize="sm">
                          {shortenWalletAddress(mintAccount) ||
                            "mint token url"}
                        </Text>
                        <Link href={tokenUrl} target="_blank">
                          <SquareArrowOutUpRight size={16} />
                        </Link>
                      </HStack>
                    </>
                  )}
                </VStack>
              </HStack>
              <HStack gap={6}>
                <VStack spacing={0}>
                  {isValidating ? (
                    <SkeletonText
                      w={10}
                      spacing={2}
                      noOfLines={2}
                      skeletonHeight={2}
                    />
                  ) : (
                    <>
                      <Text fontSize="17px" fontWeight="semiBold">
                        ${mcp}
                      </Text>

                      <Text fontSize="sm" color="grey.300">
                        Market cap
                      </Text>
                    </>
                  )}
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
          <TabList
            fontWeight="semiBold"
            fontSize={["md", "17px"]}
            border="none"
          >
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
                <Controller
                  name="targetUSD"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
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
                      type="number"
                      {...field}
                    />
                  )}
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
                <Controller
                  name="targetSol"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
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
                      {...field}
                    />
                  )}
                />
              </InputGroup>

              <VStack gap="10px" mt={["15px", "23px"]} alignItems="flex-start">
                <Text>Deadline</Text>
                <SimpleGrid columns={2} w="100%" gap="10px">
                  <Controller
                    name="expireAt"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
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
                        {...field}
                      />
                    )}
                  />

                  <Controller
                    name="expireTimeZone"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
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
                        {...field}
                      >
                        <option value="Time (GMT)">Time (GMT)</option>
                        <option value="Time (EST)">Time (EST)</option>
                        <option value="Time (MST)">Time (MST)</option>
                      </Select>
                    )}
                  />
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
                  type="submit"
                >
                  Create Market
                </Button>
                <Box mt="9px" fontSize="sm" color="grey.300">
                  By creating this market you agree to the{" "}
                  <Box as="u">Polymeme Terms and Conditions.</Box> You must have
                  at least 0.25 SOL in your wallet to cover market creation
                  fees.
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
                <Controller
                  name="targetUSD"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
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
                      {...field}
                    />
                  )}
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
                <Controller
                  name="targetSol"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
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
                      {...field}
                    />
                  )}
                />
              </InputGroup>
              <VStack gap="10px" mt={["15px", "23px"]} alignItems="flex-start">
                <Text>Deadline</Text>
                <SimpleGrid columns={2} w="100%" gap="10px">
                  <Controller
                    name="expireAt"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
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
                        {...field}
                      />
                    )}
                  />

                  <Controller
                    name="expireTimeZone"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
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
                        {...field}
                      >
                        <option value="Time (GMT)">Time (GMT)</option>
                        <option value="Time (EST)">Time (EST)</option>
                        <option value="Time (MST)">Time (MST)</option>
                      </Select>
                    )}
                  />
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
                  type="submit"
                >
                  Create Market
                </Button>
                <Box mt="9px" fontSize="sm" color="grey.300">
                  By creating this market you agree to the{" "}
                  <Box as="u">Polymeme Terms and Conditions.</Box> You must have
                  at least 0.25 SOL in your wallet to cover market creation
                  fees.
                </Box>
              </VStack>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </VStack>
    </form>
  );
};

export default Init;
