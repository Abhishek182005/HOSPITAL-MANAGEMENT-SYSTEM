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
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { format } from "date-fns";
import Link from "next/link";
import { useRef } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import api from "../../lib/api";

const statusColors = {
  Scheduled: "blue",
  Confirmed: "teal",
  "In Progress": "purple",
  Completed: "green",
  Cancelled: "red",
  "No Show": "orange",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef();
  const toast = useToast();

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: pageSize });
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      const res = await api.get(`/appointments?${params}`);
      setAppointments(res.data.data);
      setTotal(res.data.total);
    } catch {
      toast({
        title: "Failed to fetch appointments",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, status, toast]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCancel = async () => {
    try {
      await api.patch(`/appointments/${cancellingId}/cancel`);
      toast({
        title: "Appointment cancelled",
        status: "success",
        duration: 3000,
      });
      onClose();
      fetchAppointments();
    } catch {
      toast({ title: "Failed to cancel", status: "error", duration: 3000 });
    }
  };

  const columns = [
    {
      header: "Appointment ID",
      accessor: "appointmentId",
      render: (v) => (
        <Text fontWeight='600' fontSize='sm' color='blue.600'>
          {v}
        </Text>
      ),
    },
    {
      header: "Patient",
      accessor: "patient",
      render: (v) => (
        <Text fontSize='sm' fontWeight='500'>
          {v?.name || "—"}
        </Text>
      ),
    },
    {
      header: "Doctor",
      accessor: "doctor",
      render: (v) => <Text fontSize='sm'>{v?.name || "—"}</Text>,
    },
    {
      header: "Date & Time",
      accessor: "appointmentDate",
      render: (v, row) => (
        <Box>
          <Text fontSize='sm' fontWeight='500'>
            {format(new Date(v), "MMM d, yyyy")}
          </Text>
          <Text fontSize='xs' color='gray.500'>
            {row.appointmentTime}
          </Text>
        </Box>
      ),
    },
    {
      header: "Type",
      accessor: "type",
      render: (v) => (
        <Badge colorScheme='purple' borderRadius='full' px={2} fontSize='xs'>
          {v}
        </Badge>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (v) => (
        <Badge
          colorScheme={statusColors[v] || "gray"}
          borderRadius='full'
          px={2}
        >
          {v}
        </Badge>
      ),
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
            as={Link}
            href={`/appointments/${id}`}
          >
            View
          </Button>
          {row.status !== "Cancelled" && row.status !== "Completed" && (
            <Button
              size='xs'
              colorScheme='red'
              variant='ghost'
              onClick={() => {
                setCancellingId(id);
                onOpen();
              }}
            >
              Cancel
            </Button>
          )}
        </HStack>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title='Appointments'
        subtitle={`${total} total appointments`}
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='blue'
            borderRadius='lg'
            as={Link}
            href='/appointments/new'
          >
            Book Appointment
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
            placeholder='All Statuses'
            size='sm'
            borderRadius='lg'
            maxW='180px'
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            {Object.keys(statusColors).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </HStack>
      </Box>

      <DataTable
        columns={columns}
        data={appointments}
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
        searchPlaceholder='Search appointments...'
        emptyMessage='No appointments found'
      />

      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent borderRadius='2xl'>
            <AlertDialogHeader fontSize='lg' fontWeight='bold'>
              Cancel Appointment
            </AlertDialogHeader>
            <AlertDialogBody>
              Are you sure you want to cancel this appointment?
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose} borderRadius='lg'>
                Keep
              </Button>
              <Button
                colorScheme='red'
                onClick={handleCancel}
                ml={3}
                borderRadius='lg'
              >
                Cancel Appointment
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </DashboardLayout>
  );
}
