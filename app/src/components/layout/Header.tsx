"use client";

import Link from "next/link";
import React, { useState } from "react";
import {
  Box,
  Button,
  Divider,
  Flex,
  HStack,
  Image,
  Input,
  Text,
  useOutsideClick,
  VStack,
} from "@chakra-ui/react";
import { Check, ChevronDown, Download, SquarePen } from "lucide-react";
import { shortenWalletAddress } from "@/lib/utils";
import Container from "../Container";

const Header = () => {
  const [toogle, setToggle] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userName, setUserName] = useState<string>(
    shortenWalletAddress("Hv4a1D4q6G7D3G3A6x3v3fKzS4DAH7vT4zRqZaN5t6s7")
  );
  const [userNameChange, setUserNameChange] = useState<boolean>(false);

  const ref: any = React.useRef();

  const userNameChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserNameChange(true);
    setUserName(e.target.value);
  };

  useOutsideClick({
    ref: ref,
    handler: () => setIsModalOpen(false),
  });

  return (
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
          <HStack spacing={5}>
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
            <Divider w="1px" h="38px" bg="grey.500" />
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
              {!toogle ? (
                <Button
                  gap="5px"
                  bg="black"
                  color="white"
                  borderWidth="1px"
                  borderColor="grey.500"
                  h="39px"
                  _hover={{
                    opacity: "0.9",
                  }}
                  onClick={() => setToggle(true)}
                >
                  <Text fontSize="15px" fontWeight="semiBold">
                    Connect Wallet
                  </Text>
                </Button>
              ) : (
                <>
                  <Button
                    gap="5px"
                    bg="black"
                    color="white"
                    borderWidth="1px"
                    borderColor="grey.500"
                    h="39px"
                    _hover={{
                      opacity: "0.9",
                    }}
                  >
                    <Download size={18} />
                    <Text fontSize="15px" fontWeight="semiBold">
                      Claim
                    </Text>
                  </Button>
                  <Box position="relative">
                    <Button
                      gap="5px"
                      bg="grey.800"
                      color="white"
                      _hover={{ opacity: "0.9" }}
                      onClick={() => setIsModalOpen(true)}
                    >
                      <Box bg="green" w={2} h={2} rounded="full"></Box>
                      <Text fontSize="15px" fontWeight="semiBold">
                        Hv4a..3AA9
                      </Text>
                      <ChevronDown size={18} />
                    </Button>
                    {isModalOpen && (
                      <VStack
                        spacing={0}
                        p={6}
                        bg="black"
                        boxShadow="xl"
                        rounded="10px"
                        border="1px solid"
                        borderColor="grey.500"
                        position="absolute"
                        top="48px"
                        right="0px"
                        width="360px"
                        ref={ref}
                      >
                        <HStack spacing="10px" position="relative">
                          <Image
                            src="/icons/logo-sm.png"
                            alt="polymeme"
                            rounded="full"
                            w={12}
                            h={12}
                          />
                          <Input
                            placeholder="Wallet address"
                            border="1px solid"
                            borderColor="grey.500"
                            height="48px"
                            _focus={{
                              borderColor: "grey.300",
                            }}
                            _hover={{
                              borderColor: "grey.400",
                            }}
                            fontSize="15px"
                            onChange={userNameChangeHandler}
                            value={userName}
                          />
                          {userNameChange && (
                            <Flex
                              w={8}
                              h={8}
                              bg="green"
                              position="absolute"
                              top="8px"
                              right="5px"
                              rounded="6px"
                              cursor="pointer"
                              alignItems="center"
                              justifyContent="center"
                              _hover={{
                                opacity: 0.9,
                              }}
                            >
                              <Check size={18} />
                            </Flex>
                          )}
                        </HStack>
                        <HStack mt={6} justifyContent="space-between" w="100%">
                          <Text color="grey.300">Connected Wallet</Text>
                          <Text>
                            {shortenWalletAddress(
                              "Hv4a1D4q6G7D3G3A6x3v3fKzS4DAH7vT4zRqZaN5t6s7"
                            )}
                          </Text>
                        </HStack>
                        <HStack
                          mt="15px"
                          justifyContent="space-between"
                          w="100%"
                        >
                          <Text color="grey.300" decoration="underline">
                            PolyPoints
                          </Text>
                          <Text>53</Text>
                        </HStack>
                        <Button
                          w="100%"
                          mt={6}
                          color="white"
                          bg="grey.900"
                          fontWeight="semiBold"
                          border="1px solid"
                          borderColor="grey.600"
                          _hover={{
                            opacity: 0.9,
                          }}
                        >
                          Disconnect Wallet
                        </Button>
                      </VStack>
                    )}
                  </Box>
                </>
              )}
            </HStack>
          </HStack>
        </Flex>
      </Container>
    </Box>
  );
};

export default Header;
