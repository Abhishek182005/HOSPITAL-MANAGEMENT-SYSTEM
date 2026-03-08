"use client";

import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  Flex,
  Badge,
  Divider,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  DrawerBody,
  useColorModeValue,
  Tooltip,
  Avatar,
} from "@chakra-ui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MdDashboard,
  MdPeople,
  MdLocalHospital,
  MdCalendarToday,
  MdPayment,
  MdLocalPharmacy,
  MdBiotech,
  MdBadge,
  MdHotel,
  MdAssignment,
  MdBarChart,
  MdNotifications,
  MdMedicalServices,
} from "react-icons/md";
import { useAuthStore } from "../../store/authStore";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: MdDashboard,
    roles: ["admin", "doctor", "staff", "patient"],
  },
  {
    label: "Patients",
    href: "/patients",
    icon: MdPeople,
    roles: ["admin", "doctor", "staff"],
  },
  {
    label: "Doctors",
    href: "/doctors",
    icon: MdMedicalServices,
    roles: ["admin", "staff"],
  },
  {
    label: "Appointments",
    href: "/appointments",
    icon: MdCalendarToday,
    roles: ["admin", "doctor", "staff", "patient"],
  },
  {
    label: "Billing",
    href: "/billing",
    icon: MdPayment,
    roles: ["admin", "staff"],
  },
  {
    label: "Pharmacy",
    href: "/pharmacy",
    icon: MdLocalPharmacy,
    roles: ["admin", "staff"],
  },
  {
    label: "Laboratory",
    href: "/laboratory",
    icon: MdBiotech,
    roles: ["admin", "doctor", "staff"],
  },
  { label: "Staff", href: "/staff", icon: MdBadge, roles: ["admin"] },
  {
    label: "Wards & Beds",
    href: "/wards",
    icon: MdHotel,
    roles: ["admin", "staff"],
  },
  {
    label: "EMR",
    href: "/emr",
    icon: MdAssignment,
    roles: ["admin", "doctor"],
  },
  {
    label: "Reports",
    href: "/reports",
    icon: MdBarChart,
    roles: ["admin", "doctor"],
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: MdNotifications,
    roles: ["admin", "doctor", "staff", "patient"],
  },
];

function NavItem({ item, isCollapsed }) {
  const pathname = usePathname();
  const isActive = pathname.startsWith(item.href);
  const activeBg = useColorModeValue("blue.50", "blue.900");
  const activeColor = "blue.600";
  const hoverBg = useColorModeValue("gray.100", "gray.700");

  return (
    <Tooltip label={isCollapsed ? item.label : ""} placement='right'>
      <Link href={item.href} style={{ width: "100%" }}>
        <HStack
          px={3}
          py={2.5}
          borderRadius='lg'
          bg={isActive ? activeBg : "transparent"}
          color={isActive ? activeColor : "gray.600"}
          fontWeight={isActive ? "600" : "400"}
          _hover={{
            bg: isActive ? activeBg : hoverBg,
            color: isActive ? activeColor : "gray.800",
          }}
          spacing={3}
          cursor='pointer'
          transition='all 0.15s'
          borderLeft={isActive ? "3px solid" : "3px solid transparent"}
          borderLeftColor={isActive ? "blue.500" : "transparent"}
        >
          <Icon as={item.icon} boxSize={5} flexShrink={0} />
          {!isCollapsed && <Text fontSize='sm'>{item.label}</Text>}
        </HStack>
      </Link>
    </Tooltip>
  );
}

export default function Sidebar({ isOpen, onClose, isDrawer = false }) {
  const { user } = useAuthStore();
  const bg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  const filteredNav = navItems.filter((item) =>
    item.roles.includes(user?.role || "patient"),
  );

  const SidebarContent = () => (
    <Box h='full' display='flex' flexDirection='column'>
      {/* Logo */}
      <Flex
        px={4}
        py={5}
        align='center'
        gap={3}
        borderBottom='1px'
        borderColor={borderColor}
      >
        <Box bg='blue.500' p={2} borderRadius='lg'>
          <Icon as={MdLocalHospital} color='white' boxSize={6} />
        </Box>
        <Box>
          <Text fontWeight='bold' fontSize='md' color='blue.600' lineHeight='1'>
            MediCare
          </Text>
          <Text fontSize='xs' color='gray.500'>
            HMS v1.0
          </Text>
        </Box>
      </Flex>

      {/* Navigation */}
      <VStack
        flex={1}
        spacing={1}
        px={2}
        py={4}
        overflowY='auto'
        align='stretch'
      >
        {filteredNav.map((item) => (
          <NavItem key={item.href} item={item} isCollapsed={false} />
        ))}
      </VStack>

      {/* User info */}
      <Box px={4} py={4} borderTop='1px' borderColor={borderColor}>
        <HStack spacing={3}>
          <Avatar size='sm' name={user?.name} bg='blue.500' />
          <Box flex={1} minW={0}>
            <Text fontSize='sm' fontWeight='600' noOfLines={1}>
              {user?.name}
            </Text>
            <Badge
              colorScheme={
                user?.role === "admin"
                  ? "red"
                  : user?.role === "doctor"
                    ? "green"
                    : user?.role === "staff"
                      ? "purple"
                      : "blue"
              }
              fontSize='xs'
              textTransform='capitalize'
            >
              {user?.role}
            </Badge>
          </Box>
        </HStack>
      </Box>
    </Box>
  );

  if (isDrawer) {
    return (
      <Drawer isOpen={isOpen} placement='left' onClose={onClose} size='xs'>
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerBody p={0}>
            <SidebarContent />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Box
      w='240px'
      h='100vh'
      bg={bg}
      borderRight='1px'
      borderColor={borderColor}
      position='fixed'
      left={0}
      top={0}
      zIndex={100}
      shadow='sm'
    >
      <SidebarContent />
    </Box>
  );
}
