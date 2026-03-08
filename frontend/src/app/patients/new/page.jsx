"use client";

import { useState } from "react";
import {
  Box,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  Input,
  Select,
  Button,
  SimpleGrid,
  Textarea,
  Heading,
  Divider,
  useToast,
  Tag,
  TagLabel,
  TagCloseButton,
  FormErrorMessage,
  InputGroup,
  InputLeftAddon,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import PageHeader from "../../../components/common/PageHeader";
import api from "../../../lib/api";

export default function NewPatientPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [allergies, setAllergies] = useState([]);
  const [allergyInput, setAllergyInput] = useState("");
  const router = useRouter();
  const toast = useToast();

  const addAllergy = () => {
    if (allergyInput.trim() && !allergies.includes(allergyInput.trim())) {
      setAllergies([...allergies, allergyInput.trim()]);
      setAllergyInput("");
    }
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const payload = {
        name: data.name,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        bloodGroup: data.bloodGroup,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
        },
        contact: { phone: data.phone, email: data.email },
        emergencyContact: {
          name: data.ecName,
          relationship: data.ecRelationship,
          phone: data.ecPhone,
        },
        allergies,
      };
      await api.post("/patients", payload);
      toast({
        title: "Patient registered successfully!",
        status: "success",
        duration: 3000,
      });
      router.push("/patients");
    } catch (err) {
      toast({
        title: err.response?.data?.message || "Registration failed",
        status: "error",
        duration: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const Field = ({
    name,
    label,
    required,
    type = "text",
    options,
    placeholder,
    ...rest
  }) => (
    <FormControl isInvalid={!!errors[name]} {...rest}>
      <FormLabel fontSize='sm' fontWeight='600'>
        {label}
        {required && (
          <Box as='span' color='red.500' ml={1}>
            *
          </Box>
        )}
      </FormLabel>
      {options ? (
        <Select
          borderRadius='lg'
          {...register(
            name,
            required ? { required: `${label} is required` } : {},
          )}
        >
          <option value=''>Select {label}</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </Select>
      ) : (
        <Input
          type={type}
          placeholder={placeholder}
          borderRadius='lg'
          {...register(
            name,
            required ? { required: `${label} is required` } : {},
          )}
        />
      )}
      <FormErrorMessage>{errors[name]?.message}</FormErrorMessage>
    </FormControl>
  );

  return (
    <DashboardLayout>
      <PageHeader
        title='Register New Patient'
        subtitle='Enter patient details below'
        backHref='/patients'
      />
      <Box
        bg='white'
        borderRadius='2xl'
        shadow='sm'
        border='1px'
        borderColor='gray.100'
        p={6}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <VStack spacing={8} align='stretch'>
            {/* Personal Info */}
            <Box>
              <Heading size='sm' color='blue.600' mb={4}>
                Personal Information
              </Heading>
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                <Field
                  name='name'
                  label='Full Name'
                  required
                  placeholder='John Doe'
                />
                <Field
                  name='dateOfBirth'
                  label='Date of Birth'
                  required
                  type='date'
                />
                <Field
                  name='gender'
                  label='Gender'
                  required
                  options={["Male", "Female", "Other"]}
                />
                <Field
                  name='bloodGroup'
                  label='Blood Group'
                  options={[
                    "A+",
                    "A-",
                    "B+",
                    "B-",
                    "AB+",
                    "AB-",
                    "O+",
                    "O-",
                    "Unknown",
                  ]}
                />
                <Field
                  name='phone'
                  label='Phone Number'
                  required
                  placeholder='+91 9876543210'
                />
                <Field
                  name='email'
                  label='Email Address'
                  type='email'
                  placeholder='patient@email.com'
                />
              </SimpleGrid>
            </Box>

            <Divider />

            {/* Address */}
            <Box>
              <Heading size='sm' color='blue.600' mb={4}>
                Address
              </Heading>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <Field
                  name='street'
                  label='Street Address'
                  placeholder='123 Main Street'
                />
                <Field name='city' label='City' placeholder='Mumbai' />
                <Field name='state' label='State' placeholder='Maharashtra' />
                <Field name='zipCode' label='ZIP Code' placeholder='400001' />
              </SimpleGrid>
            </Box>

            <Divider />

            {/* Emergency Contact */}
            <Box>
              <Heading size='sm' color='blue.600' mb={4}>
                Emergency Contact
              </Heading>
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                <Field
                  name='ecName'
                  label='Contact Name'
                  placeholder='Jane Doe'
                />
                <Field
                  name='ecRelationship'
                  label='Relationship'
                  placeholder='Spouse'
                />
                <Field
                  name='ecPhone'
                  label='Phone'
                  placeholder='+91 9876543210'
                />
              </SimpleGrid>
            </Box>

            <Divider />

            {/* Allergies */}
            <Box>
              <Heading size='sm' color='blue.600' mb={4}>
                Allergies
              </Heading>
              <HStack mb={3}>
                <Input
                  placeholder='e.g., Penicillin, Peanuts'
                  value={allergyInput}
                  onChange={(e) => setAllergyInput(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addAllergy())
                  }
                  borderRadius='lg'
                  size='sm'
                  maxW='300px'
                />
                <Button
                  size='sm'
                  leftIcon={<AddIcon />}
                  onClick={addAllergy}
                  colorScheme='orange'
                  variant='outline'
                  borderRadius='lg'
                >
                  Add
                </Button>
              </HStack>
              <HStack flexWrap='wrap' spacing={2}>
                {allergies.map((a) => (
                  <Tag key={a} colorScheme='orange' borderRadius='full'>
                    <TagLabel>{a}</TagLabel>
                    <TagCloseButton
                      onClick={() =>
                        setAllergies(allergies.filter((x) => x !== a))
                      }
                    />
                  </Tag>
                ))}
              </HStack>
            </Box>

            <Divider />

            <HStack justify='flex-end' spacing={3}>
              <Button
                variant='outline'
                borderRadius='lg'
                onClick={() => router.push("/patients")}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                colorScheme='blue'
                borderRadius='lg'
                isLoading={isLoading}
                loadingText='Registering...'
              >
                Register Patient
              </Button>
            </HStack>
          </VStack>
        </form>
      </Box>
    </DashboardLayout>
  );
}
