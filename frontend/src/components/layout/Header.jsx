"use client";

import {
  Flex,
  HStack,
  IconButton,
  Text,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  Badge,
  Box,
  useColorModeValue,
  Icon,
  Tooltip,
  useDisclosure,
} from "@chakra-ui/react";
import { HamburgerIcon, BellIcon, ChevronDownIcon } from "@chakra-ui/icons";
import { MdLogout, MdPerson, MdSettings } from "react-icons/md";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "../../store/authStore";

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const bg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <Flex
      as='header'
      h='16'
      px={4}
      align='center'
      justify='space-between'
      bg={bg}
      borderBottom='1px'
      borderColor={borderColor}
      shadow='sm'
      position='sticky'
      top={0}
      zIndex={99}
    >
      {/* Left: Mobile menu + breadcrumb */}
      <HStack spacing={3}>
        <IconButton
          icon={<HamburgerIcon />}
          variant='ghost'
          display={{ base: "flex", lg: "none" }}
          onClick={onMenuClick}
          aria-label='Menu'
        />
        <Text
          fontSize='sm'
          color='gray.500'
          display={{ base: "none", md: "block" }}
        >
          Welcome back,{" "}
          <Text as='span' fontWeight='bold' color='blue.600'>
            {user?.name?.split(" ")[0]}
          </Text>{" "}
          👋
        </Text>
      </HStack>

      {/* Right: Notifications + Profile */}
      <HStack spacing={2}>
        {/* Notifications */}
        <Tooltip label='Notifications'>
          <Box position='relative'>
            <Link href='/notifications'>
              <IconButton
                icon={<BellIcon boxSize={5} />}
                variant='ghost'
                aria-label='Notifications'
                colorScheme='gray'
              />
            </Link>
            <Badge
              position='absolute'
              top='-1'
              right='-1'
              colorScheme='red'
              borderRadius='full'
              fontSize='xs'
              minW='18px'
              h='18px'
              display='flex'
              alignItems='center'
              justifyContent='center'
            >
              3
            </Badge>
          </Box>
        </Tooltip>

        {/* Profile Menu */}
        <Menu>
          <MenuButton>
            <HStack
              spacing={2}
              cursor='pointer'
              px={2}
              py={1}
              borderRadius='lg'
              _hover={{ bg: "gray.100" }}
            >
              <Avatar size='sm' name={user?.name} bg='blue.500' />
              <Box display={{ base: "none", md: "block" }} textAlign='left'>
                <Text fontSize='sm' fontWeight='600' lineHeight='1.2'>
                  {user?.name}
                </Text>
                <Text fontSize='xs' color='gray.500' textTransform='capitalize'>
                  {user?.role}
                </Text>
              </Box>
              <ChevronDownIcon color='gray.400' />
            </HStack>
          </MenuButton>
          <MenuList shadow='lg' borderRadius='xl'>
            <Box px={4} py={2}>
              <Text fontWeight='bold' fontSize='sm'>
                {user?.name}
              </Text>
              <Text fontSize='xs' color='gray.500'>
                {user?.email}
              </Text>
            </Box>
            <MenuDivider />
            <MenuItem icon={<Icon as={MdPerson} />} as={Link} href='/profile'>
              My Profile
            </MenuItem>
            <MenuItem
              icon={<Icon as={MdSettings} />}
              as={Link}
              href='/settings'
            >
              Settings
            </MenuItem>
            <MenuDivider />
            <MenuItem
              icon={<Icon as={MdLogout} />}
              color='red.500'
              onClick={handleLogout}
            >
              Logout
            </MenuItem>
          </MenuList>
        </Menu>
      </HStack>
    </Flex>
  );
}
