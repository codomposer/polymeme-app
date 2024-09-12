"use client";

import React, { useEffect, useState } from "react";
import {
  Button,
  HStack,
  Image,
  SimpleGrid,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
} from "@chakra-ui/react";
import { Copy, LoaderCircle, SquareArrowOutUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { shortenWalletAddress } from "@/lib/utils";
import { tasks } from "@/mockup";
import { useWallet } from "@solana/wallet-adapter-react";
import { getLeaderBoard, getPointByUserId } from "@/services/points";
import useCustomToast from "@/hooks/useCustomToast";
import numeral from "numeral";
import { getPointClaim } from "@/apis/profile";
import { ENVIRONMENT } from "@/config";

const page = () => {
  const { publicKey } = useWallet();
  const [rank, setRank] = useState<number>(0);
  const [profile, setProfile] = useState<IProfile | null>(null);
  const [pastWeek, setPastWeek] = useState<IProfile[] | null>(null);
  const [allTime, setAllTime] = useState<IProfile[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { isOpen, onOpen, onClose } = useDisclosure();

  const { showToast } = useCustomToast();

  const getPointsInfo = async (address: string) => {
    const { rank, profile } = await getPointByUserId(address);
    setRank(rank);
    setProfile(profile);
  };

  const getLeaderBoardInfo = async () => {
    try {
      const resPastWeek = await getLeaderBoard("past-week");
      const resAllTime = await getLeaderBoard("all-time");
      console.log("resPastWeek", resPastWeek);
      console.log("resAllTime", resAllTime);
      setPastWeek(resPastWeek);
      setAllTime(resAllTime);
    } catch (err) {
      showToast("error", {
        title: "Fetching leaderboard error",
        description: "",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLeaderBoardInfo();
  }, []);

  useEffect(() => {
    if (!publicKey) return;
    getPointsInfo(publicKey.toString());
  }, [publicKey]);

  const openModal = () => {
    if (!profile?.pointsTotal) {
      showToast("error", {
        title: "You don't have enough points to claim",
        description: "",
      });
      return;
    }
    
    onOpen();
  };

  const handleWithdraw = async () => {
    if (!publicKey) {
      showToast("error", {
        title: "Please connect wallet",
        description: "",
      });
      return;
    }

    if (!profile?.pointsTotal) {
      showToast("error", {
        title: "You don't have enough points to claim",
        description: "",
      });
      return;
    }

    try {
      showToast("info", {
        title: "It will take some time to claim",
        description: "",
      });

      const res = await getPointClaim(publicKey?.toString());
      showToast("success", {
        title: "Claimed successfully",
        description: `https://explorer.solana.com/tx/${res.txSignature || ""}${
          ENVIRONMENT === "dev" && "?cluster=devnet"
        }`,
      });
    } catch (err) {
      showToast("error", {
        title: "Failed to get claim",
        description: "",
      });
    } finally {
      onClose();
    }
  };

  return (
    <SimpleGrid columns={[1, 1, 2]} gap={["30px", "75px"]} py={[5, 10]}>
      <VStack spacing={0} alignItems="flex-start">
        <Image
          src="/assets/cup.png"
          alt="cup"
          w="60px"
          h="60px"
          rounded="full"
        />
        <Text
          mt={["10px", "15px"]}
          fontWeight="semiBold"
          fontSize={["xl", "2xl"]}
        >
          MammothPoints Leaderboard
        </Text>
        <Text fontSize={["md", "lg"]}>
          Earn weekly MammothPoints by completing tasks, then redeem them for
          rev share rewards in Solana!
        </Text>
        <VStack
          w="100%"
          spacing={0}
          mt={["15px", "30px"]}
          alignItems="flex-start"
        >
          <Text color="grey.300">Your Ranking</Text>
          <HStack
            w="100%"
            alignItems="center"
            h={["45px", "66px"]}
            justifyContent="space-between"
          >
            <HStack gap="15px">
              <Text>#{rank}</Text>
              <Image src="/icons/logo-sm.png" alt="logo" w={9} h={9} />
              <Text>{shortenWalletAddress(publicKey?.toString() || "")}</Text>
            </HStack>
            <Text color="grey.300">{profile?.pointsTotal || 0} points</Text>
          </HStack>
          <Button
            w="100%"
            bg="blue"
            color="white"
            size={["md", "lg"]}
            _hover={{ opacity: "0.9" }}
            onClick={openModal}
          >
            <Text fontSize="15px" fontWeight="semiBold">
              Claim Rewards
            </Text>
          </Button>
        </VStack>

        <VStack
          w="100%"
          mt={["15px", "30px"]}
          spacing={0}
          alignItems="flex-start"
        >
          <Text color="grey.300">Weekly Tasks</Text>
          <SimpleGrid w="100%" columns={2} mt={["10px", "15px"]} gap="10px">
            {tasks.map((item: ITask) => (
              <VStack
                key={`task-${item.id}`}
                gap="5px"
                rounded="5px"
                bg="grey.900"
                border="1px solid"
                p={["5px", "15px"]}
                borderColor="grey.500"
                alignItems="flex-start"
              >
                <Text fontSize={["15px", "md"]}>{item.title}</Text>
                <Text color="grey.300" fontSize={["sm", "15px"]}>
                  {item.content}
                </Text>
              </VStack>
            ))}
          </SimpleGrid>
        </VStack>
      </VStack>

      <Tabs
        w="100%"
        rounded="10px"
        overflow="hidden"
        border="1px solid"
        borderColor="grey.500"
        isFitted
      >
        <TabList fontWeight="semiBold" fontSize="17px" border="none">
          <Tab
            _selected={{ color: "blue", borderBottomColor: "blue" }}
            py={["10px", "15px"]}
            borderBottom="1px solid"
            borderBottomColor="grey.500"
          >
            Last 7 Days
          </Tab>
          <Tab
            _selected={{ color: "blue", borderBottomColor: "blue" }}
            py={["10px", "15px"]}
            borderBottom="1px solid"
            borderBottomColor="grey.500"
          >
            All Time
          </Tab>
        </TabList>

        {loading ? (
          <TabPanels h="100%" minH="500px">
            <VStack h="80%" spacing={5} justifyContent="center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  repeatType: "loop",
                  ease: "linear",
                }}
                style={{ display: "inline-block" }}
              >
                <LoaderCircle size={24} />
              </motion.div>

              <Text fontSize="sm" color="grey.300">
                Waiting for loading information...
              </Text>
            </VStack>
          </TabPanels>
        ) : (
          <TabPanels>
            <TabPanel p={0}>
              <VStack spacing={0}>
                {!!pastWeek?.length &&
                  pastWeek.map((item: IProfile, index: number) => (
                    <HStack
                      px={6}
                      w="100%"
                      py={["10px", "15px"]}
                      key={`log-7-${item.id}`}
                      borderBottom="1px solid"
                      borderBottomColor="grey.500"
                      justifyContent="space-between"
                      sx={{
                        "&:last-child": {
                          border: "none",
                        },
                      }}
                    >
                      <HStack gap={["10px", "15px"]}>
                        <Text fontWeight="medium" color="grey.300">
                          #{index + 1}
                        </Text>
                        <Image
                          src="/icons/logo-sm.png"
                          alt="logo"
                          w={9}
                          h={9}
                          rounded="full"
                        />
                        <Text fontWeight="medium">
                          {shortenWalletAddress(item.address)}
                        </Text>
                      </HStack>
                      <Text color="grey.300">{item.pointsTotal} points</Text>
                    </HStack>
                  ))}
              </VStack>
            </TabPanel>

            <TabPanel p={0}>
              <VStack spacing={0}>
                {!!allTime?.length &&
                  allTime.map((item: IProfile, index: number) => (
                    <HStack
                      px={6}
                      w="100%"
                      py={["10px", "15px"]}
                      key={`log-7-${item.id}`}
                      borderBottom="1px solid"
                      borderBottomColor="grey.500"
                      justifyContent="space-between"
                      sx={{
                        "&:last-child": {
                          border: "none",
                        },
                      }}
                    >
                      <HStack gap={["10px", "15px"]}>
                        <Text fontWeight="medium" color="grey.300">
                          #{index + 1}
                        </Text>
                        <Image
                          src="/icons/logo-sm.png"
                          alt="logo"
                          w={9}
                          h={9}
                          rounded="full"
                        />
                        <Text fontWeight="medium">
                          {shortenWalletAddress(item.address)}
                        </Text>
                      </HStack>
                      <Text color="grey.300">{item.pointsTotal} points</Text>
                    </HStack>
                  ))}
              </VStack>
            </TabPanel>
          </TabPanels>
        )}
      </Tabs>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent
          p={6}
          bg="black"
          top="50px"
          shadow="xl"
          border="1px solid"
          borderColor="grey.500"
          minW={["none", "562px"]}
        >
          <ModalHeader p={0}>
            <Text fontWeight="semiBold" fontSize="md" textAlign="center">
              Claim MammothPoints
            </Text>
          </ModalHeader>
          <ModalCloseButton w="18px" h="18px" />
          <ModalBody p={0} mt="30px">
            <VStack w="100%" gap={3}>
              <HStack w="100%" justifyContent="space-between">
                <Text color="grey.300">Recipient Wallet</Text>
                <HStack gap="5px">
                  <Copy size={16} cursor="pointer" />
                  <Text>
                    {shortenWalletAddress(publicKey?.toString() || "")}
                  </Text>
                  <SquareArrowOutUpRight size={16} cursor="pointer" />
                </HStack>
              </HStack>
              <HStack w="100%" justifyContent="space-between">
                <Text color="grey.300">MammothPoints</Text>
                <Text>{numeral(profile?.pointsTotal).format("0,0")}</Text>
              </HStack>
            </VStack>
          </ModalBody>

          <ModalFooter mt="55px" p={0}>
            <VStack w="100%" gap="10px">
              <Button
                w="full"
                bg="blue"
                rounded="6px"
                color="white"
                fontSize="15px"
                fontWeight="semiBold"
                _hover={{
                  opacity: 0.9,
                }}
                onClick={() => handleWithdraw()}
              >
                Claim
              </Button>
              <Text fontSize="sm" color="grey.300">
                You will receive all your available MammothPoints. You must have
                sufficient SOL in your wallet to pay transaction fees.
              </Text>
            </VStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </SimpleGrid>
  );
};

export default page;
