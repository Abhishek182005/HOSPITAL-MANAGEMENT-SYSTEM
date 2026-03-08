"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  HStack,
  Select,
  Text,
  Badge,
  Avatar,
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
  SimpleGrid,
  VStack,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import api from "../../lib/api";

const ROLES = [
  "Nurse",
  "Lab Technician",
  "Receptionist",
  "Pharmacist",
  "Admin Staff",
  "Janitor",
  "Security",
  "Other",
];
const SHIFTS = ["Morning", "Afternoon", "Night", "Rotating"];

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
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

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: pageSize });
      if (search) params.set("search", search);
      if (role) params.set("role", role);
      const res = await api.get(`/staff?${params}`);
      setStaff(res.data.data);
      setTotal(res.data.total);
    } catch {
      toast({
        title: "Failed to fetch staff",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, role, toast]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const openModal = (member = null) => {
    setEditing(member);
    reset(
      member
        ? {
            name: member.name,
            role: member.role,
            department: member.department,
            email: member.email,
            phone: member.phone,
            shift: member.shift,
            basicSalary: member.salary?.basic,
          }
        : {},
    );
    onOpen();
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const payload = {
        ...data,
        salary: { basic: Number(data.basicSalary || 0) },
      };
      if (editing) {
        await api.put(`/staff/${editing._id}`, payload);
        toast({
          title: "Staff member updated",
          status: "success",
          duration: 3000,
        });
      } else {
        await api.post("/staff", { ...payload, password: data.password });
        toast({
          title: "Staff member added",
          status: "success",
          duration: 3000,
        });
      }
      onClose();
      fetchStaff();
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
      header: "Staff Member",
      accessor: "name",
      render: (v, row) => (
        <HStack spacing={3}>
          <Avatar size='sm' name={v} bg='orange.400' />
          <Box>
            <Text fontWeight='600' fontSize='sm'>
              {v}
            </Text>
            <Text fontSize='xs' color='gray.500'>
              {row.staffId}
            </Text>
          </Box>
        </HStack>
      ),
    },
    {
      header: "Role",
      accessor: "role",
      render: (v) => (
        <Badge colorScheme='orange' borderRadius='full' px={2}>
          {v}
        </Badge>
      ),
    },
    { header: "Department", accessor: "department" },
    {
      header: "Shift",
      accessor: "shift",
      render: (v) => (
        <Badge colorScheme='blue' variant='outline' borderRadius='full' px={2}>
          {v || "—"}
        </Badge>
      ),
    },
    { header: "Email", accessor: "email" },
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
        title='Staff'
        subtitle={`${total} staff members`}
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='orange'
            borderRadius='lg'
            onClick={() => openModal()}
          >
            Add Staff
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
            placeholder='All Roles'
            size='sm'
            borderRadius='lg'
            maxW='200px'
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </HStack>
      </Box>

      <DataTable
        columns={columns}
        data={staff}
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
        searchPlaceholder='Search staff...'
        emptyMessage='No staff found'
      />

      <Modal isOpen={isOpen} onClose={onClose} size='lg'>
        <ModalOverlay />
        <ModalContent borderRadius='2xl'>
          <ModalHeader>
            {editing ? "Edit Staff Member" : "Add Staff Member"}
          </ModalHeader>
          <ModalCloseButton />
          <form onSubmit={handleSubmit(onSubmit)}>
            <ModalBody>
              <VStack spacing={4}>
                <SimpleGrid columns={2} spacing={4} w='full'>
                  <FormControl isInvalid={!!errors.name}>
                    <FormLabel fontSize='sm'>Full Name *</FormLabel>
                    <Input
                      {...register("name", { required: "Required" })}
                      borderRadius='lg'
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Role</FormLabel>
                    <Select {...register("role")} borderRadius='lg'>
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Department</FormLabel>
                    <Input {...register("department")} borderRadius='lg' />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Shift</FormLabel>
                    <Select {...register("shift")} borderRadius='lg'>
                      {SHIFTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl isInvalid={!!errors.email}>
                    <FormLabel fontSize='sm'>Email *</FormLabel>
                    <Input
                      type='email'
                      {...register("email", { required: "Required" })}
                      borderRadius='lg'
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Phone</FormLabel>
                    <Input {...register("phone")} borderRadius='lg' />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Basic Salary (₹)</FormLabel>
                    <Input
                      type='number'
                      {...register("basicSalary")}
                      borderRadius='lg'
                      min={0}
                    />
                  </FormControl>
                  {!editing && (
                    <FormControl isInvalid={!!errors.password}>
                      <FormLabel fontSize='sm'>Password *</FormLabel>
                      <Input
                        type='password'
                        {...register("password", { required: !editing })}
                        borderRadius='lg'
                      />
                    </FormControl>
                  )}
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
                colorScheme='orange'
                borderRadius='lg'
                isLoading={saving}
              >
                {editing ? "Update" : "Add Staff"}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </DashboardLayout>
  );
}
