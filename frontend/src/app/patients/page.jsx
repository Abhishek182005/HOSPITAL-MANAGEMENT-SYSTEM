"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Button,
  Badge,
  HStack,
  Avatar,
  Box,
  Text,
  IconButton,
  Tooltip,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  VStack,
  useToast,
  Select,
  SimpleGrid,
} from "@chakra-ui/react";
import { AddIcon, ViewIcon, EditIcon, DeleteIcon } from "@chakra-ui/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import PageHeader from "../../components/common/PageHeader";
import api from "../../lib/api";

const STATUS_COLORS = {
  Active: "green",
  Admitted: "blue",
  Discharged: "gray",
  Inactive: "red",
};
const BLOOD_COLORS = {
  "A+": "red",
  "A-": "red",
  "B+": "blue",
  "B-": "blue",
  "AB+": "purple",
  "AB-": "purple",
  "O+": "orange",
  "O-": "orange",
};

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const router = useRouter();
  const toast = useToast();

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit });
      if (search) params.append("search", search);
      if (statusFilter) params.append("status", statusFilter);
      const { data } = await api.get(`/patients?${params}`);
      setPatients(data.data);
      setTotal(data.total);
    } catch (err) {
      toast({
        title: "Error fetching patients",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, toast]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this patient?")) return;
    try {
      await api.delete(`/patients/${id}`);
      toast({ title: "Patient deleted", status: "success", duration: 3000 });
      fetchPatients();
    } catch (err) {
      toast({
        title: "Error deleting patient",
        status: "error",
        duration: 3000,
      });
    }
  };

  const columns = [
    {
      key: "name",
      label: "Patient",
      render: (row) => (
        <HStack>
          <Avatar size='sm' name={row.name} bg='blue.400' />
          <Box>
            <Text fontWeight='600' fontSize='sm'>
              {row.name}
            </Text>
            <Text fontSize='xs' color='gray.500'>
              {row.patientId}
            </Text>
          </Box>
        </HStack>
      ),
    },
    {
      key: "age",
      label: "Age / Gender",
      render: (row) => (
        <Box>
          <Text fontSize='sm'>{row.age} years</Text>
          <Text fontSize='xs' color='gray.500'>
            {row.gender}
          </Text>
        </Box>
      ),
    },
    {
      key: "bloodGroup",
      label: "Blood Group",
      render: (row) => (
        <Badge
          colorScheme={BLOOD_COLORS[row.bloodGroup] || "gray"}
          borderRadius='full'
          px={2}
        >
          {row.bloodGroup}
        </Badge>
      ),
    },
    {
      key: "contact",
      label: "Contact",
      render: (row) => <Text fontSize='sm'>{row.contact?.phone}</Text>,
    },
    {
      key: "assignedDoctor",
      label: "Doctor",
      render: (row) => (
        <Text fontSize='sm'>{row.assignedDoctor?.name || "—"}</Text>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge colorScheme={STATUS_COLORS[row.status] || "gray"} fontSize='xs'>
          {row.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <HStack spacing={1}>
          <Tooltip label='View'>
            <IconButton
              icon={<ViewIcon />}
              size='xs'
              variant='ghost'
              colorScheme='blue'
              as={Link}
              href={`/patients/${row._id}`}
              aria-label='View'
            />
          </Tooltip>
          <Tooltip label='Edit'>
            <IconButton
              icon={<EditIcon />}
              size='xs'
              variant='ghost'
              colorScheme='green'
              as={Link}
              href={`/patients/${row._id}/edit`}
              aria-label='Edit'
            />
          </Tooltip>
          <Tooltip label='Delete'>
            <IconButton
              icon={<DeleteIcon />}
              size='xs'
              variant='ghost'
              colorScheme='red'
              onClick={() => handleDelete(row._id)}
              aria-label='Delete'
            />
          </Tooltip>
        </HStack>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title='Patients'
        subtitle={`${total} patients registered`}
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='blue'
            borderRadius='lg'
            as={Link}
            href='/patients/new'
          >
            Add Patient
          </Button>
        }
      />

      {/* Filters */}
      <HStack mb={4} spacing={3} flexWrap='wrap'>
        <Select
          placeholder='All Statuses'
          size='sm'
          w='160px'
          borderRadius='lg'
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          {["Active", "Admitted", "Discharged", "Inactive"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </HStack>

      <DataTable
        columns={columns}
        data={patients}
        isLoading={loading}
        total={total}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(l) => {
          setLimit(l);
          setPage(1);
        }}
        onSearch={(q) => {
          setSearch(q);
          setPage(1);
        }}
        searchPlaceholder='Search patients...'
      />
    </DashboardLayout>
  );
}
