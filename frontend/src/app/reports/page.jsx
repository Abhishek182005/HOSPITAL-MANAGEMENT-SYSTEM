"use client";

import { useEffect, useState } from "react";
import {
  Box,
  SimpleGrid,
  Text,
  Heading,
  Select,
  HStack,
  Spinner,
  Center,
  Divider,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  VStack,
  Stat,
  StatLabel,
  StatNumber,
} from "@chakra-ui/react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import api from "../../lib/api";

const COLORS = [
  "#3182CE",
  "#38A169",
  "#D69E2E",
  "#E53E3E",
  "#805AD5",
  "#DD6B20",
];

const StatCard = ({ label, value, sub, color = "blue" }) => (
  <Box
    bg='white'
    borderRadius='2xl'
    shadow='sm'
    border='1px'
    borderColor='gray.100'
    p={5}
  >
    <Stat>
      <StatLabel fontSize='xs' color='gray.500'>
        {label}
      </StatLabel>
      <StatNumber fontSize='2xl' fontWeight='800' color={`${color}.500`}>
        {value}
      </StatNumber>
      {sub && (
        <Text fontSize='xs' color='gray.400' mt={1}>
          {sub}
        </Text>
      )}
    </Stat>
  </Box>
);

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("30");

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/reports/dashboard?range=${range}`);
        setStats(res.data.data);
      } catch {
        // fallback to empty state
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [range]);

  if (loading)
    return (
      <DashboardLayout>
        <Center py={20}>
          <Spinner size='xl' color='blue.500' />
        </Center>
      </DashboardLayout>
    );

  const appointmentStatusData =
    stats?.appointmentsByStatus?.map((s) => ({
      name: s._id,
      value: s.count,
    })) || [];
  const revenueData = stats?.revenueByMonth || [];
  const patientTrendData = stats?.patientTrend || [];
  const departmentData =
    stats?.appointmentsByDepartment?.map((d) => ({
      name: d._id,
      appointments: d.count,
    })) || [];

  return (
    <DashboardLayout>
      <PageHeader
        title='Reports & Analytics'
        subtitle='Hospital performance overview'
        actions={
          <Select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            size='sm'
            borderRadius='lg'
            maxW='150px'
            bg='white'
          >
            <option value='7'>Last 7 days</option>
            <option value='30'>Last 30 days</option>
            <option value='90'>Last 90 days</option>
            <option value='365'>Last year</option>
          </Select>
        }
      />

      {/* Summary Stats */}
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={6}>
        <StatCard
          label='Total Patients'
          value={stats?.totalPatients || 0}
          sub='Registered'
          color='blue'
        />
        <StatCard
          label='Appointments'
          value={stats?.totalAppointments || 0}
          sub={`Last ${range} days`}
          color='purple'
        />
        <StatCard
          label='Revenue'
          value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`}
          sub={`Last ${range} days`}
          color='green'
        />
        <StatCard
          label='Active Doctors'
          value={stats?.activeDoctors || 0}
          sub='Available now'
          color='teal'
        />
      </SimpleGrid>

      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6} mb={6}>
        {/* Revenue Over Time */}
        <Box
          bg='white'
          borderRadius='2xl'
          shadow='sm'
          border='1px'
          borderColor='gray.100'
          p={6}
        >
          <Heading size='sm' mb={4} color='gray.700'>
            Revenue Trend
          </Heading>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width='100%' height={220}>
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                <XAxis dataKey='month' tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(v) => [`₹${v.toLocaleString()}`, "Revenue"]}
                />
                <Area
                  type='monotone'
                  dataKey='revenue'
                  stroke='#3182CE'
                  fill='#EBF8FF'
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <Center h='220px'>
              <Text color='gray.400'>No revenue data for this period</Text>
            </Center>
          )}
        </Box>

        {/* Appointment Status Distribution */}
        <Box
          bg='white'
          borderRadius='2xl'
          shadow='sm'
          border='1px'
          borderColor='gray.100'
          p={6}
        >
          <Heading size='sm' mb={4} color='gray.700'>
            Appointment Status
          </Heading>
          {appointmentStatusData.length > 0 ? (
            <ResponsiveContainer width='100%' height={220}>
              <PieChart>
                <Pie
                  data={appointmentStatusData}
                  cx='50%'
                  cy='50%'
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey='value'
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                  fontSize={11}
                >
                  {appointmentStatusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Center h='220px'>
              <Text color='gray.400'>No appointment data for this period</Text>
            </Center>
          )}
        </Box>

        {/* Patient Registration Trend */}
        <Box
          bg='white'
          borderRadius='2xl'
          shadow='sm'
          border='1px'
          borderColor='gray.100'
          p={6}
        >
          <Heading size='sm' mb={4} color='gray.700'>
            Patient Registrations
          </Heading>
          {patientTrendData.length > 0 ? (
            <ResponsiveContainer width='100%' height={220}>
              <BarChart data={patientTrendData}>
                <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                <XAxis dataKey='date' tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey='count' fill='#38A169' radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Center h='220px'>
              <Text color='gray.400'>No patient trend data</Text>
            </Center>
          )}
        </Box>

        {/* Appointments by Department */}
        <Box
          bg='white'
          borderRadius='2xl'
          shadow='sm'
          border='1px'
          borderColor='gray.100'
          p={6}
        >
          <Heading size='sm' mb={4} color='gray.700'>
            Appointments by Department
          </Heading>
          {departmentData.length > 0 ? (
            <ResponsiveContainer width='100%' height={220}>
              <BarChart data={departmentData} layout='vertical'>
                <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                <XAxis
                  type='number'
                  tick={{ fontSize: 11 }}
                  allowDecimals={false}
                />
                <YAxis
                  type='category'
                  dataKey='name'
                  tick={{ fontSize: 11 }}
                  width={100}
                />
                <Tooltip />
                <Bar
                  dataKey='appointments'
                  fill='#805AD5'
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Center h='220px'>
              <Text color='gray.400'>No department data</Text>
            </Center>
          )}
        </Box>
      </SimpleGrid>

      {/* Recent High-Value Bills */}
      {stats?.recentBills?.length > 0 && (
        <Box
          bg='white'
          borderRadius='2xl'
          shadow='sm'
          border='1px'
          borderColor='gray.100'
          p={6}
        >
          <Heading size='sm' mb={4} color='gray.700'>
            Recent Bills
          </Heading>
          <Table variant='simple' size='sm'>
            <Thead>
              <Tr>
                <Th>Bill ID</Th>
                <Th>Patient</Th>
                <Th isNumeric>Amount</Th>
                <Th>Status</Th>
              </Tr>
            </Thead>
            <Tbody>
              {stats.recentBills.map((bill) => (
                <Tr key={bill._id}>
                  <Td fontWeight='600' color='blue.600'>
                    {bill.billId}
                  </Td>
                  <Td>{bill.patient?.name || "—"}</Td>
                  <Td isNumeric fontWeight='600'>
                    ₹{bill.totalAmount?.toLocaleString()}
                  </Td>
                  <Td>
                    <Badge
                      colorScheme={
                        bill.paymentStatus === "Paid"
                          ? "green"
                          : bill.paymentStatus === "Partial"
                            ? "orange"
                            : "red"
                      }
                      borderRadius='full'
                      px={2}
                    >
                      {bill.paymentStatus}
                    </Badge>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}
    </DashboardLayout>
  );
}
