"use client";

import { Box, useDisclosure } from "@chakra-ui/react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useAuthGuard } from "../../hooks/useAuth";

export default function DashboardLayout({ children }) {
  useAuthGuard();
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <Box minH='100vh' bg='gray.50'>
      {/* Desktop Sidebar */}
      <Box display={{ base: "none", lg: "block" }}>
        <Sidebar />
      </Box>

      {/* Mobile Sidebar Drawer */}
      <Sidebar isOpen={isOpen} onClose={onClose} isDrawer={true} />

      {/* Main Content */}
      <Box
        ml={{ base: 0, lg: "240px" }}
        display='flex'
        flexDirection='column'
        minH='100vh'
      >
        <Header onMenuClick={onOpen} />
        <Box as='main' flex={1} p={{ base: 4, md: 6 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
