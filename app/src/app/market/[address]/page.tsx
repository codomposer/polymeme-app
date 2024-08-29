"use client";

import React from "react";
import { useParams } from "next/navigation";
import {
  Box,
  Image,
  HStack,
  VStack,
  Text,
  Button,
  SimpleGrid,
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
import TradingViewWidget from "@/components/tradingView/TradingViewWidget";

const Market = () => {
  const params: any = useParams();

  return (
    <HStack w="100%" gap="30px">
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

        <HStack w="100%" mt="30px">
          <TradingViewWidget />
        </HStack>
      </VStack>
      <VStack
        py={6}
        w="400px"
        px="21px"
        rounded="10px"
        border="1px solid"
        borderColor="grey.500"
      >
        <SimpleGrid columns={2} w="100%" gap="15px">
          <Button
            size="lg"
            bg="green"
            color="white"
            fontSize="15px"
            fontWeight="semiBold"
            _hover={{ opacity: "0.9" }}
          >
            Yes 0.000124
          </Button>
          <Button
            bg="grey.900"
            size="lg"
            color="white"
            fontSize="15px"
            border="1px solid"
            fontWeight="semiBold"
            borderColor="grey.500"
            _hover={{ opacity: "0.9" }}
          >
            No 0.00006
          </Button>
        </SimpleGrid>
        <HStack w="100%" mt={5} justifyContent="space-between">
          <HStack fontWeight="semiBold">
            <Text color="grey.300">Progress: </Text>
            <Text color="blue">14.2%</Text>
          </HStack>
          <HStack color="grey.300" fontWeight="semiBold" gap={1}>
            <CircleHelp size={14} />
            <Text>What’s this?</Text>
          </HStack>
        </HStack>
      </VStack>
    </HStack>
  );
};

export default Market;
