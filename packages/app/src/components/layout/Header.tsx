"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Divider,
  Flex,
  HStack,
  Image,
  Text,
  useMediaQuery,
  VStack,
} from "@chakra-ui/react";
import { Menu, SquarePen } from "lucide-react";
import Container from "../Container";
import Wallets from "../wallet/Wallets";

const Header = () => {
  const [isLargerThan1024] = useMediaQuery("(min-width: 1024px)");
  const [toggle, setToggle] = useState<boolean>(false);
  const handleToggle = () => setToggle((prev) => !prev);

  useEffect(() => {
    if (isLargerThan1024) {
      setToggle(false);
    }
  }, [isLargerThan1024]);

  return (
    <>
      <Box
        borderBottom="1px solid"
        borderBottomColor="grey.500"
        position="fixed"
        top={0}
        zIndex={10}
        boxShadow="2xl"
        w="100%"
        bg="#1c26317a"
        backdropFilter="blur(20px)"
      >
        <Container>
          <Flex
            height="80px"
            justifyContent="space-between"
            alignItems="center"
            maxWidth="1380px"
            mx="auto"
          >
            <Link href="/">
              <Image src="/icons/logo.png" alt="logo" w={160} h="36px" />
            </Link>
            <HStack spacing={5} display={{ base: "none", lg: "flex" }}>
              <HStack spacing={0}>
                <VStack w={90} spacing={0}>
                  <Text fontSize="md" fontWeight="semiBold">
                    $1.2m
                  </Text>
                  <Text fontSize="sm" fontWeight="medium" color="grey.300">
                    Open Bets
                  </Text>
                </VStack>
                <VStack w={90} spacing={0}>
                  <Text fontSize="md" fontWeight="semiBold">
                    1,282
                  </Text>
                  <Text fontSize="sm" fontWeight="medium" color="grey.300">
                    Markets
                  </Text>
                </VStack>
                <VStack w={90} spacing={0}>
                  <Text fontSize="md" fontWeight="semiBold">
                    $13.4m
                  </Text>
                  <Text fontSize="sm" fontWeight="medium" color="grey.300">
                    24h Volume
                  </Text>
                </VStack>
              </HStack>
              <Divider w="1px" h="38px" bg="grey.500" border="none" />
              <HStack gap={15}>
                <Link href="/create">
                  <Button
                    gap="5px"
                    bg="blue"
                    color="white"
                    _hover={{ opacity: "0.9" }}
                    h="39px"
                  >
                    <SquarePen size={18} />
                    <Text fontSize="15px" fontWeight="semiBold">
                      Create
                    </Text>
                  </Button>
                </Link>
                <Wallets />
              </HStack>
            </HStack>
            <Box
              cursor="pointer"
              display={{ base: "block", lg: "none" }}
              onClick={handleToggle}
            >
              <Menu size={30} />
            </Box>
          </Flex>
        </Container>
      </Box>

      {toggle && (
        <VStack
          w="100vw"
          h="100vh"
          inset={0}
          pt="20px"
          top="80px"
          zIndex={10}
          bg="#1c2631e3"
          position="fixed"
          backdropFilter="blur(20px)"
        >
          <HStack w="340px" spacing={0} justifyContent="space-between">
            <VStack w={90} spacing={0}>
              <Text fontSize="md" fontWeight="semiBold">
                $1.2m
              </Text>
              <Text fontSize="sm" fontWeight="medium" color="grey.300">
                Open Bets
              </Text>
            </VStack>
            <VStack w={90} spacing={0}>
              <Text fontSize="md" fontWeight="semiBold">
                1,282
              </Text>
              <Text fontSize="sm" fontWeight="medium" color="grey.300">
                Markets
              </Text>
            </VStack>
            <VStack w={90} spacing={0}>
              <Text fontSize="md" fontWeight="semiBold">
                $13.4m
              </Text>
              <Text fontSize="sm" fontWeight="medium" color="grey.300">
                24h Volume
              </Text>
            </VStack>
          </HStack>
          <VStack gap={15} mt="30px">
            <Link href="/create">
              <Button
                w="340px"
                gap="5px"
                bg="blue"
                color="white"
                _hover={{ opacity: "0.9" }}
                h="39px"
              >
                <SquarePen size={18} />
                <Text fontSize="15px" fontWeight="semiBold">
                  Create
                </Text>
              </Button>
            </Link>
            <Wallets />
          </VStack>
        </VStack>
      )}
    </>
  );
};

export default Header;
