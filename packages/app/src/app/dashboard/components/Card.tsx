import React, { useEffect, useState } from "react";
import {
  Flex,
  HStack,
  Text,
  Image,
  VStack,
  SimpleGrid,
  Button,
} from "@chakra-ui/react";
import { Clock5 } from "lucide-react";
import { PieChart, Pie, Cell } from "recharts";

// chart option
const cx = 27;
const cy = 30;
const iR = 28;
const oR = 32;

interface Props {
  data: IMarket;
}

const Card: React.FC<Props> = ({ data }) => {
  const [chartData, setChartData] = useState<Record<string, any>[]>([]);
  const [image, setImage] = useState<string>("");
  const [title, setTitle] = useState<string>("");

  useEffect(() => {
    setChartData([
      { value: data.chance, color: data.chance > 50 ? "#42A05D" : "#D64B1F" },
      { value: 100 - data.chance, color: "#7B8286" },
    ]);
  }, [data]);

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
    >
      <Flex gap="5px" alignItems="center">
        <Image
          src={`/tokens/${image || "token-1.png"}`}
          alt="token"
          w="50px"
          h="50px"
        />
        <Text fontWeight="semiBold" fontSize="md" ml={["5px", "10px"]}>
          {title}
        </Text>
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
            {data.chance}%
          </Text>
          <Text fontWeight="medium" fontSize="14px" mt="5px" color="grey.300">
            chance
          </Text>
        </VStack>
      </Flex>
      <SimpleGrid mt={[3, 5]} columns={3} w="100%">
        <VStack spacing={0}>
          <Text fontWeight="semiBold" fontSize="17px">
            {data.marketCap}
          </Text>
          <Text fontSize="sm" fontWeight="medium" color="grey.300">
            Market cap
          </Text>
        </VStack>
        <VStack spacing={0}>
          <Text fontWeight="semiBold" fontSize="17px">
            {data.pot}
          </Text>
          <Text fontSize="sm" fontWeight="medium" color="grey.300">
            Pot
          </Text>
        </VStack>
        <VStack spacing={0}>
          <Text fontWeight="semiBold" fontSize="17px">
            {data.volume}
          </Text>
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
          Yes {data.yes}
        </Button>
        <Button
          bg="red"
          color="white"
          fontSize="15px"
          fontWeight="semiBold"
          _hover={{ opacity: "0.9" }}
        >
          No {data.no}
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
        <Text>{data.created}</Text>
        <HStack spacing="5px">
          <Text>{data.closed}</Text>
          <Clock5 size={16} />
        </HStack>
      </HStack>
    </VStack>
  );
};

export default Card;
