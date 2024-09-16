"use client";
import Link from "next/link";

import {
  VStack,
  Button,
  Image,
  Text,
  useOutsideClick,
  Box,
  HStack,
  Flex,
  Input,
} from "@chakra-ui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { Check, ChevronDown, Download, SquarePen } from "lucide-react";
import { shortenWalletAddress } from "@/lib/utils";
import { getProfileAPI } from "@/apis/profile";
import useCustomToast from "@/hooks/useCustomToast";
import { createOrUpdateProfile } from "@/services/profile";

const Wallets = () => {
  const {
    wallet,
    publicKey,
    connect,
    disconnect,
    connecting,
    connected,
    autoConnect,
  } = useWallet();
  const { setVisible } = useWalletModal();

  const [profile, setProfile] = useState<IProfile | null>(null);
  const { showToast } = useCustomToast();
  const [isClient, setIsClient] = useState(false);
  const [preview, setPreview] = useState<any>();
  const [image, setImage] = useState<File>();
  const [imgUrl, setImgUrl] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userName, setUserName] = useState<string>("");
  const [userInfoChange, setUserInfoChange] = useState<boolean>(false);

  const ref: any = useRef();

  const getProfileInfo = async (address: string) => {
    const profile = await getProfileAPI(address);
    console.log("profile", profile);
    setProfile(profile);
    setUserName(profile?.name);
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleClick = useCallback(async () => {
    setVisible(true);
  }, [setVisible]);

  const userNameChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value !== profile?.name && !!e.target.value) {
      setUserInfoChange(true);
    } else {
      setUserInfoChange(false);
    }
    setUserName(e.target.value);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files.length) return;

    const file = e.target.files[0];
    if (file) {
      if (file.size > 512 * 1024) {
        showToast("error", {
          title: "File size exceeds 512 KB, please choose a smaller file",
          description: "",
        });
        return;
      }
      console.log("file", file);
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);

      setUserInfoChange(true);
    }
  };

  const handleSave = async () => {
    if (!userInfoChange || !userName) return;

    if (!publicKey) {
      showToast("error", {
        title: "Please connect wallet",
        description: "",
      });
      return;
    }

    try {
      const result = await createOrUpdateProfile(
        publicKey.toString(),
        userName,
        imgUrl
      );
      if (result) {
        showToast("success", {
          title: "Profile saved!",
          description: "",
        });
      }
    } catch (e) {
      console.log(e);
      showToast("error", {
        title:
          "Unable to save your profile at the moment, please try again later",
        description: "",
      });
    }
  };

  useOutsideClick({
    ref: ref,
    handler: () => setIsModalOpen(false),
  });

  useEffect(() => {
    if (!publicKey) {
      return;
    }
    getProfileInfo(publicKey.toString());
  }, [publicKey]);

  useEffect(() => {
    if (!connected && autoConnect) {
      connect();
    }
  }, [connected, autoConnect, connect]);

  return (
    <>
      {isClient ? (
        !wallet ? (
          <Button
            h="39px"
            gap="5px"
            bg="black"
            color="white"
            borderWidth="1px"
            borderColor="grey.500"
            w={{ base: "340px", lg: "auto" }}
            _hover={{
              opacity: "0.9",
            }}
            onClick={handleClick}
            disabled={connecting}
          >
            <Text fontSize="15px" fontWeight="semiBold">
              Connect Wallet
            </Text>
          </Button>
        ) : (
          <>
            <HStack display={{ base: "none", lg: "flex" }} gap="15px">
              <Link href="/leaderboard">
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
              </Link>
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
                    {shortenWalletAddress(publicKey?.toString() || "")}
                  </Text>
                  <ChevronDown size={18} />
                </Button>
                {isModalOpen && (
                  <VStack
                    spacing={0}
                    p={6}
                    top="48px"
                    bg="black"
                    right="0px"
                    width="360px"
                    boxShadow="xl"
                    rounded="10px"
                    border="1px solid"
                    position="absolute"
                    borderColor="grey.500"
                    ref={ref}
                  >
                    <HStack spacing="10px" position="relative">
                      <Box
                        h={12}
                        minW={12}
                        role="group"
                        cursor="pointer"
                        position="relative"
                        as="label"
                        htmlFor="file"
                        _hover={{}}
                      >
                        <Image
                          src={preview ? preview : "/icons/logo-sm.png"}
                          alt="polymeme"
                          rounded="full"
                          w={12}
                          h={12}
                        />
                        <Box
                          position="absolute"
                          top="15px"
                          left="15px"
                          display="none"
                          _groupHover={{ display: "block" }}
                        >
                          <SquarePen size={18} />
                        </Box>
                        <Input
                          accept="image/*"
                          id="file"
                          type="file"
                          display="none"
                          onChange={handleImageChange}
                        />
                      </Box>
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
                      {userInfoChange && (
                        <Flex
                          w={8}
                          h={8}
                          top="8px"
                          bg="green"
                          right="5px"
                          zIndex={10}
                          rounded="6px"
                          cursor="pointer"
                          position="absolute"
                          alignItems="center"
                          justifyContent="center"
                          _hover={{
                            opacity: 0.9,
                          }}
                          onClick={handleSave}
                        >
                          <Check size={18} />
                        </Flex>
                      )}
                    </HStack>
                    <HStack mt={6} justifyContent="space-between" w="100%">
                      <Text color="grey.300">Connected Wallet</Text>
                      <Text>
                        {shortenWalletAddress(publicKey?.toString() || "")}
                      </Text>
                    </HStack>
                    <HStack mt="15px" justifyContent="space-between" w="100%">
                      <Text color="grey.300" decoration="underline">
                        MammothPoints
                      </Text>
                      <Text>{profile?.pointsTotal}</Text>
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
                      onClick={() => disconnect()}
                    >
                      Disconnect Wallet
                    </Button>
                  </VStack>
                )}
              </Box>
            </HStack>

            <VStack
              w="100%"
              gap="15px"
              alignItems="center"
              justifyContent="center"
              display={{ base: "flex", lg: "none" }}
            >
              <Link href="/leaderboard">
                <Button
                  w="340px"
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
              </Link>
              <Button
                gap="5px"
                w="340px"
                bg="grey.800"
                color="white"
                _hover={{ opacity: "0.9" }}
                onClick={() => setIsModalOpen(true)}
              >
                <Box bg="green" w={2} h={2} rounded="full"></Box>
                <Text fontSize="15px" fontWeight="semiBold">
                  {shortenWalletAddress(publicKey?.toString() || "")}
                </Text>
                <ChevronDown size={18} />
              </Button>
              <HStack w="100%" spacing="10px" position="relative">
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
                {userInfoChange && (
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
              <HStack mt="15px" justifyContent="space-between" w="100%">
                <Text color="grey.300">Connected Wallet</Text>
                <Text>{shortenWalletAddress(publicKey?.toString() || "")}</Text>
              </HStack>
              <HStack mt="15px" justifyContent="space-between" w="100%">
                <Text color="grey.300" decoration="underline">
                  MammothPoints
                </Text>
                <Text>{profile?.pointsTotal}</Text>
              </HStack>
              <Button
                w="100%"
                mt="15px"
                color="white"
                bg="grey.900"
                fontWeight="semiBold"
                border="1px solid"
                borderColor="grey.600"
                _hover={{
                  opacity: 0.9,
                }}
                onClick={() => disconnect()}
              >
                Disconnect Wallet
              </Button>
            </VStack>
          </>
        )
      ) : (
        ""
      )}
    </>
  );
};

export default Wallets;
