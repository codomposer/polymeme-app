import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Flex,
  HStack,
  Text,
  Image,
  VStack,
  SimpleGrid,
  Button,
  SkeletonText,
  useToast,
  SkeletonCircle,
} from "@chakra-ui/react";
import numeral from "numeral";
import { Clock5 } from "lucide-react";
import { PieChart, Pie, Cell } from "recharts";
import { fetchTokenDataByMintAddressAPI } from "@/apis/dexscreener";
import { getExpireTime, timeAgoFromTimestamp } from "@/lib/utils";
import useFetchMarkets from "@/hooks/useFetchMarkets";
import useBalance from "@/hooks/useBalance";
import useSolPrice from "@/hooks/useSolPrice";
import useCustomToast from "@/hooks/useCustomToast";

// chart option
const cx = 27;
const cy = 30;
const iR = 28;
const oR = 32;

interface Props {
  data: IMarket;
  innerRef: React.Ref<HTMLDivElement>;
}

const Card: React.FC<Props> = ({ data, innerRef }) => {
  const toast = useToast();
  const [chartData, setChartData] = useState<Record<string, any>[]>([]);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [mcp, setMcp] = useState<number>(0);
  const [volume24, setVolume24] = useState<number>(0);
  const [liquidity, setLiquidity] = useState<number>(0);
  const [reload, setReload] = useState({});
  const {
    loading: marketLoading,
    market,
    markets,
  } = useFetchMarkets(reload, data.name);
  const { solPrice } = useSolPrice();
  const { showToast } = useCustomToast();

  // loading state variable
  const [tokenLoading, setTokenLoading] = useState<boolean>(true);

  const getTokenData = useCallback(async () => {
    try {
      setTokenLoading(true);
      const { pairs } = await fetchTokenDataByMintAddressAPI(
        data.queryTokenMint
      );
      if (!pairs) return;
      setImageUrl(pairs[0].info.imageUrl);
      setMcp(pairs[0].fdv);
      setVolume24(pairs[0].priceChange.h24);
      setLiquidity(pairs[0].liquidity.usd);
    } catch (err) {
      showToast("error", {
        title: "Error occured while fetching token information.",
        description: "",
      });
    } finally {
      setTokenLoading(false);
    }
  }, [data.queryTokenMint, toast]);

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

  const chance = useMemo(() => {
    const totalPrice = yesPrice + noPrice;
    if (!totalPrice) return 0;
    return Math.round((yesPrice / totalPrice) * 100);
  }, [yesPrice, noPrice]);

  useEffect(() => {
    setChartData([
      { value: chance, color: chance > 50 ? "#42A05D" : "#D64B1F" },
      { value: 100 - chance, color: "#7B8286" },
    ]);

    getTokenData();
  }, [chance, data, getTokenData]);

  return (
    <VStack
      w="100%"
      spacing={0}
      bg="grey.900"
      rounded="10px"
      cursor="pointer"
      border="1px solid"
      p={["10px", "15px"]}
      borderColor="grey.500"
      ref={innerRef}
    >
      <Flex w="100%" gap="5px" alignItems="center">
        <HStack gap={["5px", "10px"]} flexGrow={1}>
          {tokenLoading ? (
            <SkeletonCircle minW="50px" h="50px" />
          ) : (
            <Image
              src={`${imageUrl || "/tokens/token-1.png"}`}
              alt="token"
              w="50px"
              h="50px"
              rounded="100%"
            />
          )}
          <Text
            fontWeight="semiBold"
            fontSize="md"
            className="ellipsis-two-lines"
          >
            {data.description}
          </Text>
        </HStack>
        <VStack spacing={0} position="relative">
          <PieChart width={64} height={32}>
            <Pie
              dataKey="value"
              startAngle={180}
              endAngle={0}
              data={chartData}
              cx={cx}
              cy={cy}
              innerRadius={iR}
              outerRadius={oR}
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${data.pda}-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
          <Text
            fontWeight="semiBold"
            fontSize="17px"
            position="absolute"
            top="15px"
          >
            {chance}%
          </Text>
          <Text fontWeight="medium" fontSize="14px" mt="5px" color="grey.300">
            chance
          </Text>
        </VStack>
      </Flex>
      <SimpleGrid mt={[3, 5]} columns={3} w="100%">
        <VStack spacing={0}>
          {tokenLoading ? (
            <SkeletonText
              w={14}
              h="26px"
              spacing={3}
              noOfLines={1}
              display="flex"
              skeletonHeight={2}
              alignItems="center"
            />
          ) : (
            <Text fontWeight="semiBold" fontSize="17px">
              {numeral(mcp).format("($ 0.00 a)")}
            </Text>
          )}

          <Text fontSize="sm" fontWeight="medium" color="grey.300">
            Market cap
          </Text>
        </VStack>
        <VStack spacing={0}>
          {tokenLoading ? (
            <SkeletonText
              w={14}
              h="26px"
              spacing={3}
              noOfLines={1}
              display="flex"
              skeletonHeight={2}
              alignItems="center"
            />
          ) : (
            <Text fontWeight="semiBold" fontSize="17px">
              {numeral((data.pot / 1e9) * solPrice).format("($ 0.00 a)")}
            </Text>
          )}
          <Text fontSize="sm" fontWeight="medium" color="grey.300">
            Pot
          </Text>
        </VStack>
        <VStack spacing={0}>
          {tokenLoading ? (
            <SkeletonText
              w={14}
              h="26px"
              spacing={3}
              noOfLines={1}
              display="flex"
              skeletonHeight={2}
              alignItems="center"
            />
          ) : (
            <Text fontWeight="semiBold" fontSize="17px">
              {numeral(volume24).format("$ 0.00 a")}
            </Text>
          )}
          <Text fontSize="sm" fontWeight="medium" color="grey.300">
            24h Volume
          </Text>
        </VStack>
      </SimpleGrid>
      <SimpleGrid columns={2} w="100%" gap="14px" mt={[3, 5]}>
        <Button
          bg="green"
          color="white"
          fontSize="15px"
          fontWeight="semiBold"
          _hover={{ opacity: "0.9" }}
        >
          Yes&nbsp;
          {marketLoading ? (
            <SkeletonText
              w={20}
              spacing={3}
              noOfLines={1}
              skeletonHeight={2.5}
            />
          ) : (
            <>{numeral(yesPrice / 1e9).format("0.[000000000]")}</>
          )}
        </Button>
        <Button
          bg="red"
          color="white"
          fontSize="15px"
          fontWeight="semiBold"
          _hover={{ opacity: "0.9" }}
        >
          No &nbsp;
          {marketLoading ? (
            <SkeletonText
              w={20}
              spacing={3}
              noOfLines={1}
              skeletonHeight={2.5}
            />
          ) : (
            <>{numeral(noPrice / 1e9).format("0.[000000000]")}</>
          )}
        </Button>
      </SimpleGrid>
      <HStack
        w="100%"
        mt={[3, 5]}
        fontSize="15px"
        color="grey.300"
        fontWeight="normal"
        justifyContent="space-between"
      >
        <Text>{timeAgoFromTimestamp(data.createdAt)}</Text>
        <HStack spacing="5px">
          <Text>{getExpireTime(data.expiresAt)}</Text>
          <Clock5 size={16} />
        </HStack>
      </HStack>
    </VStack>
  );
};

export default Card;
