"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  HStack,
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
  Select,
  SimpleGrid,
  VStack,
  Tag,
  TagLabel,
  TagCloseButton,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import api from "../../lib/api";

export default function EMRPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [symptomInput, setSymptomInput] = useState("");
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: pageSize });
      if (search) params.set("search", search);
      const res = await api.get(`/emr?${params}`);
      setRecords(res.data.data);
      setTotal(res.data.total);
    } catch {
      toast({
        title: "Failed to fetch EMR records",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, toast]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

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
    setSymptoms([]);
    onOpen();
  };

  const addSymptom = () => {
    if (symptomInput.trim()) {
      setSymptoms((p) => [...p, symptomInput.trim()]);
      setSymptomInput("");
    }
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await api.post("/emr", {
        ...data,
        symptoms,
        vitalSigns: {
          temperature: Number(data.temperature || 0),
          bloodPressure: data.bloodPressure,
          heartRate: Number(data.heartRate || 0),
          oxygenSaturation: Number(data.oxygenSaturation || 0),
          weight: Number(data.weight || 0),
        },
      });
      toast({ title: "EMR record created", status: "success", duration: 3000 });
      onClose();
      fetchRecords();
    } catch (err) {
      toast({
        title: err.response?.data?.message || "Failed to save record",
        status: "error",
        duration: 4000,
      });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      header: "EMR ID",
      accessor: "emrId",
      render: (v) => (
        <Text fontWeight='700' fontSize='sm' color='teal.600'>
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
      header: "Visit Date",
      accessor: "visitDate",
      render: (v) => (
        <Text fontSize='sm'>
          {v ? format(new Date(v), "MMM d, yyyy") : "—"}
        </Text>
      ),
    },
    {
      header: "Chief Complaint",
      accessor: "chiefComplaint",
      render: (v) => (
        <Text fontSize='sm' noOfLines={1} maxW='200px'>
          {v || "—"}
        </Text>
      ),
    },
    {
      header: "Actions",
      accessor: "_id",
      render: (id) => (
        <Button
          size='xs'
          colorScheme='teal'
          variant='ghost'
          onClick={() => {
            /* could open detail modal */
          }}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        title='Medical Records'
        subtitle='Electronic Medical Records (EMR)'
        actions={
          <Button
            leftIcon={<AddIcon />}
            colorScheme='teal'
            borderRadius='lg'
            onClick={openModal}
          >
            Add Record
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={records}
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
        searchPlaceholder='Search EMR records...'
        emptyMessage='No medical records found'
      />

      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size='2xl'
        scrollBehavior='inside'
      >
        <ModalOverlay />
        <ModalContent borderRadius='2xl'>
          <ModalHeader>New Medical Record</ModalHeader>
          <ModalCloseButton />
          <form onSubmit={handleSubmit(onSubmit)}>
            <ModalBody>
              <VStack spacing={5}>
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
                  <FormControl isInvalid={!!errors.doctor}>
                    <FormLabel fontSize='sm'>Doctor *</FormLabel>
                    <Select
                      {...register("doctor", { required: "Required" })}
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
                </SimpleGrid>

                <FormControl>
                  <FormLabel fontSize='sm'>Visit Date</FormLabel>
                  <Input
                    type='date'
                    {...register("visitDate")}
                    borderRadius='lg'
                    defaultValue={new Date().toISOString().split("T")[0]}
                  />
                </FormControl>

                <FormControl isInvalid={!!errors.chiefComplaint}>
                  <FormLabel fontSize='sm'>Chief Complaint *</FormLabel>
                  <Input
                    {...register("chiefComplaint", { required: "Required" })}
                    borderRadius='lg'
                    placeholder='Primary reason for visit'
                  />
                </FormControl>

                {/* Symptoms */}
                <FormControl>
                  <FormLabel fontSize='sm'>Symptoms</FormLabel>
                  <HStack mb={2}>
                    <Input
                      value={symptomInput}
                      onChange={(e) => setSymptomInput(e.target.value)}
                      borderRadius='lg'
                      placeholder='Add symptom'
                      size='sm'
                      onKeyDown={(e) =>
                        e.key === "Enter" && (e.preventDefault(), addSymptom())
                      }
                    />
                    <Button
                      onClick={addSymptom}
                      size='sm'
                      colorScheme='teal'
                      variant='outline'
                      borderRadius='lg'
                    >
                      Add
                    </Button>
                  </HStack>
                  <HStack flexWrap='wrap' spacing={1}>
                    {symptoms.map((s) => (
                      <Tag
                        key={s}
                        colorScheme='teal'
                        borderRadius='full'
                        size='sm'
                      >
                        <TagLabel>{s}</TagLabel>
                        <TagCloseButton
                          onClick={() =>
                            setSymptoms((p) => p.filter((x) => x !== s))
                          }
                        />
                      </Tag>
                    ))}
                  </HStack>
                </FormControl>

                {/* Vitals */}
                <Box w='full'>
                  <Text fontWeight='700' color='teal.600' fontSize='sm' mb={3}>
                    VITAL SIGNS
                  </Text>
                  <SimpleGrid columns={3} spacing={3}>
                    {[
                      {
                        name: "temperature",
                        label: "Temperature (°F)",
                        placeholder: "98.6",
                      },
                      {
                        name: "bloodPressure",
                        label: "Blood Pressure",
                        placeholder: "120/80",
                      },
                      {
                        name: "heartRate",
                        label: "Heart Rate (bpm)",
                        placeholder: "72",
                      },
                      {
                        name: "oxygenSaturation",
                        label: "O2 Saturation (%)",
                        placeholder: "98",
                      },
                      {
                        name: "weight",
                        label: "Weight (kg)",
                        placeholder: "70",
                      },
                    ].map((v) => (
                      <FormControl key={v.name}>
                        <FormLabel fontSize='xs'>{v.label}</FormLabel>
                        <Input
                          {...register(v.name)}
                          borderRadius='lg'
                          size='sm'
                          placeholder={v.placeholder}
                        />
                      </FormControl>
                    ))}
                  </SimpleGrid>
                </Box>

                <FormControl>
                  <FormLabel fontSize='sm'>Diagnosis</FormLabel>
                  <Textarea
                    {...register("diagnosisNotes")}
                    borderRadius='lg'
                    rows={2}
                    placeholder='Diagnosis details...'
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize='sm'>Treatment Plan</FormLabel>
                  <Textarea
                    {...register("treatmentPlan")}
                    borderRadius='lg'
                    rows={2}
                    placeholder='Treatment plan and follow-up...'
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize='sm'>Doctor Notes</FormLabel>
                  <Textarea
                    {...register("doctorNotes")}
                    borderRadius='lg'
                    rows={2}
                    placeholder='Additional clinical notes...'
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
                Discard
              </Button>
              <Button
                type='submit'
                colorScheme='teal'
                borderRadius='lg'
                isLoading={saving}
              >
                Save Record
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </DashboardLayout>
  );
}
