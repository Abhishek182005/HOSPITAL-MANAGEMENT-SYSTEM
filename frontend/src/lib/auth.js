import api from "./api";
import Cookies from "js-cookie";

export const login = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  Cookies.set("token", data.token, {
    expires: 30,
    secure: process.env.NODE_ENV === "production",
  });
  return data;
};

export const register = async (name, email, password, role) => {
  const { data } = await api.post("/auth/register", {
    name,
    email,
    password,
    role,
  });
  Cookies.set("token", data.token, {
    expires: 30,
    secure: process.env.NODE_ENV === "production",
  });
  return data;
};

export const getMe = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const logout = () => {
  Cookies.remove("token");
};
