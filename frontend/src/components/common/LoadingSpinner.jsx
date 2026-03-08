"use client";

import { Center, Spinner, Text, VStack } from "@chakra-ui/react";

export default function LoadingSpinner({ message = "Loading..." }) {
  return (
    <Center py={20}>
      <VStack spacing={3}>
        <Spinner size='xl' color='blue.500' thickness='4px' speed='0.65s' />
        <Text color='gray.500' fontSize='sm'>
          {message}
        </Text>
      </VStack>
    </Center>
  );
}
