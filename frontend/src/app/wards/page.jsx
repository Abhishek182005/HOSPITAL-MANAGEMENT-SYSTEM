"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  HStack,
  Text,
  Badge,
  SimpleGrid,
  VStack,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Progress,
  useToast,
  useDisclosure,
  Spinner,
  Center,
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
  Select,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import api from "../../lib/api";

const typeColors = {
  General: "blue",
  ICU: "red",
  Pediatric: "green",
  Maternity: "pink",
  Emergency: "orange",
  Surgical: "purple",
};

export default function WardsPage() {
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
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

  const fetchWards = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: pageSize });
      if (search) params.set("search", search);
      const res = await api.get(`/wards?${params}`);
      setWards(res.data.data);
      setTotal(res.data.total);
    } catch {
      toast({
        title: "Failed to fetch wards",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, toast]);

  useEffect(() => {
    fetchWards();
  }, [fetchWards]);

  const totalBeds = wards.reduce((s, w) => s + (w.totalBeds || 0), 0);
  const occupiedBeds = wards.reduce(
    (s, w) => s + (w.beds?.filter((b) => b.status === "Occupied").length || 0),
    0,
  );
  const availableBeds = totalBeds - occupiedBeds;
  const occupancyRate = totalBeds
    ? Math.round((occupiedBeds / totalBeds) * 100)
    : 0;

  const openModal = (ward = null) => {
    setEditing(ward);
    reset(
      ward
        ? {
            name: ward.name,
            type: ward.type,
            floor: ward.floor,
            totalBeds: ward.totalBeds,
            nurseInCharge: ward.nurseInCharge,
          }
        : {},
    );
    onOpen();
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const payload = { ...data, totalBeds: Number(data.totalBeds) };
      if (editing) {
        await api.put(`/wards/${editing._id}`, payload);
        toast({ title: "Ward updated", status: "success", duration: 3000 });
      } else {
        await api.post("/wards", payload);
        toast({ title: "Ward created", status: "success", duration: 3000 });
      }
      onClose();
      fetchWards();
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
      header: "Ward",
      accessor: "name",
      render: (v, row) => (
        <Box>
          <Text fontWeight='600' fontSize='sm'>
            {v}
          </Text>
          <Text fontSize='xs' color='gray.500'>
            {row.wardId}
          </Text>
        </Box>
      ),
    },
    {
      header: "Type",
      accessor: "type",
      render: (v) => (
        <Badge colorScheme={typeColors[v] || "gray"} borderRadius='full' px={2}>
          {v}
        </Badge>
      ),
    },
    { header: "Floor", accessor: "floor" },
    {
      header: "Beds",
      accessor: "totalBeds",
      render: (v, row) => {
        const occupied =
          row.beds?.filter((b) => b.status === "Occupied").length || 0;
        const pct = v ? Math.round((occupied / v) * 100) : 0;
        return (
          <Box minW='120px'>
            <HStack justify='space-between' mb={1}>
              <Text fontSize='xs'>
                {occupied}/{v} occupied
              </Text>
              <Text fontSize='xs' fontWeight='600'>
                {pct}%
              </Text>
            </HStack>
            <Progress
              value={pct}
              size='sm'
              colorScheme={pct > 90 ? "red" : pct > 70 ? "orange" : "green"}
              borderRadius='full'
            />
          </Box>
        );
      },
    },
    { header: "Nurse in Charge", accessor: "nurseInCharge" },
    {
      header: "Actions",
      accessor: "_id",
      render: (id, row) => (
        <Button
          size='xs'
          colorScheme='blue'
          variant='ghost'
          onClick={() => openModal(row)}
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title='Wards & Beds'
        subtitle='Ward and bed management'
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='blue'
            borderRadius='lg'
            onClick={() => openModal()}
          >
            Add Ward
          </Button>
        }
      />

      {/* Summary Stats */}
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={6}>
        {[
          { label: "Total Beds", value: totalBeds, color: "blue" },
          { label: "Occupied", value: occupiedBeds, color: "red" },
          { label: "Available", value: availableBeds, color: "green" },
          {
            label: "Occupancy Rate",
            value: `${occupancyRate}%`,
            color: "orange",
          },
        ].map((s) => (
          <Box
            key={s.label}
            bg='white'
            borderRadius='2xl'
            shadow='sm'
            border='1px'
            borderColor='gray.100'
            p={5}
          >
            <Stat>
              <StatLabel fontSize='xs' color='gray.500'>
                {s.label}
              </StatLabel>
              <StatNumber
                fontSize='2xl'
                fontWeight='700'
                color={`${s.color}.500`}
              >
                {s.value}
              </StatNumber>
            </Stat>
          </Box>
        ))}
      </SimpleGrid>

      <DataTable
        columns={columns}
        data={wards}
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
        searchPlaceholder='Search wards...'
        emptyMessage='No wards configured'
      />

      <Modal isOpen={isOpen} onClose={onClose} size='md'>
        <ModalOverlay />
        <ModalContent borderRadius='2xl'>
          <ModalHeader>{editing ? "Edit Ward" : "Add Ward"}</ModalHeader>
          <ModalCloseButton />
          <form onSubmit={handleSubmit(onSubmit)}>
            <ModalBody>
              <VStack spacing={4}>
                <FormControl isInvalid={!!errors.name}>
                  <FormLabel fontSize='sm'>Ward Name *</FormLabel>
                  <Input
                    {...register("name", { required: "Required" })}
                    borderRadius='lg'
                    placeholder='e.g. General Ward A'
                  />
                </FormControl>
                <SimpleGrid columns={2} spacing={4} w='full'>
                  <FormControl>
                    <FormLabel fontSize='sm'>Type</FormLabel>
                    <Select {...register("type")} borderRadius='lg'>
                      {Object.keys(typeColors).map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Floor</FormLabel>
                    <Input
                      {...register("floor")}
                      borderRadius='lg'
                      placeholder='e.g. Ground Floor'
                    />
                  </FormControl>
                  <FormControl isInvalid={!!errors.totalBeds}>
                    <FormLabel fontSize='sm'>Total Beds *</FormLabel>
                    <Input
                      type='number'
                      {...register("totalBeds", {
                        required: "Required",
                        min: 1,
                      })}
                      borderRadius='lg'
                      min={1}
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize='sm'>Nurse in Charge</FormLabel>
                    <Input {...register("nurseInCharge")} borderRadius='lg' />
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
                {editing ? "Update" : "Create Ward"}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </DashboardLayout>
  );
}
