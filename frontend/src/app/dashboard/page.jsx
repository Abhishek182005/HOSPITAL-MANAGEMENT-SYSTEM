"use client";

import { useEffect, useState } from "react";
import {
  SimpleGrid,
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Badge,
  Flex,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Avatar,
  useColorModeValue,
  Icon,
  Skeleton,
  SkeletonText,
} from "@chakra-ui/react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  MdPeople,
  MdMedicalServices,
  MdCalendarToday,
  MdPayment,
  MdLocalPharmacy,
  MdBiotech,
  MdBadge,
  MdHotel,
} from "react-icons/md";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatsCard from "../../components/common/StatsCard";
import api from "../../lib/api";
import { format } from "date-fns";

const CHART_COLORS = [
  "#2196f3",
  "#26a69a",
  "#ef5350",
  "#ffa726",
  "#ab47bc",
  "#66bb6a",
];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appointmentStats, setAppointmentStats] = useState(null);
  const cardBg = useColorModeValue("white", "gray.800");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, apptRes, apptStatsRes] = await Promise.all([
          api.get("/reports/dashboard"),
          api.get("/appointments/today"),
          api.get("/appointments/stats"),
        ]);
        setStats(dashRes.data.data);
        setAppointments(apptRes.data.data);
        setAppointmentStats(apptStatsRes.data.data);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statsCards = [
    {
      title: "Total Patients",
      value: stats?.totalPatients,
      icon: MdPeople,
      colorScheme: "blue",
      helpText: `${stats?.admittedPatients} admitted`,
    },
    {
      title: "Active Doctors",
      value: stats?.totalDoctors,
      icon: MdMedicalServices,
      colorScheme: "green",
      helpText: "All departments",
    },
    {
      title: "Today's Appointments",
      value: stats?.todayAppointments,
      icon: MdCalendarToday,
      colorScheme: "purple",
      helpText: "Scheduled today",
    },
    {
      title: "Pending Bills",
      value: stats?.pendingBills,
      icon: MdPayment,
      colorScheme: "orange",
      helpText: "Awaiting payment",
    },
    {
      title: "Low Stock Medicines",
      value: stats?.lowStockMedicines,
      icon: MdLocalPharmacy,
      colorScheme: "red",
      helpText: "Need reorder",
    },
    {
      title: "Pending Lab Tests",
      value: stats?.pendingLabTests,
      icon: MdBiotech,
      colorScheme: "teal",
      helpText: "In progress",
    },
    {
      title: "Total Staff",
      value: stats?.totalStaff,
      icon: MdBadge,
      colorScheme: "blue",
      helpText: "Active members",
    },
    {
      title: "Available Beds",
      value: stats?.availableBeds,
      icon: MdHotel,
      colorScheme: "green",
      helpText: `${stats?.occupiedBeds} occupied`,
    },
  ];

  const pieData =
    appointmentStats?.breakdown?.map((item) => ({
      name: item._id,
      value: item.count,
    })) || [];

  return (
    <DashboardLayout>
      <VStack spacing={6} align='stretch'>
        {/* Header */}
        <Box>
          <Heading size='lg' fontWeight='700'>
            Dashboard
          </Heading>
          <Text color='gray.500' fontSize='sm' mt={1}>
            {format(new Date(), "EEEE, MMMM d, yyyy")} — Overview of hospital
            operations
          </Text>
        </Box>

        {/* Stats Grid */}
        <SimpleGrid columns={{ base: 2, md: 4, xl: 4 }} spacing={4}>
          {statsCards.map((card, i) => (
            <Skeleton key={i} isLoaded={!loading} borderRadius='xl'>
              <StatsCard {...card} isLoading={loading} />
            </Skeleton>
          ))}
        </SimpleGrid>

        {/* Charts Row */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
          {/* Appointment Status Pie */}
          <Box
            bg={cardBg}
            p={5}
            borderRadius='xl'
            shadow='sm'
            border='1px'
            borderColor={useColorModeValue("gray.100", "gray.700")}
          >
            <Heading size='sm' mb={4}>
              Appointment Status
            </Heading>
            {loading ? (
              <Skeleton h='200px' borderRadius='lg' />
            ) : (
              <ResponsiveContainer width='100%' height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx='50%'
                    cy='50%'
                    outerRadius={70}
                    dataKey='value'
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    labelLine={false}
                    fontSize={11}
                  >
                    {pieData.map((_, index) => (
                      <Cell
                        key={index}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Box>

          {/* Revenue Overview placeholder */}
          <Box
            bg={cardBg}
            p={5}
            borderRadius='xl'
            shadow='sm'
            border='1px'
            borderColor={useColorModeValue("gray.100", "gray.700")}
          >
            <HStack justify='space-between' mb={4}>
              <Heading size='sm'>Total Revenue</Heading>
              <Text fontSize='2xl' fontWeight='bold' color='green.500'>
                ₹{stats?.totalRevenue?.toLocaleString("en-IN") || "0"}
              </Text>
            </HStack>
            <Box bg='green.50' p={4} borderRadius='lg'>
              <Text fontSize='sm' color='green.700' fontWeight='500'>
                Beds Overview
              </Text>
              <SimpleGrid columns={3} spacing={3} mt={3}>
                {[
                  { label: "Total", value: stats?.totalBeds, color: "blue" },
                  {
                    label: "Available",
                    value: stats?.availableBeds,
                    color: "green",
                  },
                  {
                    label: "Occupied",
                    value: stats?.occupiedBeds,
                    color: "red",
                  },
                ].map((item) => (
                  <Box
                    key={item.label}
                    textAlign='center'
                    bg='white'
                    p={3}
                    borderRadius='lg'
                    shadow='xs'
                  >
                    <Text
                      fontSize='xl'
                      fontWeight='bold'
                      color={`${item.color}.500`}
                    >
                      {loading ? "..." : item.value}
                    </Text>
                    <Text fontSize='xs' color='gray.500'>
                      {item.label}
                    </Text>
                  </Box>
                ))}
              </SimpleGrid>
            </Box>
          </Box>
        </SimpleGrid>

        {/* Today's Appointments Table */}
        <Box
          bg={cardBg}
          borderRadius='xl'
          shadow='sm'
          border='1px'
          borderColor={useColorModeValue("gray.100", "gray.700")}
          overflow='hidden'
        >
          <Box
            px={5}
            py={4}
            borderBottom='1px'
            borderColor={useColorModeValue("gray.100", "gray.700")}
          >
            <Heading size='sm'>Today&apos;s Appointments</Heading>
            <Text fontSize='xs' color='gray.500' mt={0.5}>
              {appointments.length} appointments scheduled
            </Text>
          </Box>
          {loading ? (
            <Box p={5}>
              <SkeletonText noOfLines={5} spacing={4} />
            </Box>
          ) : (
            <TableContainer>
              <Table variant='simple' size='sm'>
                <Thead bg={useColorModeValue("gray.50", "gray.900")}>
                  <Tr>
                    <Th>Patient</Th>
                    <Th>Doctor</Th>
                    <Th>Time</Th>
                    <Th>Type</Th>
                    <Th>Status</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {appointments.length === 0 ? (
                    <Tr>
                      <Td
                        colSpan={5}
                        textAlign='center'
                        py={8}
                        color='gray.400'
                      >
                        No appointments today
                      </Td>
                    </Tr>
                  ) : (
                    appointments.slice(0, 8).map((apt) => (
                      <Tr
                        key={apt._id}
                        _hover={{
                          bg: useColorModeValue("blue.50", "gray.700"),
                        }}
                      >
                        <Td>
                          <HStack>
                            <Avatar
                              size='sm'
                              name={apt.patient?.name}
                              bg='blue.400'
                            />
                            <Box>
                              <Text fontWeight='600' fontSize='sm'>
                                {apt.patient?.name}
                              </Text>
                              <Text fontSize='xs' color='gray.500'>
                                {apt.patient?.patientId}
                              </Text>
                            </Box>
                          </HStack>
                        </Td>
                        <Td fontSize='sm'>{apt.doctor?.name}</Td>
                        <Td fontSize='sm' fontWeight='500'>
                          {apt.appointmentTime}
                        </Td>
                        <Td>
                          <Badge colorScheme='blue' fontSize='xs'>
                            {apt.type}
                          </Badge>
                        </Td>
                        <Td>
                          <Badge
                            colorScheme={
                              apt.status === "Completed"
                                ? "green"
                                : apt.status === "Cancelled"
                                  ? "red"
                                  : apt.status === "In Progress"
                                    ? "orange"
                                    : "blue"
                            }
                            fontSize='xs'
                          >
                            {apt.status}
                          </Badge>
                        </Td>
                      </Tr>
                    ))
                  )}
                </Tbody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </VStack>
    </DashboardLayout>
  );
}
