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
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { format } from "date-fns";
import Link from "next/link";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import api from "../../lib/api";

const statusColors = {
  Pending: "orange",
  Partial: "blue",
  Paid: "green",
  Overdue: "red",
  Cancelled: "gray",
};

export default function BillingPage() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const toast = useToast();

  const fetchBills = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: pageSize });
      if (search) params.set("search", search);
      if (status) params.set("paymentStatus", status);
      const res = await api.get(`/billing?${params}`);
      setBills(res.data.data);
      setTotal(res.data.total);
    } catch {
      toast({
        title: "Failed to fetch bills",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, status, toast]);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  const columns = [
    {
      header: "Bill ID",
      accessor: "billId",
      render: (v) => (
        <Text fontWeight='700' fontSize='sm' color='blue.600'>
          {v}
        </Text>
      ),
    },
    {
      header: "Patient",
      accessor: "patient",
      render: (v) => <Text fontSize='sm'>{v?.name || "—"}</Text>,
    },
    {
      header: "Date",
      accessor: "createdAt",
      render: (v) => (
        <Text fontSize='sm'>{format(new Date(v), "MMM d, yyyy")}</Text>
      ),
    },
    {
      header: "Total Amount",
      accessor: "totalAmount",
      render: (v) => (
        <Text fontWeight='600' fontSize='sm'>
          ₹{v?.toLocaleString()}
        </Text>
      ),
    },
    {
      header: "Paid",
      accessor: "paidAmount",
      render: (v) => (
        <Text fontSize='sm' color='green.600'>
          ₹{v?.toLocaleString() || 0}
        </Text>
      ),
    },
    {
      header: "Due",
      accessor: "dueAmount",
      render: (v) => (
        <Text fontSize='sm' color={v > 0 ? "red.500" : "gray.500"}>
          ₹{v?.toLocaleString() || 0}
        </Text>
      ),
    },
    {
      header: "Status",
      accessor: "paymentStatus",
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
      render: (id) => (
        <HStack spacing={2}>
          <Button
            size='xs'
            colorScheme='blue'
            variant='ghost'
            as={Link}
            href={`/billing/${id}`}
          >
            View
          </Button>
          <Button
            size='xs'
            colorScheme='green'
            variant='ghost'
            as={Link}
            href={`/billing/${id}/payment`}
          >
            Pay
          </Button>
        </HStack>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title='Billing'
        subtitle={`${total} total bills`}
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='blue'
            borderRadius='lg'
            as={Link}
            href='/billing/new'
          >
            Create Bill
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
        data={bills}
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
        searchPlaceholder='Search bills...'
        emptyMessage='No bills found'
      />
    </DashboardLayout>
  );
}
