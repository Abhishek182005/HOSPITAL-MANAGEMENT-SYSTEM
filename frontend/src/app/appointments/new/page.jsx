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
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import PageHeader from "../../../components/common/PageHeader";
import api from "../../../lib/api";

export default function NewAppointmentPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const toast = useToast();
  const router = useRouter();

  useEffect(() => {
    Promise.all([
      api.get("/doctors?limit=100"),
      api.get("/patients?limit=100"),
    ]).then(([dRes, pRes]) => {
      setDoctors(dRes.data.data);
      setPatients(pRes.data.data);
    });
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post("/appointments", { ...data, fee: Number(data.fee || 0) });
      toast({
        title: "Appointment booked successfully",
        status: "success",
        duration: 3000,
      });
      router.push("/appointments");
    } catch (err) {
      toast({
        title: err.response?.data?.message || "Failed to book appointment",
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
        title='Book Appointment'
        subtitle='Schedule a new patient appointment'
        backHref='/appointments'
      />

      <Box
        bg='white'
        borderRadius='2xl'
        shadow='sm'
        border='1px'
        borderColor='gray.100'
        p={8}
        maxW='700px'
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack spacing={6} align='stretch'>
            <FormControl isInvalid={!!errors.patient}>
              <FormLabel fontSize='sm'>Patient *</FormLabel>
              <Select
                {...register("patient", { required: "Required" })}
                borderRadius='lg'
                placeholder='Select patient'
              >
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} ({p.patientId})
                  </option>
                ))}
              </Select>
              <FormErrorMessage>{errors.patient?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={!!errors.doctor}>
              <FormLabel fontSize='sm'>Doctor *</FormLabel>
              <Select
                {...register("doctor", { required: "Required" })}
                borderRadius='lg'
                placeholder='Select doctor'
              >
                {doctors.map((d) => (
                  <option key={d._id} value={d._id}>
                    Dr. {d.name} - {d.department}
                  </option>
                ))}
              </Select>
              <FormErrorMessage>{errors.doctor?.message}</FormErrorMessage>
            </FormControl>

            <SimpleGrid columns={2} spacing={4}>
              <FormControl isInvalid={!!errors.appointmentDate}>
                <FormLabel fontSize='sm'>Date *</FormLabel>
                <Input
                  type='date'
                  {...register("appointmentDate", { required: "Required" })}
                  borderRadius='lg'
                  min={new Date().toISOString().split("T")[0]}
                />
                <FormErrorMessage>
                  {errors.appointmentDate?.message}
                </FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.appointmentTime}>
                <FormLabel fontSize='sm'>Time *</FormLabel>
                <Input
                  type='time'
                  {...register("appointmentTime", { required: "Required" })}
                  borderRadius='lg'
                />
                <FormErrorMessage>
                  {errors.appointmentTime?.message}
                </FormErrorMessage>
              </FormControl>
            </SimpleGrid>

            <SimpleGrid columns={2} spacing={4}>
              <FormControl isInvalid={!!errors.type}>
                <FormLabel fontSize='sm'>Appointment Type *</FormLabel>
                <Select
                  {...register("type", { required: "Required" })}
                  borderRadius='lg'
                  placeholder='Select type'
                >
                  {[
                    "Consultation",
                    "Follow-up",
                    "Emergency",
                    "Routine Checkup",
                    "Surgery",
                    "Diagnostic",
                  ].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
                <FormErrorMessage>{errors.type?.message}</FormErrorMessage>
              </FormControl>

              <FormControl>
                <FormLabel fontSize='sm'>Consultation Fee (₹)</FormLabel>
                <Input
                  type='number'
                  {...register("fee")}
                  placeholder='0'
                  borderRadius='lg'
                  min={0}
                />
              </FormControl>
            </SimpleGrid>

            <FormControl>
              <FormLabel fontSize='sm'>Notes</FormLabel>
              <Input
                {...register("notes")}
                placeholder='Any special notes or reason for visit'
                borderRadius='lg'
              />
            </FormControl>

            <HStack justify='flex-end' spacing={3} pt={2}>
              <Button
                variant='outline'
                borderRadius='lg'
                px={8}
                onClick={() => router.push("/appointments")}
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
                Book Appointment
              </Button>
            </HStack>
          </VStack>
        </form>
      </Box>
    </DashboardLayout>
  );
}
