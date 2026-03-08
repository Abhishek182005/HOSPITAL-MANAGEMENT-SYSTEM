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
  Textarea,
  SimpleGrid,
  VStack,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import api from "../../lib/api";

const statusColors = {
  Ordered: "blue",
  "Sample Collected": "purple",
  Processing: "orange",
  Completed: "green",
  Cancelled: "red",
};
const urgencyColors = {
  Routine: "gray",
  Urgent: "orange",
  "STAT/Critical": "red",
};

export default function LaboratoryPage() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const fetchTests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: pageSize });
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      const res = await api.get(`/lab?${params}`);
      setTests(res.data.data);
      setTotal(res.data.total);
    } catch {
      toast({
        title: "Failed to fetch lab tests",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, status, toast]);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  useEffect(() => {
    Promise.all([
      api.get("/patients?limit=100"),
      api.get("/doctors?limit=100"),
    ]).then(([pRes, dRes]) => {
      setPatients(pRes.data.data);
      setDoctors(dRes.data.data);
    });
  }, []);

  const openModal = () => {
    reset({});
    onOpen();
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await api.post("/lab", data);
      toast({ title: "Lab test ordered", status: "success", duration: 3000 });
      onClose();
      fetchTests();
    } catch (err) {
      toast({
        title: err.response?.data?.message || "Failed to order test",
        status: "error",
        duration: 4000,
      });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      header: "Test ID",
      accessor: "testId",
      render: (v) => (
        <Text fontWeight='700' fontSize='sm' color='purple.600'>
          {v}
        </Text>
      ),
    },
    {
      header: "Test Name",
      accessor: "testName",
      render: (v, row) => (
        <Box>
          <Text fontWeight='600' fontSize='sm'>
            {v}
          </Text>
          <Text fontSize='xs' color='gray.500'>
            {row.testCategory}
          </Text>
        </Box>
      ),
    },
    {
      header: "Patient",
      accessor: "patient",
      render: (v) => <Text fontSize='sm'>{v?.name || "—"}</Text>,
    },
    {
      header: "Ordered By",
      accessor: "orderedBy",
      render: (v) => <Text fontSize='sm'>{v?.name || "—"}</Text>,
    },
    {
      header: "Urgency",
      accessor: "urgency",
      render: (v) => (
        <Badge
          colorScheme={urgencyColors[v] || "gray"}
          borderRadius='full'
          px={2}
          fontSize='xs'
        >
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
      header: "Ordered",
      accessor: "createdAt",
      render: (v) => (
        <Text fontSize='sm'>{format(new Date(v), "MMM d, yyyy")}</Text>
      ),
    },
    {
      header: "Actions",
      accessor: "_id",
      render: (id, row) => (
        <Button
          size='xs'
          colorScheme='purple'
          variant='ghost'
          onClick={async () => {
            try {
              await api.patch(`/lab/${id}/status`, {
                status: "Sample Collected",
              });
              toast({
                title: "Status updated",
                status: "success",
                duration: 2000,
              });
              fetchTests();
            } catch {
              toast({ title: "Failed", status: "error", duration: 2000 });
            }
          }}
        >
          Update
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title='Laboratory'
        subtitle='Lab test orders and results'
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='purple'
            borderRadius='lg'
            onClick={openModal}
          >
            Order Test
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
            maxW='200px'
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
        data={tests}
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
        searchPlaceholder='Search lab tests...'
        emptyMessage='No lab tests found'
      />

      <Modal isOpen={isOpen} onClose={onClose} size='lg'>
        <ModalOverlay />
        <ModalContent borderRadius='2xl'>
          <ModalHeader>Order Lab Test</ModalHeader>
          <ModalCloseButton />
          <form onSubmit={handleSubmit(onSubmit)}>
            <ModalBody>
              <VStack spacing={4}>
                <SimpleGrid columns={2} spacing={4} w='full'>
                  <FormControl isInvalid={!!errors.patient}>
                    <FormLabel fontSize='sm'>Patient *</FormLabel>
                    <Select
                      {...register("patient", { required: "Required" })}
                      borderRadius='lg'
                      placeholder='Select patient'
                    >
                      {patients.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl isInvalid={!!errors.orderedBy}>
                    <FormLabel fontSize='sm'>Ordered By *</FormLabel>
                    <Select
                      {...register("orderedBy", { required: "Required" })}
                      borderRadius='lg'
                      placeholder='Select doctor'
                    >
                      {doctors.map((d) => (
                        <option key={d._id} value={d._id}>
                          Dr. {d.name}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl isInvalid={!!errors.testName}>
                    <FormLabel fontSize='sm'>Test Name *</FormLabel>
                    <Input
                      {...register("testName", { required: "Required" })}
                      borderRadius='lg'
                      placeholder='e.g. Complete Blood Count'
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel fontSize='sm'>Category</FormLabel>
                    <Select {...register("testCategory")} borderRadius='lg'>
                      {[
                        "Hematology",
                        "Biochemistry",
                        "Microbiology",
                        "Radiology",
                        "Pathology",
                        "Other",
                      ].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl>
                    <FormLabel fontSize='sm'>Urgency</FormLabel>
                    <Select {...register("urgency")} borderRadius='lg'>
                      <option value='Routine'>Routine</option>
                      <option value='Urgent'>Urgent</option>
                      <option value='STAT/Critical'>STAT/Critical</option>
                    </Select>
                  </FormControl>

                  <FormControl>
                    <FormLabel fontSize='sm'>Fee (₹)</FormLabel>
                    <Input
                      type='number'
                      {...register("fee")}
                      borderRadius='lg'
                      min={0}
                    />
                  </FormControl>
                </SimpleGrid>

                <FormControl w='full'>
                  <FormLabel fontSize='sm'>Clinical Notes</FormLabel>
                  <Textarea
                    {...register("clinicalNotes")}
                    borderRadius='lg'
                    rows={2}
                    placeholder='Any relevant clinical information...'
                  />
                </FormControl>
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
                colorScheme='purple'
                borderRadius='lg'
                isLoading={saving}
              >
                Order Test
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </DashboardLayout>
  );
}
