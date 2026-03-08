"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Select,
  SimpleGrid,
  VStack,
  HStack,
  useToast,
  Spinner,
  Center,
  NumberInput,
  NumberInputField,
  Tag,
  TagLabel,
  TagCloseButton,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "../../../../components/layout/DashboardLayout";
import PageHeader from "../../../../components/common/PageHeader";
import api from "../../../../lib/api";

const DEPARTMENTS = [
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "General Surgery",
  "Gynecology",
  "Dermatology",
  "ENT",
  "Radiology",
  "Psychiatry",
  "Urology",
  "Ophthalmology",
];
const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function EditDoctorPage() {
  const { id } = useParams();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [qualifications, setQualifications] = useState([]);
  const [qualInput, setQualInput] = useState("");
  const [workingDays, setWorkingDays] = useState([]);
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    api
      .get(`/doctors/${id}`)
      .then((res) => {
        const d = res.data.data;
        reset({
          name: d.name,
          department: d.department,
          specialization: d.specialization,
          consultationFee: d.consultationFee,
          bio: d.bio,
          licenseNumber: d.licenseNumber,
          experience: d.experience,
          availabilityStatus: d.availabilityStatus,
          phone: d.contact?.phone,
          email: d.contact?.email,
          startTime: d.schedule?.[0]?.startTime || "09:00",
          endTime: d.schedule?.[0]?.endTime || "17:00",
        });
        setQualifications(d.qualification || []);
        setWorkingDays(d.schedule?.map((s) => s.day) || []);
      })
      .catch(() =>
        toast({
          title: "Failed to load doctor",
          status: "error",
          duration: 3000,
        }),
      )
      .finally(() => setFetching(false));
  }, [id, reset, toast]);

  const toggleDay = (day) =>
    setWorkingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );

  const addQualification = () => {
    if (qualInput.trim()) {
      setQualifications((p) => [...p, qualInput.trim()]);
      setQualInput("");
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.put(`/doctors/${id}`, {
        name: data.name,
        department: data.department,
        specialization: data.specialization,
        consultationFee: Number(data.consultationFee),
        bio: data.bio,
        licenseNumber: data.licenseNumber,
        experience: Number(data.experience),
        availabilityStatus: data.availabilityStatus,
        qualification: qualifications,
        contact: { phone: data.phone, email: data.email },
        schedule: workingDays.map((day) => ({
          day,
          startTime: data.startTime,
          endTime: data.endTime,
        })),
      });
      toast({
        title: "Doctor updated successfully",
        status: "success",
        duration: 3000,
      });
      router.push(`/doctors/${id}`);
    } catch (err) {
      toast({
        title: err.response?.data?.message || "Failed to update doctor",
        status: "error",
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <DashboardLayout>
        <Center h='60vh'>
          <Spinner size='xl' color='blue.500' />
        </Center>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageHeader
        title='Edit Doctor'
        subtitle='Update doctor information'
        backHref={`/doctors/${id}`}
      />

      <Box
        bg='white'
        borderRadius='2xl'
        shadow='sm'
        border='1px'
        borderColor='gray.100'
        p={8}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack spacing={8} align='stretch'>
            {/* Professional Info */}
            <Box>
              <Box fontWeight='700' color='blue.600' fontSize='sm' mb={4}>
                PROFESSIONAL INFORMATION
              </Box>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <FormControl isInvalid={!!errors.name}>
                  <FormLabel fontSize='sm'>Full Name *</FormLabel>
                  <Input
                    {...register("name", { required: "Required" })}
                    borderRadius='lg'
                  />
                  <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.department}>
                  <FormLabel fontSize='sm'>Department *</FormLabel>
                  <Select
                    {...register("department", { required: "Required" })}
                    borderRadius='lg'
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                  <FormErrorMessage>
                    {errors.department?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.specialization}>
                  <FormLabel fontSize='sm'>Specialization *</FormLabel>
                  <Input
                    {...register("specialization", { required: "Required" })}
                    borderRadius='lg'
                  />
                  <FormErrorMessage>
                    {errors.specialization?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.consultationFee}>
                  <FormLabel fontSize='sm'>Consultation Fee (₹)</FormLabel>
                  <NumberInput min={0}>
                    <NumberInputField
                      {...register("consultationFee")}
                      borderRadius='lg'
                    />
                  </NumberInput>
                </FormControl>

                <FormControl>
                  <FormLabel fontSize='sm'>Experience (years)</FormLabel>
                  <NumberInput min={0}>
                    <NumberInputField
                      {...register("experience")}
                      borderRadius='lg'
                    />
                  </NumberInput>
                </FormControl>

                <FormControl>
                  <FormLabel fontSize='sm'>License Number</FormLabel>
                  <Input {...register("licenseNumber")} borderRadius='lg' />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize='sm'>Availability Status</FormLabel>
                  <Select {...register("availabilityStatus")} borderRadius='lg'>
                    {["Available", "Busy", "On Leave", "Off Duty"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </FormControl>
              </SimpleGrid>
            </Box>

            {/* Qualifications */}
            <Box>
              <Box fontWeight='700' color='blue.600' fontSize='sm' mb={4}>
                QUALIFICATIONS
              </Box>
              <HStack mb={3}>
                <Input
                  value={qualInput}
                  onChange={(e) => setQualInput(e.target.value)}
                  placeholder='e.g. MBBS, MD Cardiology'
                  borderRadius='lg'
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    (e.preventDefault(), addQualification())
                  }
                />
                <Button
                  onClick={addQualification}
                  colorScheme='blue'
                  variant='outline'
                  borderRadius='lg'
                  px={6}
                >
                  Add
                </Button>
              </HStack>
              <HStack flexWrap='wrap' spacing={2}>
                {qualifications.map((q) => (
                  <Tag key={q} colorScheme='blue' borderRadius='full' size='md'>
                    <TagLabel>{q}</TagLabel>
                    <TagCloseButton
                      onClick={() =>
                        setQualifications((p) => p.filter((x) => x !== q))
                      }
                    />
                  </Tag>
                ))}
              </HStack>
            </Box>

            {/* Schedule */}
            <Box>
              <Box fontWeight='700' color='blue.600' fontSize='sm' mb={4}>
                SCHEDULE
              </Box>
              <Box mb={4}>
                <FormLabel fontSize='sm'>Working Days</FormLabel>
                <HStack flexWrap='wrap' spacing={2}>
                  {DAYS.map((day) => (
                    <Button
                      key={day}
                      size='sm'
                      borderRadius='lg'
                      colorScheme={workingDays.includes(day) ? "blue" : "gray"}
                      variant={workingDays.includes(day) ? "solid" : "outline"}
                      onClick={() => toggleDay(day)}
                    >
                      {day.slice(0, 3)}
                    </Button>
                  ))}
                </HStack>
              </Box>
              <SimpleGrid columns={2} spacing={4}>
                <FormControl>
                  <FormLabel fontSize='sm'>Start Time</FormLabel>
                  <Input
                    type='time'
                    {...register("startTime")}
                    borderRadius='lg'
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize='sm'>End Time</FormLabel>
                  <Input
                    type='time'
                    {...register("endTime")}
                    borderRadius='lg'
                  />
                </FormControl>
              </SimpleGrid>
            </Box>

            {/* Contact */}
            <Box>
              <Box fontWeight='700' color='blue.600' fontSize='sm' mb={4}>
                CONTACT INFORMATION
              </Box>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <FormControl isInvalid={!!errors.phone}>
                  <FormLabel fontSize='sm'>Phone *</FormLabel>
                  <Input
                    {...register("phone", { required: "Required" })}
                    borderRadius='lg'
                  />
                  <FormErrorMessage>{errors.phone?.message}</FormErrorMessage>
                </FormControl>

                <FormControl>
                  <FormLabel fontSize='sm'>Email</FormLabel>
                  <Input
                    type='email'
                    {...register("email")}
                    borderRadius='lg'
                  />
                </FormControl>
              </SimpleGrid>
            </Box>

            <HStack justify='flex-end' spacing={3} pt={2}>
              <Button
                variant='outline'
                borderRadius='lg'
                px={8}
                onClick={() => router.push(`/doctors/${id}`)}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                colorScheme='blue'
                borderRadius='lg'
                px={10}
                isLoading={loading}
              >
                Save Changes
              </Button>
            </HStack>
          </VStack>
        </form>
      </Box>
    </DashboardLayout>
  );
}
