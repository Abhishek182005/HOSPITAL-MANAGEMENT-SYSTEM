"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Button,
  HStack,
  VStack,
  Text,
  Badge,
  Heading,
  Spinner,
  Center,
  IconButton,
  Select,
  Divider,
  useToast,
} from "@chakra-ui/react";
import { CheckIcon, DeleteIcon } from "@chakra-ui/icons";
import { formatDistanceToNow } from "date-fns";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageHeader from "../../components/common/PageHeader";
import api from "../../lib/api";
import { useAuthStore } from "../../store/authStore";

const priorityColors = {
  Low: "gray",
  Medium: "blue",
  High: "orange",
  Critical: "red",
};
const typeIcons = {
  Appointment: "📅",
  Lab: "🧪",
  Billing: "💰",
  Medicine: "💊",
  System: "⚙️",
  General: "🔔",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const toast = useToast();
  const { updateUser, user } = useAuthStore();

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 50 });
      if (filter === "unread") params.set("isRead", "false");
      const res = await api.get(`/notifications?${params}`);
      setNotifications(res.data.data);
    } catch {
      toast({
        title: "Failed to fetch notifications",
        status: "error",
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  }, [filter, toast]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)),
      );
    } catch {
      /* silent */
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast({
        title: "All notifications marked as read",
        status: "success",
        duration: 2000,
      });
    } catch {
      toast({
        title: "Failed to mark all read",
        status: "error",
        duration: 3000,
      });
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch {
      toast({ title: "Failed to delete", status: "error", duration: 3000 });
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout>
      <PageHeader
        title='Notifications'
        subtitle={
          unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}`
            : "All caught up!"
        }
        actions={
          <Button
            size='sm'
            colorScheme='blue'
            variant='outline'
            borderRadius='lg'
            onClick={markAllRead}
            isDisabled={unreadCount === 0}
          >
            Mark All Read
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
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            size='sm'
            borderRadius='lg'
            maxW='160px'
          >
            <option value='all'>All</option>
            <option value='unread'>Unread only</option>
          </Select>
        </HStack>
      </Box>

      {loading ? (
        <Center py={16}>
          <Spinner size='xl' color='blue.500' />
        </Center>
      ) : notifications.length === 0 ? (
        <Box
          bg='white'
          borderRadius='2xl'
          shadow='sm'
          border='1px'
          borderColor='gray.100'
          p={10}
          textAlign='center'
        >
          <Text fontSize='4xl' mb={3}>
            🔔
          </Text>
          <Heading size='md' color='gray.500'>
            No notifications
          </Heading>
          <Text color='gray.400' mt={2}>
            You're all caught up!
          </Text>
        </Box>
      ) : (
        <Box
          bg='white'
          borderRadius='2xl'
          shadow='sm'
          border='1px'
          borderColor='gray.100'
          overflow='hidden'
        >
          <VStack spacing={0} align='stretch' divider={<Divider />}>
            {notifications.map((notification) => (
              <Box
                key={notification._id}
                px={5}
                py={4}
                bg={notification.isRead ? "white" : "blue.50"}
                _hover={{ bg: notification.isRead ? "gray.50" : "blue.50" }}
                transition='background 0.15s'
              >
                <HStack spacing={4} align='flex-start'>
                  <Text fontSize='2xl' mt={0.5} flexShrink={0}>
                    {typeIcons[notification.type] || "🔔"}
                  </Text>
                  <Box flex={1} minW={0}>
                    <HStack spacing={2} mb={1}>
                      <Text
                        fontWeight={notification.isRead ? "500" : "700"}
                        fontSize='sm'
                        noOfLines={1}
                      >
                        {notification.title}
                      </Text>
                      {!notification.isRead && (
                        <Box
                          w={2}
                          h={2}
                          bg='blue.500'
                          borderRadius='full'
                          flexShrink={0}
                        />
                      )}
                      <Badge
                        colorScheme={
                          priorityColors[notification.priority] || "gray"
                        }
                        fontSize='xs'
                        borderRadius='full'
                        px={2}
                      >
                        {notification.priority}
                      </Badge>
                    </HStack>
                    <Text fontSize='sm' color='gray.600' noOfLines={2}>
                      {notification.message}
                    </Text>
                    <Text fontSize='xs' color='gray.400' mt={1}>
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                      })}
                    </Text>
                  </Box>
                  <HStack spacing={1} flexShrink={0}>
                    {!notification.isRead && (
                      <IconButton
                        icon={<CheckIcon />}
                        size='xs'
                        colorScheme='blue'
                        variant='ghost'
                        borderRadius='lg'
                        aria-label='Mark as read'
                        onClick={() => markRead(notification._id)}
                      />
                    )}
                    <IconButton
                      icon={<DeleteIcon />}
                      size='xs'
                      colorScheme='red'
                      variant='ghost'
                      borderRadius='lg'
                      aria-label='Delete'
                      onClick={() => deleteNotification(notification._id)}
                    />
                  </HStack>
                </HStack>
              </Box>
            ))}
          </VStack>
        </Box>
      )}
    </DashboardLayout>
  );
}
