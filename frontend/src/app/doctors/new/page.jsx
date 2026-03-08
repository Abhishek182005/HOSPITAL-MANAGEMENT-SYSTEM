"use client";

import { useState } from "react";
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
  Textarea,
  NumberInput,
  NumberInputField,
  Tag,
  TagLabel,
  TagCloseButton,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import PageHeader from "../../../components/common/PageHeader";
import api from "../../../lib/api";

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

export default function NewDoctorPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm();
  const [loading, setLoading] = useState(false);
  const [qualifications, setQualifications] = useState([]);
  const [qualInput, setQualInput] = useState("");
  const [workingDays, setWorkingDays] = useState([]);
  const toast = useToast();
  const router = useRouter();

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
      await api.post("/doctors", {
        ...data,
        consultationFee: Number(data.consultationFee),
        qualifications,
        contact: { phone: data.phone, email: data.email },
        schedule: workingDays.map((day) => ({
          day,
          startTime: data.startTime,
          endTime: data.endTime,
        })),
      });
      toast({
        title: "Doctor registered successfully",
        status: "success",
        duration: 3000,
      });
      router.push("/doctors");
    } catch (err) {
      toast({
        title: err.response?.data?.message || "Failed to register doctor",
        status: "error",
        duration: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title='Add New Doctor'
        subtitle='Register a new doctor to the system'
        backHref='/doctors'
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
                    placeholder='Dr. John Smith'
                    borderRadius='lg'
                  />
                  <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.department}>
                  <FormLabel fontSize='sm'>Department *</FormLabel>
                  <Select
                    {...register("department", { required: "Required" })}
                    borderRadius='lg'
                    placeholder='Select department'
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
                    placeholder='e.g. Interventional Cardiologist'
                    borderRadius='lg'
                  />
                  <FormErrorMessage>
                    {errors.specialization?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.consultationFee}>
                  <FormLabel fontSize='sm'>Consultation Fee (₹) *</FormLabel>
                  <NumberInput min={0}>
                    <NumberInputField
                      {...register("consultationFee", {
                        required: "Required",
                        min: 0,
                      })}
                      placeholder='500'
                      borderRadius='lg'
                    />
                  </NumberInput>
                  <FormErrorMessage>
                    {errors.consultationFee?.message}
                  </FormErrorMessage>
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
                    defaultValue='09:00'
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize='sm'>End Time</FormLabel>
                  <Input
                    type='time'
                    {...register("endTime")}
                    borderRadius='lg'
                    defaultValue='17:00'
                  />
                </FormControl>
              </SimpleGrid>
            </Box>

            {/* Account Info */}
            <Box>
              <Box fontWeight='700' color='blue.600' fontSize='sm' mb={4}>
                ACCOUNT INFORMATION
              </Box>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <FormControl isInvalid={!!errors.email}>
                  <FormLabel fontSize='sm'>Email *</FormLabel>
                  <Input
                    type='email'
                    {...register("email", { required: "Required" })}
                    placeholder='doctor@hospital.com'
                    borderRadius='lg'
                  />
                  <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.password}>
                  <FormLabel fontSize='sm'>Password *</FormLabel>
                  <Input
                    type='password'
                    {...register("password", {
                      required: "Required",
                      minLength: { value: 6, message: "Min 6 characters" },
                    })}
                    borderRadius='lg'
                  />
                  <FormErrorMessage>
                    {errors.password?.message}
                  </FormErrorMessage>
                </FormControl>

                <FormControl isInvalid={!!errors.phone}>
                  <FormLabel fontSize='sm'>Phone *</FormLabel>
                  <Input
                    {...register("phone", { required: "Required" })}
                    placeholder='+91 9876543210'
                    borderRadius='lg'
                  />
                  <FormErrorMessage>{errors.phone?.message}</FormErrorMessage>
                </FormControl>
              </SimpleGrid>
            </Box>

            <HStack justify='flex-end' spacing={3} pt={2}>
              <Button
                variant='outline'
                borderRadius='lg'
                px={8}
                onClick={() => router.push("/doctors")}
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
                Register Doctor
              </Button>
            </HStack>
          </VStack>
        </form>
      </Box>
    </DashboardLayout>
  );
}
