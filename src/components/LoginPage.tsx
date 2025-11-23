import React, { useState } from "react";
import { Car, User, Building, Truck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

type Role = "personal" | "fleet_owner" | "driver";

export default function LoginPage() {
  const { login, register, loginWithToken, loading } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    role: "personal" as Role,
  });

  const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/auth`;

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // SEND OTP
  const sendOtp = async () => {
    setError(null);

    if (!validateEmail(formData.email)) {
      setError("Enter a valid email before requesting OTP.");
      return;
    }

    try {
      const resp = await axios.post(`${API}/send-otp`, {
        email: formData.email,
      });

      if (resp.data.ok) {
        setOtpSent(true);
        if (resp.data.otp) {
          alert(`Your OTP is: ${resp.data.otp}`);
        }
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || "Unable to send OTP.");
    }
  };

  // VERIFY OTP
  const verifyOtp = async () => {
    setError(null);

    if (!otp) {
      setError("Enter the OTP sent to your email.");
      return;
    }

    try {
      const resp = await axios.post(`${API}/verify-otp`, {
        email: formData.email,
        code: otp,
      });

      if (resp.data?.token) {
        loginWithToken(resp.data.token);
      } else {
        setError("Invalid server response.");
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || "OTP verification failed.");
    }
  };

  // NORMAL LOGIN / REGISTER
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateEmail(formData.email)) {
      setError("Invalid email");
      return;
    }

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(
          formData.email,
          formData.password,
          formData.name,
          formData.role
        );
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || "Auth failed");
    }
  };

  const demoCredentials = [
    { email: "owner@fleet.com", icon: Building, role: "Fleet Owner" },
    { email: "driver@fleet.com", icon: Truck, role: "Driver" },
    { email: "personal@user.com", icon: User, role: "Personal User" },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background:
          "linear-gradient(135deg, #4C1D95, #5B21B6, #6D28D9, #7C3AED)",
      }}
    >
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* LEFT SIDE */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white/20 backdrop-blur-xl shadow-2xl rounded-3xl p-10 border border-white/30"
        >
          <div className="flex items-center space-x-4 mb-8">
            <div className="bg-white/20 p-4 rounded-2xl shadow-lg backdrop-blur-lg">
              <Car className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-4xl font-extrabold text-white">
              Vehicle<span className="text-yellow-300">Tracker</span>
            </h1>
          </div>

          <h3 className="text-white text-lg font-semibold mb-4">
            Try Demo Accounts
          </h3>

          <div className="space-y-3">
            {demoCredentials.map((cred, i) => {
              const Icon = cred.icon;
              return (
                <motion.button
                  key={i}
                  onClick={() =>
                    setFormData({
                      ...formData,
                      email: cred.email,
                      password: "demo",
                    })
                  }
                  whileHover={{ scale: 1.03 }}
                  className="w-full flex items-center gap-4 p-4 rounded-xl bg-white/20 text-white transition-all"
                >
                  <Icon className="h-6 w-6 text-yellow-200" />
                  <div>
                    <p className="font-semibold">{cred.role}</p>
                    <p className="text-white/80 text-sm">{cred.email}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* RIGHT SIDE */}
        <AnimatePresence mode="wait">
          <motion.div
            key={isLogin ? "login" : "signup"}
            initial={{ rotateY: -90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 90, opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white/90 backdrop-blur-xl shadow-2xl rounded-3xl p-10"
          >
            <h3 className="text-3xl font-bold text-gray-800 text-center mb-4">
              {isLogin ? "Welcome Back" : "Create Account"}
            </h3>

            {error && (
              <p className="bg-red-100 border border-red-300 text-red-700 p-3 rounded mb-3 text-sm">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <input
                  className="w-full p-3 border rounded-xl"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              )}

              <input
                className="w-full p-3 border rounded-xl"
                placeholder="Email Address"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />

              {/* PASSWORD OR OTP */}
              {!otpMode ? (
                <div>
                  <input
                    className="w-full p-3 border rounded-xl"
                    placeholder="Password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />

                  <button
                    type="button"
                    className="text-purple-700 text-sm mt-1"
                    onClick={() => setOtpMode(true)}
                  >
                    Login with OTP instead
                  </button>
                </div>
              ) : (
                <div>
                  <input
                    className="w-full p-3 border rounded-xl"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />

                  <div className="flex justify-between mt-2">
                    <button
                      type="button"
                      onClick={sendOtp}
                      className="text-indigo-600 text-sm"
                    >
                      {otpSent ? "Resend OTP" : "Send OTP"}
                    </button>

                    <button
                      type="button"
                      onClick={verifyOtp}
                      className="text-green-700 text-sm"
                    >
                      Verify OTP
                    </button>
                  </div>

                  <button
                    type="button"
                    className="text-purple-700 text-sm mt-2"
                    onClick={() => setOtpMode(false)}
                  >
                    Use Password Instead
                  </button>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.03 }}
                type="submit"
                className="w-full p-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold"
              >
                {loading ? "Loading..." : isLogin ? "Sign In" : "Create Account"}
              </motion.button>
            </form>

            <button
              className="text-purple-700 font-semibold mt-4"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : "Already registered? Sign in"}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
