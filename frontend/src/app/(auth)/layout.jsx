import { Box, Flex, Image } from "@chakra-ui/react";

export default function AuthLayout({ children }) {
  return (
    <Flex minH='100vh' bg='gray.50' align='center' justify='center' p={4}>
      {children}
    </Flex>
  );
}
