"use client";

import {
  Box,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Text,
  HStack,
  Button,
  Select,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Skeleton,
  Stack,
  Badge,
  useColorModeValue,
  Flex,
} from "@chakra-ui/react";
import {
  SearchIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@chakra-ui/icons";

export default function DataTable({
  columns,
  data,
  isLoading,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
  onSearch,
  searchPlaceholder = "Search...",
  actions,
}) {
  const bg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.100", "gray.700");
  const headerBg = useColorModeValue("gray.50", "gray.900");
  const totalPages = Math.ceil(total / limit);

  return (
    <Box
      bg={bg}
      borderRadius='xl'
      shadow='sm'
      border='1px'
      borderColor={borderColor}
      overflow='hidden'
    >
      {/* Table Toolbar */}
      <Flex
        px={4}
        py={3}
        justify='space-between'
        align='center'
        borderBottom='1px'
        borderColor={borderColor}
        flexWrap='wrap'
        gap={3}
      >
        {onSearch && (
          <InputGroup maxW='300px' size='sm'>
            <InputLeftElement>
              <SearchIcon color='gray.400' />
            </InputLeftElement>
            <Input
              placeholder={searchPlaceholder}
              onChange={(e) => onSearch(e.target.value)}
              borderRadius='lg'
              bg={useColorModeValue("gray.50", "gray.700")}
            />
          </InputGroup>
        )}
        {actions && <HStack>{actions}</HStack>}
      </Flex>

      {/* Table */}
      <TableContainer>
        <Table variant='simple' size='sm'>
          <Thead bg={headerBg}>
            <Tr>
              {columns.map((col) => (
                <Th
                  key={col.accessor || col.key}
                  py={3}
                  color='gray.600'
                  fontSize='xs'
                  fontWeight='600'
                  textTransform='uppercase'
                  letterSpacing='wider'
                >
                  {col.header || col.label}
                </Th>
              ))}
            </Tr>
          </Thead>
          <Tbody>
            {isLoading ? (
              Array.from({ length: limit }).map((_, i) => (
                <Tr key={i}>
                  {columns.map((col) => (
                    <Td key={col.accessor || col.key}>
                      <Skeleton h='20px' borderRadius='md' />
                    </Td>
                  ))}
                </Tr>
              ))
            ) : data?.length === 0 ? (
              <Tr>
                <Td
                  colSpan={columns.length}
                  textAlign='center'
                  py={10}
                  color='gray.400'
                >
                  No records found.
                </Td>
              </Tr>
            ) : (
              data?.map((row, i) => (
                <Tr
                  key={row._id || i}
                  _hover={{ bg: useColorModeValue("blue.50", "gray.700") }}
                  transition='background 0.15s'
                >
                  {columns.map((col) => {
                    const key = col.accessor || col.key;
                    const val = row[key];
                    return (
                      <Td key={key} py={3} fontSize='sm'>
                        {col.render ? col.render(val, row) : (val ?? "—")}
                      </Td>
                    );
                  })}
                </Tr>
              ))
            )}
          </Tbody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {total > 0 && (
        <Flex
          px={4}
          py={3}
          justify='space-between'
          align='center'
          borderTop='1px'
          borderColor={borderColor}
          flexWrap='wrap'
          gap={2}
        >
          <HStack spacing={2}>
            <Text fontSize='sm' color='gray.500'>
              Rows per page:
            </Text>
            <Select
              size='sm'
              w='70px'
              value={limit}
              onChange={(e) => onLimitChange?.(Number(e.target.value))}
              borderRadius='lg'
            >
              {[10, 25, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
          </HStack>
          <HStack spacing={1}>
            <Text fontSize='sm' color='gray.500'>
              {Math.min((page - 1) * limit + 1, total)}–
              {Math.min(page * limit, total)} of {total}
            </Text>
            <IconButton
              icon={<ChevronLeftIcon />}
              size='sm'
              variant='ghost'
              isDisabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
              aria-label='Previous page'
            />
            <IconButton
              icon={<ChevronRightIcon />}
              size='sm'
              variant='ghost'
              isDisabled={page >= totalPages}
              onClick={() => onPageChange?.(page + 1)}
              aria-label='Next page'
            />
          </HStack>
        </Flex>
      )}
    </Box>
  );
}
