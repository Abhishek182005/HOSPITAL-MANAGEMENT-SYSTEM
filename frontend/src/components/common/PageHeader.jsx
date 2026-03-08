"use client";

import {
  Flex,
  Box,
  Heading,
  Text,
  HStack,
  Button,
  Icon,
} from "@chakra-ui/react";
import Link from "next/link";
import { MdArrowBack } from "react-icons/md";

export default function PageHeader({ title, subtitle, backHref, actions }) {
  return (
    <Flex
      justify='space-between'
      align={{ base: "flex-start", md: "center" }}
      mb={6}
      flexWrap='wrap'
      gap={3}
    >
      <Box>
        {backHref && (
          <Link href={backHref}>
            <HStack
              spacing={1}
              color='gray.500'
              mb={2}
              _hover={{ color: "blue.500" }}
              cursor='pointer'
            >
              <Icon as={MdArrowBack} boxSize={4} />
              <Text fontSize='sm'>Back</Text>
            </HStack>
          </Link>
        )}
        <Heading size='lg' fontWeight='700'>
          {title}
        </Heading>
        {subtitle && (
          <Text color='gray.500' fontSize='sm' mt={1}>
            {subtitle}
          </Text>
        )}
      </Box>
      {actions && (
        <HStack spacing={2} flexWrap='wrap'>
          {actions}
        </HStack>
      )}
    </Flex>
  );
}
