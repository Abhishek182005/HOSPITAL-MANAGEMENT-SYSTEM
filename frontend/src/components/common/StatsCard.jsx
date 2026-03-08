"use client";

import {
  Box,
  Flex,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Icon,
  useColorModeValue,
} from "@chakra-ui/react";

export default function StatsCard({
  title,
  value,
  icon,
  helpText,
  change,
  colorScheme = "blue",
  isLoading,
}) {
  const bg = useColorModeValue("white", "gray.800");
  const colors = {
    blue: { bg: "blue.50", icon: "blue.500" },
    green: { bg: "green.50", icon: "green.500" },
    red: { bg: "red.50", icon: "red.500" },
    orange: { bg: "orange.50", icon: "orange.500" },
    purple: { bg: "purple.50", icon: "purple.500" },
    teal: { bg: "teal.50", icon: "teal.500" },
  };

  const scheme = colors[colorScheme] || colors.blue;

  return (
    <Box
      bg={bg}
      p={5}
      borderRadius='xl'
      shadow='sm'
      border='1px'
      borderColor={useColorModeValue("gray.100", "gray.700")}
      _hover={{ shadow: "md", transform: "translateY(-1px)" }}
      transition='all 0.2s'
    >
      <Flex justify='space-between' align='flex-start'>
        <Stat>
          <StatLabel color='gray.500' fontSize='sm' fontWeight='500'>
            {title}
          </StatLabel>
          <StatNumber fontSize='2xl' fontWeight='bold' mt={1}>
            {isLoading ? "..." : value}
          </StatNumber>
          {helpText && (
            <StatHelpText mb={0} mt={1}>
              {change !== undefined && (
                <StatArrow type={change >= 0 ? "increase" : "decrease"} />
              )}
              <Box as='span' fontSize='xs' color='gray.500'>
                {helpText}
              </Box>
            </StatHelpText>
          )}
        </Stat>
        {icon && (
          <Box bg={scheme.bg} p={3} borderRadius='lg'>
            <Icon as={icon} boxSize={6} color={scheme.icon} />
          </Box>
        )}
      </Flex>
    </Box>
  );
}
