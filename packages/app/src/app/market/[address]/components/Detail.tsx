import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  Image,
  HStack,
  VStack,
  Text,
  Button,
  Box,
  SimpleGrid,
} from "@chakra-ui/react";
import {
  Clock5,
  Copy,
  Download,
  Globe,
  SquareArrowOutUpRight,
} from "lucide-react";
import { shortenWalletAddress } from "@/lib/utils";
import TVChartContainer from "@/components/tvChartContainer/TVChartContainer";

const Detail = () => {
  const params: any = useParams();
  const [image, setImage] = useState<string>("");
  const [title, setTitle] = useState<string>("");

  const [info, setInfo] = useState<IMarket | undefined>();

  useEffect(() => {
    console.log("params.address", params.address);
    setInfo(undefined);
  }, [params]);

  return (
    <VStack w="100%" spacing={0} alignItems="flex-start">
      <Text fontWeight="semiBold" fontSize="xl" display={["block", "none"]}>
        {title}
      </Text>
      <HStack w="100%" justifyContent="space-between">
        <HStack w="100%" gap="20px">
          <Image
            src={`/tokens/${image}`}
            w="70px"
            h="70px"
            rounded="full"
            alt="token"
          />
          <VStack gap={3} alignItems="flex-start" display={["none", "flex"]}>
            <HStack gap={[0, 6]}>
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
              {title}
            </Text>
          </VStack>

          <VStack w="100%" gap={2} display={["flex", "none"]}>
            <HStack w="100%" justifyContent="space-between">
              <Text>{info?.pot} Pot</Text>
              <HStack gap="5px" color="grey.300">
                <Clock5 size={16} />
                <Text>14 Aug, 23:59</Text>
              </HStack>
            </HStack>
            <HStack w="100%" justifyContent="space-between">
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
          </VStack>
        </HStack>

        <Button
          h="35px"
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
          Open
        </Button>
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

      <HStack
        w="100%"
        mt="34px"
        gap="5px"
        flexWrap="wrap"
        display={["none", "flex"]}
        justifyContent="space-between"
      >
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

      <VStack
        w="100%"
        mt="10px"
        flexWrap="wrap"
        display={["flex", "none"]}
        justifyContent="flex-start"
      >
        <HStack w="100%" gap="5px" justifyContent="space-between">
          <VStack gap="2px" alignItems="flex-start">
            <Text fontWeight="semiBold" fontSize="xl">
              62%
            </Text>
            <HStack gap={0}>
              <Text color="green" fontSize="sm">
                Yes
              </Text>
              <Text color="grey.300" fontSize="sm">
                ($17,242.22)
              </Text>
            </HStack>
          </VStack>
          <VStack gap="2px" alignItems="flex-start">
            <Text fontWeight="semiBold" fontSize="xl">
              38%
            </Text>
            <HStack gap={0}>
              <Text color="green" fontSize="sm">
                No{" "}
              </Text>
              <Text color="grey.300" fontSize="sm">
                ($6,322.05)
              </Text>
            </HStack>
          </VStack>
          <VStack gap="2px" alignItems="flex-start">
            <Text fontWeight="semiBold" fontSize="xl">
              {info?.marketCap}
            </Text>
            <HStack gap={0}>
              <Text color="grey.300" fontSize="sm">
                Market Cap{" "}
              </Text>
              <Text color="green" fontSize="sm">
                (+14.2%)
              </Text>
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
              {info?.volume}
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
              256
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
              1,462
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
              6h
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
        <span style={{ color: "#2D91CD" }}> $10m market cap</span>
        <span> before</span>
        <span style={{ color: "#2D91CD" }}> 14 Aug 2024, 23:59 (UTC)</span>
        <span> the market will pay to</span>
        <span style={{ color: "#2A9F63" }}> Yes</span>
      </Text>

      <HStack
        w="100%"
        h="550px"
        maxH="550px"
        rounded="10px"
        overflow="hidden"
        border="1px solid"
        mt={["10px", "30px"]}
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
