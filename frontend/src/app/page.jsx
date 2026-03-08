"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Box, Center, Spinner } from "@chakra-ui/react";
import Cookies from "js-cookie";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [router]);

  return (
    <Center h='100vh'>
      <Spinner size='xl' color='blue.500' thickness='4px' />
    </Center>
  );
}
