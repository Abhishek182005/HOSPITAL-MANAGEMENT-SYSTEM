"use client";

import {
  Box,
  VStack,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Input,
  Button,
  Alert,
  AlertIcon,
  InputGroup,
  InputRightElement,
  IconButton,
  Select,
  FormErrorMessage,
  Link as ChakraLink,
  Icon,
  useToast,
} from "@chakra-ui/react";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { MdLocalHospital } from "react-icons/md";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../../store/authStore";
import { register as registerUser } from "../../../lib/auth";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { setUser } = useAuthStore();
  const router = useRouter();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const password = watch("password");

  const onSubmit = async (data) => {
    setIsLoading(true);
    setError("");
    try {
      const result = await registerUser(
        data.name,
        data.email,
        data.password,
        data.role,
      );
      setUser(result.user, result.token);
      toast({
        title: "Account created!",
        description: "Welcome to MediCare HMS.",
        status: "success",
        duration: 3000,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box w='full' maxW='440px'>
      <VStack spacing={8} align='stretch'>
        <VStack spacing={2} textAlign='center'>
          <Box
            bg='blue.500'
            p={4}
            borderRadius='2xl'
            display='inline-flex'
            mx='auto'
          >
            <Icon as={MdLocalHospital} color='white' boxSize={8} />
          </Box>
          <Heading size='xl' fontWeight='800'>
            Create Account
          </Heading>
          <Text color='gray.500' fontSize='sm'>
            Join the MediCare HMS platform
          </Text>
        </VStack>

        <Box
          bg='white'
          p={8}
          borderRadius='2xl'
          shadow='lg'
          border='1px'
          borderColor='gray.100'
        >
          {error && (
            <Alert status='error' borderRadius='lg' mb={5} fontSize='sm'>
              <AlertIcon /> {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <VStack spacing={4}>
              <FormControl isInvalid={!!errors.name}>
                <FormLabel fontSize='sm' fontWeight='600'>
                  Full Name
                </FormLabel>
                <Input
                  placeholder='Dr. John Smith'
                  size='lg'
                  borderRadius='lg'
                  {...register("name", {
                    required: "Name is required",
                    minLength: {
                      value: 2,
                      message: "Name must be at least 2 characters",
                    },
                  })}
                />
                <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.email}>
                <FormLabel fontSize='sm' fontWeight='600'>
                  Email Address
                </FormLabel>
                <Input
                  type='email'
                  placeholder='john@hospital.com'
                  size='lg'
                  borderRadius='lg'
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^\S+@\S+\.\S+$/,
                      message: "Enter a valid email",
                    },
                  })}
                />
                <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.role}>
                <FormLabel fontSize='sm' fontWeight='600'>
                  Role
                </FormLabel>
                <Select
                  size='lg'
                  borderRadius='lg'
                  {...register("role", { required: "Role is required" })}
                >
                  <option value=''>Select your role</option>
                  <option value='patient'>Patient</option>
                  <option value='doctor'>Doctor</option>
                  <option value='staff'>Staff</option>
                </Select>
                <FormErrorMessage>{errors.role?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.password}>
                <FormLabel fontSize='sm' fontWeight='600'>
                  Password
                </FormLabel>
                <InputGroup size='lg'>
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder='Min. 6 characters'
                    borderRadius='lg'
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                      },
                    })}
                  />
                  <InputRightElement>
                    <IconButton
                      variant='ghost'
                      size='sm'
                      icon={showPassword ? <ViewOffIcon /> : <ViewIcon />}
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label='Toggle password'
                    />
                  </InputRightElement>
                </InputGroup>
                <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.confirmPassword}>
                <FormLabel fontSize='sm' fontWeight='600'>
                  Confirm Password
                </FormLabel>
                <Input
                  type='password'
                  placeholder='Repeat your password'
                  size='lg'
                  borderRadius='lg'
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (val) =>
                      val === password || "Passwords do not match",
                  })}
                />
                <FormErrorMessage>
                  {errors.confirmPassword?.message}
                </FormErrorMessage>
              </FormControl>

              <Button
                type='submit'
                colorScheme='blue'
                size='lg'
                w='full'
                borderRadius='lg'
                isLoading={isLoading}
                loadingText='Creating account...'
                fontWeight='700'
                mt={2}
              >
                Create Account
              </Button>
            </VStack>
          </form>

          <Text textAlign='center' fontSize='sm' color='gray.500' mt={5}>
            Already have an account?{" "}
            <ChakraLink
              as={Link}
              href='/login'
              color='blue.500'
              fontWeight='600'
            >
              Sign in
            </ChakraLink>
          </Text>
        </Box>
      </VStack>
    </Box>
  );
}
