import React from "react";
import Marquee from "react-fast-marquee";
import { Box, Flex, HStack, Image, Text } from "@chakra-ui/react";

const MarqueeSection = () => {
  return (
    <Box borderBottom="1px solid" borderBottomColor="grey.500" w="100%">
      <HStack
        alignItems="center"
        position="relative"
        h="54px"
        spacing={0}
        mx="auto"
      >
        <Marquee>
          <HStack spacing="5" w="max-content" px={"30px"}>
            <HStack spacing="10px">
              <Text fontSize="sm" fontWeight="semiBold">
                #1
              </Text>
              <Image
                src="/tokens/token-1.png"
                alt="token logo"
                w={6}
                h={6}
              ></Image>
              <HStack spacing="5px">
                <Flex fontSize="sm" fontWeight="semiBold">
                  KEN &nbsp;
                  <Text color="green">$10m</Text>
                </Flex>
                <Text fontSize="sm" fontWeight="normal" color="grey.300">
                  $23.2k
                </Text>
                <Text fontSize="sm" fontWeight="normal" color="green">
                  +122.5%
                </Text>
              </HStack>
            </HStack>
            <HStack spacing="10px">
              <Text fontSize="sm" fontWeight="semiBold">
                #2
              </Text>
              <Image
                src="/tokens/token-2.png"
                alt="token logo"
                w={6}
                h={6}
              ></Image>
              <HStack spacing="5px">
                <Flex fontSize="sm" fontWeight="semiBold">
                  Neiro &nbsp;
                  <Text color="green">$20m</Text>
                </Flex>
                <Text fontSize="sm" fontWeight="normal" color="grey.300">
                  $21.2k
                </Text>
                <Text fontSize="sm" fontWeight="normal" color="green">
                  +21.32%
                </Text>
              </HStack>
            </HStack>
            <HStack spacing="10px">
              <Text fontSize="sm" fontWeight="semiBold">
                #3
              </Text>
              <Image
                src="/tokens/token-3.png"
                alt="token logo"
                w={6}
                h={6}
              ></Image>
              <HStack spacing="5px">
                <Flex fontSize="sm" fontWeight="semiBold">
                  Matt &nbsp;
                  <Text color="green">$1m</Text>
                </Flex>
                <Text fontSize="sm" fontWeight="normal" color="grey.300">
                  $19.2k
                </Text>
                <Text fontSize="sm" fontWeight="normal" color="red">
                  -12.4%
                </Text>
              </HStack>
            </HStack>
            <HStack spacing="10px">
              <Text fontSize="sm" fontWeight="semiBold">
                #4
              </Text>
              <Image
                src="/tokens/token-4.png"
                alt="token logo"
                w={6}
                h={6}
              ></Image>
              <HStack spacing="5px">
                <Flex fontSize="sm" fontWeight="semiBold">
                  GROK2 &nbsp;
                  <Text color="green">$42m</Text>
                </Flex>
                <Text fontSize="sm" fontWeight="normal" color="grey.300">
                  $18.2k
                </Text>
                <Text fontSize="sm" fontWeight="normal" color="green">
                  +45.22%
                </Text>
              </HStack>
            </HStack>
            <HStack spacing="10px">
              <Text fontSize="sm" fontWeight="semiBold">
                #5
              </Text>
              <Image
                src="/tokens/token-5.png"
                alt="token logo"
                w={6}
                h={6}
              ></Image>
              <HStack spacing="5px">
                <Flex fontSize="sm" fontWeight="semiBold">
                  PONKEI &nbsp;
                  <Text color="green">$800k</Text>
                </Flex>
                <Text fontSize="sm" fontWeight="normal" color="grey.300">
                  $17.2k
                </Text>
                <Text fontSize="sm" fontWeight="normal" color="green">
                  +10.5%
                </Text>
              </HStack>
            </HStack>
            <HStack spacing="10px">
              <Text fontSize="sm" fontWeight="semiBold">
                #6
              </Text>
              <Image
                src="/tokens/token-6.png"
                alt="token logo"
                w={6}
                h={6}
              ></Image>
              <HStack spacing="5px">
                <Flex fontSize="sm" fontWeight="semiBold">
                  Neiro &nbsp;
                  <Text color="green">$20m</Text>
                </Flex>
                <Text fontSize="sm" fontWeight="normal" color="grey.300">
                  $155.2k
                </Text>
                <Text fontSize="sm" fontWeight="normal" color="green">
                  +21.32%
                </Text>
              </HStack>
            </HStack>
          </HStack>
        </Marquee>
      </HStack>
    </Box>
  );
};

export default MarqueeSection;
