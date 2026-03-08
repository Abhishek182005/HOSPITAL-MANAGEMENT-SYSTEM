"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  HStack,
  Select,
  Text,
  Badge,
  useToast,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  FormControl,
  FormLabel,
  Input,
  NumberInput,
  NumberInputField,
  SimpleGrid,
  VStack,
} from "@chakra-ui/react";
import { AddIcon, WarningIcon } from "@chakra-ui/icons";
import { format, parseISO } from "date-fns";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import api from "../../lib/api";

const categoryColors = {
  Tablet: "blue",
  Capsule: "teal",
  Syrup: "purple",
  Injection: "orange",
  Ointment: "pink",
  Other: "gray",
};

export default function PharmacyPage() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: pageSize });
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      const res = await api.get(`/pharmacy?${params}`);
      setMedicines(res.data.data);
      setTotal(res.data.total);
    } catch {
      toast({
        title: "Failed to fetch medicines",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, category, toast]);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  const openModal = (medicine = null) => {
    setEditing(medicine);
    reset(
      medicine
        ? {
            name: medicine.name,
            generic: medicine.generic,
            category: medicine.category,
            manufacturer: medicine.manufacturer,
            quantity: medicine.quantity,
            unitPrice: medicine.unitPrice,
            reorderLevel: medicine.reorderLevel,
            expiryDate: medicine.expiryDate
              ? format(parseISO(medicine.expiryDate), "yyyy-MM-dd")
              : "",
          }
        : {},
    );
    onOpen();
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/pharmacy/${editing._id}`, {
          ...data,
          quantity: Number(data.quantity),
          unitPrice: Number(data.unitPrice),
          reorderLevel: Number(data.reorderLevel),
        });
        toast({ title: "Medicine updated", status: "success", duration: 3000 });
      } else {
        await api.post("/pharmacy", {
          ...data,
          quantity: Number(data.quantity),
          unitPrice: Number(data.unitPrice),
          reorderLevel: Number(data.reorderLevel),
        });
        toast({ title: "Medicine added", status: "success", duration: 3000 });
      }
      onClose();
      fetchMedicines();
    } catch (err) {
      toast({
        title: err.response?.data?.message || "Failed to save",
        status: "error",
        duration: 4000,
      });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      header: "Medicine",
      accessor: "name",
      render: (v, row) => (
        <Box>
          <Text fontWeight='600' fontSize='sm'>
            {v}
          </Text>
          <Text fontSize='xs' color='gray.500'>
            {row.generic}
          </Text>
        </Box>
      ),
    },
    {
      header: "Category",
      accessor: "category",
      render: (v) => (
        <Badge
          colorScheme={categoryColors[v] || "gray"}
          borderRadius='full'
          px={2}
        >
          {v}
        </Badge>
      ),
    },
    { header: "Manufacturer", accessor: "manufacturer" },
    {
      header: "Stock",
      accessor: "quantity",
      render: (v, row) => (
        <HStack spacing={1}>
          {v <= (row.reorderLevel || 10) && (
            <WarningIcon color='orange.400' w={3} h={3} />
          )}
          <Text
            fontWeight='600'
            fontSize='sm'
            color={v <= (row.reorderLevel || 10) ? "orange.500" : "gray.700"}
          >
            {v}
          </Text>
        </HStack>
      ),
    },
    {
      header: "Price",
      accessor: "unitPrice",
      render: (v) => <Text fontSize='sm'>₹{v?.toLocaleString()}</Text>,
    },
    {
      header: "Expiry",
      accessor: "expiryDate",
      render: (v) =>
        v ? <Text fontSize='sm'>{format(parseISO(v), "MMM yyyy")}</Text> : "—",
    },
    {
      header: "Actions",
      accessor: "_id",
      render: (id, row) => (
        <HStack spacing={2}>
          <Button
            size='xs'
            colorScheme='blue'
            variant='ghost'
            onClick={() => openModal(row)}
          >
            Edit
          </Button>
        </HStack>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title='Pharmacy'
        subtitle='Medicine inventory management'
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='blue'
            borderRadius='lg'
            onClick={() => openModal()}
          >
            Add Medicine
          </Button>
        }
      />

      <Box
        bg='white'
        borderRadius='2xl'
        shadow='sm'
        border='1px'
        borderColor='gray.100'
        p={4}
        mb={4}
      >
        <HStack spacing={3}>
          <Select
            placeholder='All Categories'
            size='sm'
            borderRadius='lg'
            maxW='180px'
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            {Object.keys(categoryColors).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </HStack>
      </Box>

      <DataTable
        columns={columns}
        data={medicines}
        loading={loading}
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder='Search medicines...'
        emptyMessage='No medicines found'
      />

      {/* Add/Edit Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size='lg'>
        <ModalOverlay />
        <ModalContent borderRadius='2xl'>
          <ModalHeader>
            {editing ? "Edit Medicine" : "Add Medicine"}
          </ModalHeader>
          <ModalCloseButton />
          <form onSubmit={handleSubmit(onSubmit)}>
            <ModalBody>
              <VStack spacing={4}>
                <SimpleGrid columns={2} spacing={4} w='full'>
                  <FormControl isInvalid={!!errors.name}>
                    <FormLabel fontSize='sm'>Name *</FormLabel>
                    <Input
                      {...register("name", { required: "Required" })}
                      borderRadius='lg'
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Generic Name</FormLabel>
                    <Input {...register("generic")} borderRadius='lg' />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Category</FormLabel>
                    <Select {...register("category")} borderRadius='lg'>
                      {Object.keys(categoryColors).map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Manufacturer</FormLabel>
                    <Input {...register("manufacturer")} borderRadius='lg' />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Quantity</FormLabel>
                    <Input
                      type='number'
                      {...register("quantity")}
                      borderRadius='lg'
                      min={0}
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Unit Price (₹)</FormLabel>
                    <Input
                      type='number'
                      {...register("unitPrice")}
                      borderRadius='lg'
                      min={0}
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Reorder Level</FormLabel>
                    <Input
                      type='number'
                      {...register("reorderLevel")}
                      borderRadius='lg'
                      min={0}
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Expiry Date</FormLabel>
                    <Input
                      type='date'
                      {...register("expiryDate")}
                      borderRadius='lg'
                    />
                  </FormControl>
                </SimpleGrid>
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button
                variant='outline'
                mr={3}
                borderRadius='lg'
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                colorScheme='blue'
                borderRadius='lg'
                isLoading={saving}
              >
                {editing ? "Update" : "Add Medicine"}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </DashboardLayout>
  );
}
