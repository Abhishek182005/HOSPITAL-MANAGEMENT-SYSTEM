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
  Divider,
  Text,
  IconButton,
  NumberInput,
  NumberInputField,
} from "@chakra-ui/react";
import { AddIcon, DeleteIcon } from "@chakra-ui/icons";
import { useForm, useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../../components/layout/DashboardLayout";
import PageHeader from "../../../components/common/PageHeader";
import api from "../../../lib/api";

export default function NewBillPage() {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      items: [
        {
          description: "",
          category: "Consultation",
          quantity: 1,
          unitPrice: 0,
        },
      ],
      taxRate: 0,
      discount: 0,
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  const toast = useToast();
  const router = useRouter();

  const items = watch("items");
  const taxRate = Number(watch("taxRate") || 0);
  const discount = Number(watch("discount") || 0);
  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  );
  const taxAmount = (subtotal * taxRate) / 100;
  const totalAmount = subtotal + taxAmount - discount;

  useEffect(() => {
    api.get("/patients?limit=100").then((res) => setPatients(res.data.data));
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post("/billing", {
        ...data,
        taxRate: Number(data.taxRate || 0),
        discount: Number(data.discount || 0),
        items: data.items.map((i) => ({
          ...i,
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
        })),
      });
      toast({
        title: "Bill created successfully",
        status: "success",
        duration: 3000,
      });
      router.push("/billing");
    } catch (err) {
      toast({
        title: err.response?.data?.message || "Failed to create bill",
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
        title='Create Bill'
        subtitle='Generate a new patient bill'
        backHref='/billing'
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
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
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

              <FormControl>
                <FormLabel fontSize='sm'>Due Date</FormLabel>
                <Input type='date' {...register("dueDate")} borderRadius='lg' />
              </FormControl>
            </SimpleGrid>

            <Divider />

            {/* Bill Items */}
            <Box>
              <HStack justify='space-between' mb={4}>
                <Text fontWeight='700' color='blue.600' fontSize='sm'>
                  BILL ITEMS
                </Text>
                <Button
                  size='sm'
                  leftIcon={<AddIcon />}
                  colorScheme='blue'
                  variant='outline'
                  borderRadius='lg'
                  onClick={() =>
                    append({
                      description: "",
                      category: "Consultation",
                      quantity: 1,
                      unitPrice: 0,
                    })
                  }
                >
                  Add Item
                </Button>
              </HStack>

              <VStack spacing={3} align='stretch'>
                {fields.map((field, index) => (
                  <SimpleGrid
                    key={field.id}
                    columns={{ base: 1, md: 5 }}
                    spacing={3}
                    p={4}
                    bg='gray.50'
                    borderRadius='lg'
                  >
                    <FormControl gridColumn={{ md: "span 2" }}>
                      <FormLabel fontSize='xs'>Description *</FormLabel>
                      <Input
                        {...register(`items.${index}.description`, {
                          required: true,
                        })}
                        placeholder='e.g. Consultation Fee'
                        borderRadius='lg'
                        size='sm'
                        bg='white'
                      />
                    </FormControl>

                    <FormControl>
                      <FormLabel fontSize='xs'>Category</FormLabel>
                      <Select
                        {...register(`items.${index}.category`)}
                        size='sm'
                        borderRadius='lg'
                        bg='white'
                      >
                        {[
                          "Consultation",
                          "Medicine",
                          "Lab Test",
                          "Surgery",
                          "Room Charges",
                          "Other",
                        ].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </Select>
                    </FormControl>

                    <FormControl>
                      <FormLabel fontSize='xs'>Qty × Price</FormLabel>
                      <HStack>
                        <Input
                          type='number'
                          {...register(`items.${index}.quantity`)}
                          size='sm'
                          borderRadius='lg'
                          bg='white'
                          min={1}
                          defaultValue={1}
                        />
                        <Input
                          type='number'
                          {...register(`items.${index}.unitPrice`)}
                          size='sm'
                          borderRadius='lg'
                          bg='white'
                          min={0}
                          placeholder='0'
                        />
                      </HStack>
                    </FormControl>

                    <HStack align='flex-end'>
                      <Text fontWeight='600' fontSize='sm'>
                        ₹
                        {(
                          Number(items[index]?.quantity || 0) *
                          Number(items[index]?.unitPrice || 0)
                        ).toLocaleString()}
                      </Text>
                      {fields.length > 1 && (
                        <IconButton
                          icon={<DeleteIcon />}
                          size='sm'
                          colorScheme='red'
                          variant='ghost'
                          borderRadius='lg'
                          onClick={() => remove(index)}
                        />
                      )}
                    </HStack>
                  </SimpleGrid>
                ))}
              </VStack>
            </Box>

            <Divider />

            {/* Totals */}
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <Box />
              <VStack
                spacing={3}
                align='stretch'
                p={4}
                bg='blue.50'
                borderRadius='xl'
              >
                <HStack justify='space-between'>
                  <Text fontSize='sm'>Subtotal</Text>
                  <Text fontWeight='600'>₹{subtotal.toLocaleString()}</Text>
                </HStack>
                <HStack justify='space-between'>
                  <HStack spacing={2}>
                    <Text fontSize='sm'>Tax (%)</Text>
                    <Input
                      type='number'
                      {...register("taxRate")}
                      size='xs'
                      w='60px'
                      borderRadius='lg'
                      bg='white'
                      min={0}
                      max={100}
                    />
                  </HStack>
                  <Text fontWeight='600'>₹{taxAmount.toLocaleString()}</Text>
                </HStack>
                <HStack justify='space-between'>
                  <HStack spacing={2}>
                    <Text fontSize='sm'>Discount (₹)</Text>
                    <Input
                      type='number'
                      {...register("discount")}
                      size='xs'
                      w='70px'
                      borderRadius='lg'
                      bg='white'
                      min={0}
                    />
                  </HStack>
                  <Text fontWeight='600' color='green.600'>
                    -₹{discount.toLocaleString()}
                  </Text>
                </HStack>
                <Divider />
                <HStack justify='space-between'>
                  <Text fontWeight='700' fontSize='lg'>
                    Total
                  </Text>
                  <Text fontWeight='800' fontSize='lg' color='blue.700'>
                    ₹{totalAmount.toLocaleString()}
                  </Text>
                </HStack>
              </VStack>
            </SimpleGrid>

            <HStack justify='flex-end' spacing={3} pt={2}>
              <Button
                variant='outline'
                borderRadius='lg'
                px={8}
                onClick={() => router.push("/billing")}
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
                Create Bill
              </Button>
            </HStack>
          </VStack>
        </form>
      </Box>
    </DashboardLayout>
  );
}
