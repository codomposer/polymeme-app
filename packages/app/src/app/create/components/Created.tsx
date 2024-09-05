import React from "react";
import { Button, HStack, Image, Text, VStack } from "@chakra-ui/react";
import { Copy, SquareArrowOutUpRight } from "lucide-react";
import { shortenWalletAddress } from "@/lib/utils";
import Link from "next/link";

interface Props {
  info: Record<string, string>;
}

const Created: React.FC<Props> = ({ info }) => {
  return (
    <VStack
      h="430px"
      p={[3, 6]}
      spacing={0}
      rounded="10px"
      border="1px solid"
      alignItems="center"
      borderColor="grey.500"
      justifyContent="center"
    >
      <Image
        src="/assets/thumbup.png"
        alt="thumbup"
        w={12}
        h={12}
        rounded="full"
      />
      <Text mt="10px" fontWeight="semiBold" fontSize="lg">
        Market Created
      </Text>
      <Text mt="5px" color="grey.300" fontSize="sm">
        {info.description}
      </Text>
      <HStack mt="30px" w="100%" justifyContent="space-between">
        <Text color="grey.300">Market URL</Text>
        <Link href={`/market/${info.marketUrl}`}>
          <HStack gap="5px">
            <Text>Open Link</Text>
            <SquareArrowOutUpRight size={16} cursor="pointer" />
          </HStack>
        </Link>
      </HStack>
      <HStack mt={3} w="100%" justifyContent="space-between">
        <Text color="grey.300">Transaction</Text>
        <HStack gap="5px">
          <Copy size={16} cursor="pointer" />
          <Text>
            {shortenWalletAddress(
              "Hv4a1D4q6G7D3G3A6x3v3fKzS4DAH7vT4zRqZaN5t6s7"
            )}
          </Text>
          <Link
            href={`https://explorer.solana.com/tx/${info.tx}?cluster=devnet`}
            target="_blank"
          >
            <SquareArrowOutUpRight size={16} cursor="pointer" />
          </Link>
        </HStack>
      </HStack>
      <Link href={`/market/${info.marketUrl}`}>
        <Button
          w="100%"
          mt="30px"
          bg="blue"
          color="white"
          fontSize="15px"
          size={["md", "lg"]}
          fontWeight="semiBold"
          _hover={{
            opacity: 0.9,
          }}
        >
          View Market
        </Button>
      </Link>
    </VStack>
  );
};

export default Created;
