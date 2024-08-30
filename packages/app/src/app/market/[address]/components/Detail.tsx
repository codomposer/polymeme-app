import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Image, HStack, VStack, Text, Button } from "@chakra-ui/react";
import {
  Clock5,
  Copy,
  Download,
  Globe,
  SquareArrowOutUpRight,
} from "lucide-react";
import { shortenWalletAddress } from "@/lib/utils";
import TVChartContainer from "@/components/tvChartContainer/TVChartContainer";
import { markets } from "@/mockup";

const Detail = () => {
  const params: any = useParams();

  const [info, setInfo] = useState<IMarket | undefined>();

  useEffect(() => {
    const info = markets.find(
      (item: IMarket) => item.address === params.address
    );
    setInfo(info);
  }, [params]);

  return (
    <VStack w="100%" spacing={0}>
      <HStack w="100%" justifyContent="space-between">
        <HStack gap="20px">
          <Image
            src={`/tokens/${info?.image}`}
            w="70px"
            h="70px"
            rounded="full"
            alt="token"
          />
          <VStack gap={3} alignItems="flex-start">
            <HStack gap={6}>
              <Text>{info?.pot} Pot</Text>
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
              {info?.title}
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
            {info?.marketCap}
          </Text>
          <HStack gap="2px">
            <Text color="grey.300">Market Cap </Text>
            <Text color="green">(+14.2%)</Text>
          </HStack>
        </VStack>
        <VStack w="130px" alignItems="flex-start">
          <HStack w="100%" gap="23px" justifyContent="space-between">
            <Text color="grey.300">24h Vol </Text>
            <Text fontSize="md" fontWeight="semiBold">
              {info?.volume}
            </Text>
          </HStack>
          <HStack w="100%" gap="23px" justifyContent="space-between">
            <Text color="grey.300">Holders </Text>
            <Text fontSize="md" fontWeight="semiBold">
              256
            </Text>
          </HStack>
        </VStack>
        <VStack w="130px" alignItems="flex-start">
          <HStack w="100%" gap="23px" justifyContent="space-between">
            <Text color="grey.300">TXNs </Text>
            <Text fontSize="md" fontWeight="semiBold">
              1,462
            </Text>
          </HStack>
          <HStack w="100%" gap="23px" justifyContent="space-between">
            <Text color="grey.300">Age </Text>
            <Text fontSize="md" fontWeight="semiBold">
              6h
            </Text>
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
  );
};

export default Detail;
