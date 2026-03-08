"use client";

import { useEffect, useState } from "react";
import {
  Box,
  SimpleGrid,
  VStack,
  HStack,
  Text,
  Badge,
  Heading,
  Avatar,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Tag,
  Spinner,
  Center,
  Button,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
} from "@chakra-ui/react";
import { EditIcon } from "@chakra-ui/icons";
import { format } from "date-fns";
import Link from "next/link";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import PageHeader from "../../../components/common/PageHeader";
import api from "../../../lib/api";

const InfoRow = ({ label, value }) => (
  <HStack
    justify='space-between'
    py={2}
    borderBottom='1px'
    borderColor='gray.100'
  >
    <Text fontSize='sm' color='gray.500' fontWeight='500' minW='130px'>
      {label}
    </Text>
    <Text fontSize='sm' fontWeight='500' textAlign='right'>
      {value || "—"}
    </Text>
  </HStack>
);

export default function DoctorDetailPage({ params }) {
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/doctors/${params.id}`),
      api.get(`/appointments?doctorId=${params.id}&limit=10`),
    ])
      .then(([dRes, aRes]) => {
        setDoctor(dRes.data.data);
        setAppointments(aRes.data.data);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading)
    return (
      <DashboardLayout>
        <Center py={20}>
          <Spinner size='xl' color='teal.500' />
        </Center>
      </DashboardLayout>
    );
  if (!doctor)
    return (
      <DashboardLayout>
        <Center py={20}>
          <Text>Doctor not found.</Text>
        </Center>
      </DashboardLayout>
    );

  return (
    <DashboardLayout>
      <PageHeader
        title={doctor.name}
        subtitle={`${doctor.department} • ${doctor.doctorId}`}
        backHref='/doctors'
        actions={
          <Button
            leftIcon={<EditIcon />}
            colorScheme='teal'
            variant='outline'
            borderRadius='lg'
            as={Link}
            href={`/doctors/${params.id}/edit`}
          >
            Edit Doctor
          </Button>
        }
      />

      <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={6}>
        {/* Profile Card */}
        <Box
          bg='white'
          borderRadius='2xl'
          shadow='sm'
          border='1px'
          borderColor='gray.100'
          p={6}
        >
          <VStack spacing={4} align='center' mb={6}>
            <Avatar size='2xl' name={doctor.name} bg='teal.500' />
            <Box textAlign='center'>
              <Heading size='md'>{doctor.name}</Heading>
              <Text color='gray.500' fontSize='sm'>
                {doctor.specialization}
              </Text>
              <Badge colorScheme='teal' mt={2} borderRadius='full' px={3}>
                {doctor.department}
              </Badge>
            </Box>
          </VStack>

          <VStack spacing={0} align='stretch' mb={4}>
            <InfoRow label='Doctor ID' value={doctor.doctorId} />
            <InfoRow
              label='Consultation Fee'
              value={`₹${doctor.consultationFee?.toLocaleString()}`}
            />
            <InfoRow
              label='Status'
              value={
                <Badge
                  colorScheme={
                    doctor.availabilityStatus === "Available"
                      ? "green"
                      : "orange"
                  }
                >
                  {doctor.availabilityStatus || "Available"}
                </Badge>
              }
            />
          </VStack>

          {doctor.qualifications?.length > 0 && (
            <Box>
              <Text fontSize='xs' fontWeight='700' color='teal.600' mb={2}>
                QUALIFICATIONS
              </Text>
              <HStack flexWrap='wrap' spacing={1}>
                {doctor.qualifications.map((q) => (
                  <Tag key={q} colorScheme='teal' size='sm' borderRadius='full'>
                    {q}
                  </Tag>
                ))}
              </HStack>
            </Box>
          )}
        </Box>

        {/* Tabs Panel */}
        <Box gridColumn={{ lg: "span 2" }}>
          <SimpleGrid columns={3} spacing={4} mb={4}>
            {[
              { label: "Total Appointments", value: appointments.length },
              {
                label: "Completed",
                value: appointments.filter((a) => a.status === "Completed")
                  .length,
              },
              {
                label: "Assigned Patients",
                value: doctor.assignedPatients?.length || 0,
              },
            ].map((stat) => (
              <Box
                key={stat.label}
                bg='white'
                borderRadius='2xl'
                shadow='sm'
                border='1px'
                borderColor='gray.100'
                p={5}
              >
                <Stat>
                  <StatLabel fontSize='xs' color='gray.500'>
                    {stat.label}
                  </StatLabel>
                  <StatNumber fontSize='2xl' fontWeight='700'>
                    {stat.value}
                  </StatNumber>
                </Stat>
              </Box>
            ))}
          </SimpleGrid>

          <Tabs
            variant='enclosed'
            colorScheme='teal'
            bg='white'
            borderRadius='2xl'
            shadow='sm'
            border='1px'
            borderColor='gray.100'
            overflow='hidden'
          >
            <TabList px={4} pt={2} borderBottom='1px' borderColor='gray.100'>
              <Tab fontSize='sm' fontWeight='500'>
                Schedule
              </Tab>
              <Tab fontSize='sm' fontWeight='500'>
                Appointments
              </Tab>
            </TabList>
            <TabPanels>
              <TabPanel>
                <VStack spacing={3} align='stretch'>
                  {doctor.schedule?.length === 0 ? (
                    <Text color='gray.400' textAlign='center' py={8}>
                      No schedule configured.
                    </Text>
                  ) : (
                    doctor.schedule?.map((s, i) => (
                      <Box key={i} p={4} bg='teal.50' borderRadius='lg'>
                        <HStack justify='space-between'>
                          <HStack spacing={2} flexWrap='wrap'>
                            {(Array.isArray(s.day) ? s.day : [s.day]).map(
                              (d) => (
                                <Badge
                                  key={d}
                                  colorScheme='teal'
                                  borderRadius='full'
                                  px={2}
                                >
                                  {d}
                                </Badge>
                              ),
                            )}
                          </HStack>
                          <Text fontWeight='600' fontSize='sm'>
                            {s.startTime} - {s.endTime}
                          </Text>
                        </HStack>
                      </Box>
                    ))
                  )}
                </VStack>
              </TabPanel>
              <TabPanel>
                <VStack spacing={3} align='stretch'>
                  {appointments.length === 0 ? (
                    <Text color='gray.400' textAlign='center' py={8}>
                      No appointments.
                    </Text>
                  ) : (
                    appointments.map((apt) => (
                      <Box
                        key={apt._id}
                        p={4}
                        bg='gray.50'
                        borderRadius='lg'
                        border='1px'
                        borderColor='gray.100'
                      >
                        <HStack justify='space-between'>
                          <Box>
                            <Text fontWeight='600' fontSize='sm'>
                              {apt.patient?.name}
                            </Text>
                            <Text fontSize='xs' color='gray.500'>
                              {format(
                                new Date(apt.appointmentDate),
                                "MMM d, yyyy",
                              )}{" "}
                              at {apt.appointmentTime}
                            </Text>
                          </Box>
                          <Badge
                            colorScheme={
                              apt.status === "Completed"
                                ? "green"
                                : apt.status === "Cancelled"
                                  ? "red"
                                  : "blue"
                            }
                            fontSize='xs'
                          >
                            {apt.status}
                          </Badge>
                        </HStack>
                      </Box>
                    ))
                  )}
                </VStack>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Box>
      </SimpleGrid>
    </DashboardLayout>
  );
}
