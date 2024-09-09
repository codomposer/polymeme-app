import Link from "next/link";
import numeral from "numeral";
import React, { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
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
import useCustomToast from "@/hooks/useCustomToast";
import {
  addDays,
  addMinutes,
  getMarketPda,
  isObjectEmpty,
  shortenWalletAddress,
  waitForNewMarketWasAdded,
} from "@/lib/utils";
import { createPrediction, initializeVault, updateVault } from "@/lib/methods";
import { fetchTokenDataByAccountAddressAPI } from "@/apis/dexscreener";
import useSolPrice from "@/hooks/useSolPrice";

import "react-datepicker/dist/react-datepicker.css";

interface Props {
  setStatus: (status: string) => void;
  setInfo: (info: Record<string, string>) => void;
}

const Init: React.FC<Props> = ({ setStatus, setInfo }) => {
  const [tabIndex, setTabIndex] = useState(0);
  const { showToast } = useCustomToast();
  const [isValidated, setIsValidated] = useState<boolean>(false);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [tokenInfo, setTokenInfo] = useState<Record<string, string>>({});
  const { solPrice } = useSolPrice();
  // web3 part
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
      queryToken: "",
      targetUSD: 0.0,
      targetSol: 0.0,
      expireAt: addMinutes(new Date(), 15),
      expireTimeZone: "Time (UTC)",
    },
  });

  const maxDate = addDays(new Date(), 90);

  const usdValue = watch("targetUSD");
  const solValue = watch("targetSol");
  const expireAt = watch("expireAt");
  const queryToken = watch("queryToken");

  const onSubmit: SubmitHandler<ICreateMarketInput> = async (data) => {
    if (!program || !vault) {
      showToast("info", {
        title: "Connect your wallet accont",
        description: "",
      });
      return;
    }

    if (!isValidated) {
      showToast("error", {
        title: "Please validate the token to create the market.",
        description: "",
      });
      return;
    }

    if (!solValue) {
      showToast("error", {
        title: "Please input the tarnget sol or usd amount.",
        description: "",
      });
      return;
    }

    if (!expireAt) {
      showToast("error", {
        title: "Please select deadline time.",
        description: "",
      });
      return;
    }

    setStatus("loading");
    const description = `${tokenInfo.name} will reach $${numeral(
      usdValue
    ).format("($0.00 a)")} ${tabIndex === 0 ? "market cap" : "price"}`;

    const marketName = `${new Date().getTime()}`;

    const tx = await createPrediction(
      wallet,
      program,
      marketName,
      description,
      new BN(Math.floor(expireAt.getTime() / 1000)),
      new PublicKey(tokenInfo.address),
      tabIndex === 0 ? 0 : 2,
      new BN(solValue * 1e9),
      new BN(1),
      new BN(100000)
    );

    showToast("info", {
      title: "New market is creating now.",
      description: "It will take some time.",
    });

    const [market] = getMarketPda(marketName);
    const res = await waitForNewMarketWasAdded(market.toString());

    if (tx && res) {
      showToast("success", {
        title: "New market was created.",
        description: "",
      });
      setInfo({
        description,
        marketUrl: market.toString(),
        tx: tx,
      });
      setReload({});
      setStatus("created");
    } else {
      showToast("error", {
        title: "Market creation was failed.",
        description: "",
      });
      setStatus("init");
    }
  };

  const handleValidate = async () => {
    if (!queryToken) {
      showToast("error", {
        title: "Please input the correct token address.",
        description: "",
      });
      return;
    }

    try {
      setIsValidating(true);

      const { pair } = await fetchTokenDataByAccountAddressAPI(queryToken);
      setTokenInfo({
        name: pair.baseToken.name,
        url: pair.url,
        imageUrl: pair.info.imageUrl,
        address: pair.baseToken.address,
        mcp: pair.fdv,
      });
      setIsValidated(true);
    } catch (err) {
      showToast("error", {
        title: "Adress validation was failed.",
        description: "",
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
            {!isObjectEmpty(tokenInfo) && (
              <HStack w="100%" spacing={2} justifyContent="space-between">
                <HStack spacing="10px">
                  {isValidating ? (
                    <SkeletonCircle size="50px" />
                  ) : (
                    <Image
                      src={tokenInfo.imageUrl}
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
                          {tokenInfo.name}
                        </Text>
                        <HStack gap="5px" color="grey.300">
                          <Copy size={16} />
                          <Text fontSize="sm">
                            {shortenWalletAddress(tokenInfo.address) ||
                              "mint token url"}
                          </Text>
                          <Link href={tokenInfo.url || ""} target="_blank">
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
                          ${tokenInfo.mcp}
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
                    onClick={() => setTokenInfo({})}
                  >
                    <X size={20} stroke="#7B8286" />
                  </HStack>
                </HStack>
              </HStack>
            )}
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
                      onChange={(e) => {
                        const value = parseFloat(e.target.value || "0");
                        setValue("targetUSD", value);
                        setValue("targetSol", value / solPrice);
                      }}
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
                      type="number"
                      onChange={(e) => {
                        const value = parseFloat(e.target.value || "0");
                        setValue("targetSol", value);
                        setValue("targetUSD", value * solPrice);
                      }}
                    />
                  )}
                />
              </InputGroup>

              <VStack gap="10px" mt={["15px", "23px"]} alignItems="flex-start">
                <Text>
                  Deadline{" "}
                  <span
                    style={{
                      color: "#7B8286",
                      fontSize: "13px",
                    }}
                  >
                    (in your local time)
                  </span>
                </Text>
                <Controller
                  name="expireAt"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <DatePicker
                      selected={field.value}
                      onChange={field.onChange}
                      showTimeSelect
                      timeFormat="HH:mm"
                      timeIntervals={15}
                      dateFormat="MMMM d, yyyy h:mm aa"
                      minDate={new Date()}
                      maxDate={
                        new Date(new Date().setDate(new Date().getDate() + 90))
                      }
                      customInput={
                        <Input
                          onClick={(e) => e.preventDefault()}
                          value={
                            field.value
                              ? moment(field.value).format(
                                  "MMMM D, YYYY h:mm A"
                                )
                              : ""
                          }
                          readOnly
                          w="100%"
                          placeholder="Select Date & Time"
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
                        />
                      }
                    />
                  )}
                />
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
                <Text>
                  Deadline{" "}
                  <span
                    style={{
                      color: "#7B8286",
                      fontSize: "13px",
                    }}
                  >
                    (in your local time)
                  </span>
                </Text>
                <Controller
                  name="expireAt"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <DatePicker
                      selected={field.value}
                      onChange={field.onChange}
                      showTimeSelect
                      timeFormat="HH:mm"
                      timeIntervals={15}
                      dateFormat="MMMM d, yyyy h:mm aa"
                      minDate={new Date()}
                      maxDate={
                        new Date(new Date().setDate(new Date().getDate() + 90))
                      }
                      customInput={
                        <Input
                          onClick={(e) => e.preventDefault()}
                          value={
                            field.value
                              ? moment(field.value).format(
                                  "MMMM D, YYYY h:mm A"
                                )
                              : ""
                          }
                          readOnly
                          w="100%"
                          placeholder="Select Date & Time"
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
                        />
                      }
                    />
                  )}
                />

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
