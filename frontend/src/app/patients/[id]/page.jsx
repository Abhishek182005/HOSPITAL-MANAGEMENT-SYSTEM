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
  Divider,
  Tag,
  Spinner,
  Center,
  Button,
  useToast,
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
    <Text fontSize='sm' color='gray.500' fontWeight='500' minW='150px'>
      {label}
    </Text>
    <Text fontSize='sm' fontWeight='500' textAlign='right'>
      {value || "—"}
    </Text>
  </HStack>
);

export default function PatientDetailPage({ params }) {
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [emrs, setEmrs] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, apptRes, emrRes, billRes] = await Promise.all([
          api.get(`/patients/${params.id}`),
          api.get(`/appointments?patientId=${params.id}&limit=5`),
          api.get(`/emr/patient/${params.id}`),
          api.get(`/billing?patientId=${params.id}&limit=5`),
        ]);
        setPatient(pRes.data.data);
        setAppointments(apptRes.data.data);
        setEmrs(emrRes.data.data);
        setBills(billRes.data.data);
      } catch (err) {
        toast({
          title: "Error loading patient data",
          status: "error",
          duration: 3000,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [params.id, toast]);

  if (loading)
    return (
      <DashboardLayout>
        <Center py={20}>
          <Spinner size='xl' color='blue.500' />
        </Center>
      </DashboardLayout>
    );
  if (!patient)
    return (
      <DashboardLayout>
        <Center py={20}>
          <Text>Patient not found.</Text>
        </Center>
      </DashboardLayout>
    );

  return (
    <DashboardLayout>
      <PageHeader
        title={patient.name}
        subtitle={`Patient ID: ${patient.patientId}`}
        backHref='/patients'
        actions={
          <Button
            leftIcon={<EditIcon />}
            colorScheme='blue'
            variant='outline'
            borderRadius='lg'
            as={Link}
            href={`/patients/${params.id}/edit`}
          >
            Edit Patient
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
            <Avatar size='2xl' name={patient.name} bg='blue.500' />
            <Box textAlign='center'>
              <Heading size='md'>{patient.name}</Heading>
              <Text color='gray.500' fontSize='sm'>
                {patient.patientId}
              </Text>
              <Badge
                colorScheme={
                  patient.status === "Admitted"
                    ? "blue"
                    : patient.status === "Active"
                      ? "green"
                      : "gray"
                }
                mt={2}
                borderRadius='full'
                px={3}
              >
                {patient.status}
              </Badge>
            </Box>
          </VStack>

          <VStack spacing={0} align='stretch'>
            <InfoRow label='Age' value={`${patient.age} years`} />
            <InfoRow label='Gender' value={patient.gender} />
            <InfoRow label='Blood Group' value={patient.bloodGroup} />
            <InfoRow label='Phone' value={patient.contact?.phone} />
            <InfoRow label='Email' value={patient.contact?.email} />
          </VStack>

          {patient.allergies?.length > 0 && (
            <Box mt={4}>
              <Text fontSize='xs' fontWeight='700' color='orange.600' mb={2}>
                ALLERGIES
              </Text>
              <HStack flexWrap='wrap' spacing={1}>
                {patient.allergies.map((a) => (
                  <Tag
                    key={a}
                    colorScheme='orange'
                    size='sm'
                    borderRadius='full'
                  >
                    {a}
                  </Tag>
                ))}
              </HStack>
            </Box>
          )}
        </Box>

        {/* Detail Tabs */}
        <Box gridColumn={{ lg: "span 2" }}>
          <Tabs
            variant='enclosed'
            colorScheme='blue'
            bg='white'
            borderRadius='2xl'
            shadow='sm'
            border='1px'
            borderColor='gray.100'
            overflow='hidden'
          >
            <TabList px={4} pt={2} borderBottom='1px' borderColor='gray.100'>
              <Tab fontSize='sm' fontWeight='500'>
                Overview
              </Tab>
              <Tab fontSize='sm' fontWeight='500'>
                Appointments
              </Tab>
              <Tab fontSize='sm' fontWeight='500'>
                Medical Records
              </Tab>
              <Tab fontSize='sm' fontWeight='500'>
                Billing
              </Tab>
            </TabList>
            <TabPanels>
              {/* Overview */}
              <TabPanel>
                <SimpleGrid columns={2} spacing={4}>
                  <Box>
                    <Heading size='xs' color='blue.600' mb={3}>
                      Address
                    </Heading>
                    <VStack spacing={0} align='stretch'>
                      <InfoRow label='Street' value={patient.address?.street} />
                      <InfoRow label='City' value={patient.address?.city} />
                      <InfoRow label='State' value={patient.address?.state} />
                      <InfoRow
                        label='ZIP Code'
                        value={patient.address?.zipCode}
                      />
                    </VStack>
                  </Box>
                  <Box>
                    <Heading size='xs' color='blue.600' mb={3}>
                      Emergency Contact
                    </Heading>
                    <VStack spacing={0} align='stretch'>
                      <InfoRow
                        label='Name'
                        value={patient.emergencyContact?.name}
                      />
                      <InfoRow
                        label='Relationship'
                        value={patient.emergencyContact?.relationship}
                      />
                      <InfoRow
                        label='Phone'
                        value={patient.emergencyContact?.phone}
                      />
                    </VStack>
                  </Box>
                </SimpleGrid>
                {patient.assignedDoctor && (
                  <Box mt={4} p={3} bg='blue.50' borderRadius='lg'>
                    <Text
                      fontSize='xs'
                      fontWeight='700'
                      color='blue.600'
                      mb={1}
                    >
                      ASSIGNED DOCTOR
                    </Text>
                    <Text fontWeight='600'>{patient.assignedDoctor.name}</Text>
                    <Text fontSize='sm' color='gray.500'>
                      {patient.assignedDoctor.specialization}
                    </Text>
                  </Box>
                )}
              </TabPanel>

              {/* Appointments */}
              <TabPanel>
                <VStack spacing={3} align='stretch'>
                  {appointments.length === 0 ? (
                    <Text color='gray.400' textAlign='center' py={8}>
                      No appointments found.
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
                              {format(
                                new Date(apt.appointmentDate),
                                "MMM d, yyyy",
                              )}{" "}
                              at {apt.appointmentTime}
                            </Text>
                            <Text fontSize='xs' color='gray.500'>
                              Dr. {apt.doctor?.name} • {apt.type}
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

              {/* EMR */}
              <TabPanel>
                <VStack spacing={3} align='stretch'>
                  {emrs.length === 0 ? (
                    <Text color='gray.400' textAlign='center' py={8}>
                      No medical records found.
                    </Text>
                  ) : (
                    emrs.map((emr) => (
                      <Box
                        key={emr._id}
                        p={4}
                        bg='gray.50'
                        borderRadius='lg'
                        border='1px'
                        borderColor='gray.100'
                      >
                        <Text fontWeight='600' fontSize='sm'>
                          {format(new Date(emr.visitDate), "MMM d, yyyy")}
                        </Text>
                        <Text fontSize='xs' color='gray.500' mt={1}>
                          Dr. {emr.doctor?.name}
                        </Text>
                        <Text fontSize='sm' mt={2}>
                          <Text as='span' fontWeight='500'>
                            Complaint:{" "}
                          </Text>
                          {emr.chiefComplaint}
                        </Text>
                      </Box>
                    ))
                  )}
                </VStack>
              </TabPanel>

              {/* Bills */}
              <TabPanel>
                <VStack spacing={3} align='stretch'>
                  {bills.length === 0 ? (
                    <Text color='gray.400' textAlign='center' py={8}>
                      No bills found.
                    </Text>
                  ) : (
                    bills.map((bill) => (
                      <Box
                        key={bill._id}
                        p={4}
                        bg='gray.50'
                        borderRadius='lg'
                        border='1px'
                        borderColor='gray.100'
                      >
                        <HStack justify='space-between'>
                          <Box>
                            <Text fontWeight='600' fontSize='sm'>
                              {bill.billId}
                            </Text>
                            <Text fontSize='xs' color='gray.500'>
                              {format(new Date(bill.createdAt), "MMM d, yyyy")}
                            </Text>
                          </Box>
                          <VStack spacing={0} align='flex-end'>
                            <Text fontWeight='700' fontSize='sm'>
                              ₹{bill.totalAmount?.toLocaleString()}
                            </Text>
                            <Badge
                              colorScheme={
                                bill.paymentStatus === "Paid"
                                  ? "green"
                                  : bill.paymentStatus === "Partial"
                                    ? "orange"
                                    : "red"
                              }
                              fontSize='xs'
                            >
                              {bill.paymentStatus}
                            </Badge>
                          </VStack>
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
