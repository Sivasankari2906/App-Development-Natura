import axios from "axios";
import { API_URL as API_ROOT } from "../config";

const API_URL = `${API_ROOT}/auth`;

// Login
export const login = async ({ username, password }) => {
  try {
    const response = await axios.post(`${API_URL}/login`, { username, password });
    const { accessToken, refreshToken } = response.data;

    // store tokens
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);

    // optional: keep accessToken in sessionStorage too
    sessionStorage.setItem("accessToken", accessToken);

    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Login failed.");
  }
};

// Register
export const register = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/register`, userData);
    return response.data;
  } catch (error) {
    if (!error.response) {
      throw new Error("Cannot reach the server. Check that the backend is running.");
    }
    throw new Error(error.response.data?.message || "Registration failed.");
  }
};

// Forgot Password
export const forgotPassword = async (email) => {
  try {
    const response = await axios.post(`${API_URL}/forgot-password?email=${encodeURIComponent(email)}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Failed to send reset link.");
  }
};

// Reset password with the token from the emailed link
export const resetPassword = async (token, newPassword) => {
  try {
    const response = await axios.post(`${API_URL}/reset-password`, { token, newPassword });
    return response.data;
  } catch (error) {
    if (!error.response) {
      throw new Error("Cannot reach the server. Check that the backend is running.");
    }
    throw new Error(error.response.data?.message || "Could not reset the password.");
  }
};

// Logout
export const logout = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  sessionStorage.removeItem("accessToken");
};
