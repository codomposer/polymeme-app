import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Image,
  HStack,
  VStack,
  Text,
  Button,
  SimpleGrid,
  useToast,
  SkeletonCircle,
  SkeletonText,
  Skeleton,
} from "@chakra-ui/react";
import { Clock5, Copy, Globe, SquareArrowOutUpRight } from "lucide-react";
import { getMarketAPI } from "@/apis/market";
import { fetchTokenDataByMintAddressAPI } from "@/apis/dexscreener";
import {
  delay,
  formatLocalTimeFromTimestamp,
  getPassedHoursFromTimestamp,
  shortenWalletAddress,
} from "@/lib/utils";
import useBalance from "@/hooks/useBalance";
import useFetchMarkets from "@/hooks/useFetchMarkets";
import TradingView from "@/components/tradingView/TradingView";
import Link from "next/link";
import useSolPrice from "@/hooks/useSolPrice";
import numeral from "numeral";
import Chart from "@/components/chart/Chart";

interface Props {
  data: IMarket | undefined;
  reload: {};
  setReload: ({}) => void;
}

const Detail: React.FC<Props> = ({ data, reload, setReload }) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [image, setImage] = useState<string>("");
  const [mcp, setMcp] = useState<string>("");
  const [volume24, setVolume24] = useState<number>(0);
  const [txns, setTxns] = useState<number>(0);
  const [change, setChange] = useState<number>(0);
  const [siteLink, setSiteLink] = useState<string>("");
  const [twitterLink, setTwitterLink] = useState<string>("");
  const [telegramLink, setTelegramLink] = useState<string>("");
  const { market, markets } = useFetchMarkets(reload, data?.name || "");
  const { yesBalance, noBalance } = useBalance({ market });
  const { solPrice } = useSolPrice();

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

  const { yesProbability, noProbability } = useMemo(() => {
    if (!yesPrice && !noPrice) {
      return { yesProbability: 0, noProbability: 0 };
    }

    const yesProbability = Math.round((yesPrice * 100) / (yesPrice + noPrice));
    const noProbability = 100 - yesProbability;

    return { yesProbability, noProbability };
  }, [yesPrice, noPrice]);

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

  const getMarket = useCallback(async () => {
    try {
      const { pairs } = await fetchTokenDataByMintAddressAPI(
        data?.queryTokenMint || ""
      );
      if (!pairs) return;
      setImage(pairs[0].info.imageUrl);
      setMcp(pairs[0].fdv);
      setVolume24(pairs[0].priceChange.h24);
      setTxns(pairs[0].txns.h24.buys + pairs[0].txns.h24.sells);
      setChange(pairs[0].priceChange.h24);
      setSiteLink(pairs[0].info.websites[0].url || "");
      setTwitterLink(pairs[0].info.socials[0].url || "");
      setTelegramLink(pairs[0].info.socials[1].url || "");
    } catch (err) {
      console.log("Error occured while fetching token information.");
    } finally {
      await delay(500);
      setIsLoading(false);
    }
  }, [data?.queryTokenMint]);

  useEffect(() => {
    getMarket();
  }, [getMarket]);

  return (
    <VStack w="100%" spacing={0} alignItems="flex-start">
      <Text fontWeight="semiBold" fontSize="xl" display={["block", "none"]}>
        {data?.description}
      </Text>
      <HStack w="100%" justifyContent="space-between">
        <HStack w="100%" gap="20px">
          {isLoading ? (
            <SkeletonCircle size="70" />
          ) : (
            <Image
              src={`${image || "/tokens/token-1.png"}`}
              w="70px"
              h="70px"
              rounded="full"
              alt="token"
            />
          )}
          <VStack gap={3} alignItems="flex-start" display={["none", "flex"]}>
            <HStack gap={[0, 6]}>
              {isLoading ? (
                <HStack alignItems="center">
                  <Text>$&nbsp;</Text>
                  <SkeletonText width={14} noOfLines={1} skeletonHeight="2" />
                </HStack>
              ) : (
                <Text>
                  ${" "}
                  {numeral(((data?.pot || 0) * solPrice) / 1e9).format(
                    "0,0.000"
                  )}{" "}
                  Pot
                </Text>
              )}
              <HStack gap="5px" color="grey.300">
                <Clock5 size={16} />
                {isLoading ? (
                  <SkeletonText
                    width="130px"
                    noOfLines={1}
                    skeletonHeight="2"
                  />
                ) : (
                  <Text>
                    {formatLocalTimeFromTimestamp(data?.createdAt || 0)}
                  </Text>
                )}
              </HStack>
              <HStack gap="5px" color="grey.300">
                <Copy size={16} />
                {isLoading ? (
                  <SkeletonText width="75px" noOfLines={1} skeletonHeight="2" />
                ) : (
                  <Text>
                    {shortenWalletAddress(data?.queryTokenMint as string)}
                  </Text>
                )}
                <SquareArrowOutUpRight size={16} />
              </HStack>
              <HStack gap={3} color="grey.300">
                <Link href={siteLink} target="_blank">
                  <Globe size={18} cursor="pointer" />
                </Link>
                <Link href={twitterLink} target="_blank">
                  <Image
                    src="/icons/twitter.svg"
                    alt="twitter"
                    w="16px"
                    h="16px"
                    cursor="pointer"
                    _hover={{
                      opacity: 0.9,
                    }}
                  />
                </Link>
                <Link href={telegramLink} target="_blank">
                  <Image
                    src="/icons/telegram.svg"
                    alt="telegram"
                    w="18px"
                    h="18px"
                    cursor="pointer"
                    _hover={{
                      opacity: 0.9,
                    }}
                  />
                </Link>
              </HStack>
            </HStack>
            {isLoading ? (
              <Skeleton>
                <Text w="350px" fontWeight="semiBold" fontSize="2xl">
                  Test description
                </Text>
              </Skeleton>
            ) : (
              <Text fontWeight="semiBold" fontSize="2xl">
                {data?.description}
              </Text>
            )}
          </VStack>

          <VStack w="100%" gap={2} display={["flex", "none"]}>
            <HStack w="100%" justifyContent="space-between">
              {isLoading ? (
                <HStack alignItems="center">
                  <Text>$&nbsp;</Text>
                  <SkeletonText width={14} noOfLines={1} skeletonHeight="2" />
                </HStack>
              ) : (
                <Text>
                  ${" "}
                  {numeral(((data?.pot || 0) * solPrice) / 1e9).format(
                    "0,0.000"
                  )}{" "}
                  Pot
                </Text>
              )}
              <HStack gap="5px" color="grey.300">
                <Clock5 size={16} />
                {isLoading ? (
                  <SkeletonText
                    width="130px"
                    noOfLines={1}
                    skeletonHeight="2"
                  />
                ) : (
                  <Text>
                    {formatLocalTimeFromTimestamp(data?.createdAt || 0)}
                  </Text>
                )}
              </HStack>
            </HStack>
            <HStack w="100%" justifyContent="space-between">
              <HStack gap="5px" color="grey.300">
                <Copy size={16} />
                {isLoading ? (
                  <SkeletonText width="75px" noOfLines={1} skeletonHeight="2" />
                ) : (
                  <Text>
                    {shortenWalletAddress(data?.queryTokenMint as string)}
                  </Text>
                )}
                <SquareArrowOutUpRight size={16} />
              </HStack>
              <HStack gap={3} color="grey.300">
                <Link href={siteLink} target="_blank">
                  <Globe size={18} cursor="pointer" />
                </Link>
                <Link href={twitterLink} target="_blank">
                  <Image
                    src="/icons/twitter.svg"
                    alt="twitter"
                    w="16px"
                    h="16px"
                    cursor="pointer"
                    _hover={{
                      opacity: 0.9,
                    }}
                  />
                </Link>
                <Link href={telegramLink} target="_blank">
                  <Image
                    src="/icons/telegram.svg"
                    alt="telegram"
                    w="18px"
                    h="18px"
                    cursor="pointer"
                    _hover={{
                      opacity: 0.9,
                    }}
                  />
                </Link>
              </HStack>
            </HStack>
          </VStack>
        </HStack>

        {!isResolved ? (
          <Button
            h="35px"
            minW="75px"
            color="blue"
            variant="outline"
            borderColor="blue"
            border="1px solid"
            alignSelf="flex-start"
            display={["none", "block"]}
            _hover={{
              opacity: 0.9,
            }}
          >
            <Text>Open</Text>
          </Button>
        ) : (
          <Button
            h="35px"
            minW="90px"
            color="grey.300"
            variant="outline"
            borderColor="grey.300"
            border="1px solid"
            alignSelf="flex-start"
            display={["none", "block"]}
            _hover={{
              opacity: 0.9,
            }}
          >
            Closed
          </Button>
        )}
      </HStack>

      <Button
        h="35px"
        w="100%"
        mt="10px"
        color="blue"
        variant="outline"
        borderColor="blue"
        border="1px solid"
        alignSelf="flex-start"
        display={["block", "none"]}
        _hover={{
          opacity: 0.9,
        }}
      >
        Open
      </Button>

      <SimpleGrid
        w="100%"
        mt="34px"
        gap="5px"
        columns={5}
        flexWrap="wrap"
        display={["none", "flex"]}
        alignItems="flex-end"
        justifyContent="space-between"
      >
        <VStack gap="2px" alignItems="flex-start">
          {!market?.yesTokenSupply ? (
            <HStack alignItems="center" h="36px">
              <SkeletonText width="50px" noOfLines={1} skeletonHeight="2" />
            </HStack>
          ) : (
            <Text fontWeight="semiBold" fontSize="2xl">
              {yesProbability} %
            </Text>
          )}
          <HStack gap="2px">
            <Text color="green">Yes</Text>
            {!yesPrice ? (
              <SkeletonText
                width="50px"
                marginLeft="4px"
                noOfLines={1}
                skeletonHeight="2"
              />
            ) : (
              <Text color="grey.300">
                ({numeral((yesPrice * solPrice) / 1e9).format("($0.0000)")})
              </Text>
            )}
          </HStack>
        </VStack>
        <VStack gap="2px" alignItems="flex-start">
          {!noProbability ? (
            <HStack alignItems="center" h="36px">
              <SkeletonText width="50px" noOfLines={1} skeletonHeight="2" />
            </HStack>
          ) : (
            <Text fontWeight="semiBold" fontSize="2xl">
              {noProbability} %
            </Text>
          )}
          <HStack gap="2px">
            <Text color="green">No </Text>
            {!noPrice ? (
              <SkeletonText
                width="50px"
                marginLeft="4px"
                noOfLines={1}
                skeletonHeight="2"
              />
            ) : (
              <Text color="grey.300">
                ({numeral((noPrice * solPrice) / 1e9).format("($0.0000)")})
              </Text>
            )}
          </HStack>
        </VStack>
        <VStack gap="2px" alignItems="flex-start">
          {!market?.noTokenSupply ? (
            <HStack alignItems="center" h="36px">
              <SkeletonText width="50px" noOfLines={1} skeletonHeight="2" />
            </HStack>
          ) : (
            <Text fontWeight="semiBold" fontSize="2xl">
              {numeral(mcp).format("$0.00a")}
            </Text>
          )}

          <HStack gap="2px">
            <Text color="grey.300">Market Cap </Text>
            {/* {change < 0 ? (
              <Text color="red">({change}%)</Text>
            ) : (
              <Text color="green">(+{change}%)</Text>
            )} */}
          </HStack>
        </VStack>
        <VStack alignItems="flex-start">
          <HStack w="100%" gap="23px" justifyContent="space-between">
            <Text color="grey.300">24h Vol </Text>
            <Text fontSize="md" fontWeight="semiBold" whiteSpace="nowrap">
              {numeral(volume24).format("$0.00a")}
            </Text>
          </HStack>
          <HStack w="100%" gap="23px" justifyContent="space-between">
            <Text color="grey.300">Holders </Text>
            <Text fontSize="md" fontWeight="semiBold">
              {data?.holders}
            </Text>
          </HStack>
        </VStack>
        <VStack alignItems="flex-start">
          <HStack w="100%" gap="23px" justifyContent="space-between">
            <Text color="grey.300">TXNs </Text>
            <Text fontSize="md" fontWeight="semiBold">
              {numeral(txns).format("0,0")}
            </Text>
          </HStack>
          <HStack w="100%" gap="23px" justifyContent="space-between">
            <Text color="grey.300">Age </Text>
            <Text fontSize="md" fontWeight="semiBold">
              {numeral(
                getPassedHoursFromTimestamp(data?.createdAt || 0)
              ).format("0,0")}{" "}
              h
            </Text>
          </HStack>
        </VStack>
      </SimpleGrid>

      <VStack
        w="100%"
        mt="10px"
        flexWrap="wrap"
        display={["flex", "none"]}
        justifyContent="flex-start"
      >
        <HStack w="100%" gap="5px" justifyContent="space-between">
          <VStack gap="2px" alignItems="flex-start">
            {!market?.yesTokenSupply ? (
              <HStack alignItems="center" h="30px">
                <SkeletonText width="50px" noOfLines={1} skeletonHeight="2" />
              </HStack>
            ) : (
              <Text fontWeight="semiBold" fontSize="xl">
                {yesProbability} %
              </Text>
            )}
            <HStack gap={0}>
              <Text color="green" fontSize="sm">
                Yes
              </Text>
              {!yesPrice ? (
                <SkeletonText
                  width="50px"
                  marginLeft="4px"
                  noOfLines={1}
                  skeletonHeight="2"
                />
              ) : (
                <Text color="grey.300" fontSize="sm">
                  ({numeral((yesPrice * solPrice) / 1e9).format("($0.0000)")})
                </Text>
              )}
            </HStack>
          </VStack>
          <VStack gap="2px" alignItems="flex-start">
            {!noProbability ? (
              <HStack alignItems="center" h="30px">
                <SkeletonText width="50px" noOfLines={1} skeletonHeight="2" />
              </HStack>
            ) : (
              <Text fontWeight="semiBold" fontSize="xl">
                {noProbability} %
              </Text>
            )}
            <HStack gap={0}>
              <Text color="green" fontSize="sm">
                No
              </Text>
              {!noPrice ? (
                <SkeletonText
                  width="50px"
                  marginLeft="4px"
                  noOfLines={1}
                  skeletonHeight="2"
                />
              ) : (
                <Text color="grey.300" fontSize="sm">
                  ({numeral((noPrice * solPrice) / 1e9).format("($0.0000)")})
                </Text>
              )}
            </HStack>
          </VStack>
          <VStack gap="2px" alignItems="flex-start">
            {!market?.noTokenSupply ? (
              <HStack alignItems="center" h="30px">
                <SkeletonText width="50px" noOfLines={1} skeletonHeight="2" />
              </HStack>
            ) : (
              <Text fontWeight="semiBold" fontSize="xl">
                {numeral(mcp).format("$0.00a")}
              </Text>
            )}
            <HStack gap={0}>
              <Text color="grey.300" fontSize="sm">
                Market Cap{" "}
              </Text>
              {/* {change < 0 ? (
                <Text color="red" fontSize="sm">
                  ({change}%)
                </Text>
              ) : (
                <Text color="green" fontSize="sm">
                  (+{change}%)
                </Text>
              )} */}
            </HStack>
          </VStack>
        </HStack>

        <HStack w="100%" alignItems="flex-start" justifyContent="space-between">
          <VStack
            w="100%"
            gap="2px"
            alignItems="flex-start"
            justifyContent="space-between"
          >
            <Text color="grey.300">24h Vol </Text>
            <Text fontSize="md" fontWeight="semiBold">
              $ {volume24}
            </Text>
          </VStack>
          <VStack
            w="100%"
            gap="2px"
            alignItems="flex-start"
            justifyContent="space-between"
          >
            <Text color="grey.300">Holders </Text>
            <Text fontSize="md" fontWeight="semiBold">
              {data?.holders}
            </Text>
          </VStack>
          <VStack
            w="100%"
            gap="2px"
            alignItems="flex-start"
            justifyContent="space-between"
          >
            <Text color="grey.300">TXNs </Text>
            <Text fontSize="md" fontWeight="semiBold">
              {txns.toLocaleString()}
            </Text>
          </VStack>
          <VStack
            w="100%"
            gap="2px"
            alignItems="flex-start"
            justifyContent="space-between"
          >
            <Text color="grey.300">Age </Text>
            <Text fontSize="md" fontWeight="semiBold">
              {getPassedHoursFromTimestamp(data?.createdAt || 0)} h
            </Text>
          </VStack>
        </HStack>
      </VStack>

      <Text
        w="100%"
        color="grey.300"
        mt={["10px", "30px"]}
        alignItems="flex-start"
      >
        <span>Condition: If this token hits</span>
        <span style={{ color: "#2D91CD" }}>
          {numeral((data?.target || 0) * 135).format("$0.00a")} market cap
        </span>
        <span> before</span>
        <span style={{ color: "#2D91CD" }}>
          {" "}
          {formatLocalTimeFromTimestamp(data?.expiresAt || 0)}
        </span>
        <span> the market will pay to</span>
        <span style={{ color: "#2A9F63" }}> Yes</span>
      </Text>

      <HStack
        w="100%"
        h="550px"
        maxH="550px"
        bg="#161921"
        rounded="10px"
        overflow="hidden"
        border="1px solid"
        mt={["10px", "30px"]}
        borderColor="grey.500"
      >
        {/* <TradingView symbol="Ape" tokenId="asQCkxtEqD1ExdDTA18xWBe7B3W3YeKgaqXjzuJNe26" /> */}
        <Chart
          marketId={data?.pda || ""}
          yesTokenMint={market?.yesTokenMint.toString() || ""}
          noTokenMint={market?.noTokenMint.toString() || ""}
        />
      </HStack>
    </VStack>
  );
};

export default Detail;
