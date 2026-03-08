"use client";

import {
  Box,
  VStack,
  HStack,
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
  Divider,
  Icon,
  useToast,
  FormErrorMessage,
  Link as ChakraLink,
} from "@chakra-ui/react";
import { ViewIcon, ViewOffIcon } from "@chakra-ui/icons";
import { MdLocalHospital } from "react-icons/md";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../../store/authStore";
import { login } from "../../../lib/auth";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const { setUser } = useAuthStore();
  const router = useRouter();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    setError("");
    try {
      const result = await login(data.email, data.password);
      setUser(result.user, result.token);
      toast({
        title: "Welcome back!",
        description: `Logged in as ${result.user.name}`,
        status: "success",
        duration: 3000,
      });
      router.push("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid credentials. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box w='full' maxW='420px'>
      <VStack spacing={8} align='stretch'>
        {/* Logo */}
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
            MediCare HMS
          </Heading>
          <Text color='gray.500' fontSize='sm'>
            Sign in to your account
          </Text>
        </VStack>

        {/* Form Card */}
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
              <AlertIcon />
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <VStack spacing={5}>
              <FormControl isInvalid={!!errors.email}>
                <FormLabel fontSize='sm' fontWeight='600'>
                  Email Address
                </FormLabel>
                <Input
                  type='email'
                  placeholder='doctor@hospital.com'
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

              <FormControl isInvalid={!!errors.password}>
                <FormLabel fontSize='sm' fontWeight='600'>
                  Password
                </FormLabel>
                <InputGroup size='lg'>
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder='••••••••'
                    borderRadius='lg'
                    {...register("password", {
                      required: "Password is required",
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

              <Button
                type='submit'
                colorScheme='blue'
                size='lg'
                w='full'
                borderRadius='lg'
                isLoading={isLoading}
                loadingText='Signing in...'
                fontWeight='700'
              >
                Sign In
              </Button>
            </VStack>
          </form>

          <Divider my={5} />
          <Text textAlign='center' fontSize='sm' color='gray.500'>
            Don&apos;t have an account?{" "}
            <ChakraLink
              as={Link}
              href='/register'
              color='blue.500'
              fontWeight='600'
            >
              Register here
            </ChakraLink>
          </Text>
        </Box>

        {/* Demo credentials */}
        <Box
          bg='blue.50'
          p={4}
          borderRadius='xl'
          border='1px'
          borderColor='blue.100'
        >
          <Text fontSize='xs' fontWeight='700' color='blue.700' mb={2}>
            Demo Credentials
          </Text>
          <VStack spacing={1} align='stretch'>
            {[
              { role: "Admin", email: "admin@hospital.com" },
              { role: "Doctor", email: "doctor@hospital.com" },
              { role: "Staff", email: "staff@hospital.com" },
            ].map((cred) => (
              <Text key={cred.role} fontSize='xs' color='blue.600'>
                <Text as='span' fontWeight='600'>
                  {cred.role}:
                </Text>{" "}
                {cred.email} / password123
              </Text>
            ))}
          </VStack>
        </Box>
      </VStack>
    </Box>
  );
}
