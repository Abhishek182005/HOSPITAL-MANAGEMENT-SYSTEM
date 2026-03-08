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
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import Link from "next/link";
import { useRef } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import api from "../../lib/api";

const DEPARTMENTS = [
  "All",
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "General Surgery",
  "Gynecology",
  "Dermatology",
  "ENT",
  "Radiology",
];

const statusColors = {
  Available: "green",
  Busy: "orange",
  "Off Duty": "gray",
  "On Leave": "red",
};

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef();
  const toast = useToast();

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: pageSize });
      if (search) params.set("search", search);
      if (department) params.set("department", department);
      const res = await api.get(`/doctors?${params}`);
      setDoctors(res.data.data);
      setTotal(res.data.total);
    } catch {
      toast({
        title: "Failed to fetch doctors",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, department, toast]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleDelete = async () => {
    try {
      await api.delete(`/doctors/${deletingId}`);
      toast({ title: "Doctor removed", status: "success", duration: 3000 });
      onClose();
      fetchDoctors();
    } catch {
      toast({
        title: "Failed to remove doctor",
        status: "error",
        duration: 3000,
      });
    }
  };

  const columns = [
    {
      header: "Doctor",
      accessor: "name",
      render: (v, row) => (
        <HStack spacing={3}>
          <Avatar size='sm' name={row.name} bg='teal.500' />
          <Box>
            <Text fontWeight='600' fontSize='sm'>
              {row.name}
            </Text>
            <Text fontSize='xs' color='gray.500'>
              {row.doctorId}
            </Text>
          </Box>
        </HStack>
      ),
    },
    { header: "Department", accessor: "department" },
    { header: "Specialization", accessor: "specialization" },
    {
      header: "Fee",
      accessor: "consultationFee",
      render: (v) => `₹${v?.toLocaleString() || "—"}`,
    },
    {
      header: "Status",
      accessor: "availabilityStatus",
      render: (v) => (
        <Badge
          colorScheme={statusColors[v] || "gray"}
          borderRadius='full'
          px={2}
        >
          {v || "Available"}
        </Badge>
      ),
    },
    {
      header: "Actions",
      accessor: "_id",
      render: (id) => (
        <HStack spacing={2}>
          <Button
            size='xs'
            colorScheme='blue'
            variant='ghost'
            as={Link}
            href={`/doctors/${id}`}
          >
            View
          </Button>
          <Button
            size='xs'
            colorScheme='yellow'
            variant='ghost'
            as={Link}
            href={`/doctors/${id}/edit`}
          >
            Edit
          </Button>
          <Button
            size='xs'
            colorScheme='red'
            variant='ghost'
            onClick={() => {
              setDeletingId(id);
              onOpen();
            }}
          >
            Delete
          </Button>
        </HStack>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title='Doctors'
        subtitle={`${total} doctors registered`}
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='blue'
            borderRadius='lg'
            as={Link}
            href='/doctors/new'
          >
            Add Doctor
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
            placeholder='All Departments'
            size='sm'
            borderRadius='lg'
            maxW='220px'
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
          >
            {DEPARTMENTS.slice(1).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </HStack>
      </Box>

      <DataTable
        columns={columns}
        data={doctors}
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
        searchPlaceholder='Search doctors...'
        emptyMessage='No doctors found'
      />

      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent borderRadius='2xl'>
            <AlertDialogHeader fontSize='lg' fontWeight='bold'>
              Remove Doctor
            </AlertDialogHeader>
            <AlertDialogBody>
              Are you sure? This action cannot be undone.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose} borderRadius='lg'>
                Cancel
              </Button>
              <Button
                colorScheme='red'
                onClick={handleDelete}
                ml={3}
                borderRadius='lg'
              >
                Remove
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </DashboardLayout>
  );
}
