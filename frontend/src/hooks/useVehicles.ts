import { useState, useEffect } from "react";
import axios from "axios";
import { Vehicle, Trip, Expense } from "../types";
import { useAuth } from "../contexts/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function useVehicles() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const headers = { Authorization: `Bearer ${token}` };

        const [vehRes, tripRes, expRes] = await Promise.all([
          axios.get(`${API}/vehicles`, { headers }),
          axios.get(`${API}/trips`, { headers }),
          axios.get(`${API}/expenses`, { headers }),
        ]);

        setVehicles(vehRes.data.vehicles || []);
        setTrips(tripRes.data.trips || []);
        setExpenses(expRes.data.expenses || []);
      } catch (err) {
        console.error("Failed to load data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [user]);

  const addVehicle = async (
    vehicle: Omit<Vehicle, "id" | "created_at" | "owner_id">
  ) => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Not authenticated");

    const headers = { Authorization: `Bearer ${token}` };

    const res = await axios.post(
      `${API}/vehicles`,
      {
        ...vehicle,
      },
      { headers }
    );

    if (res.data?.vehicle) {
      setVehicles((prev) => [...prev, res.data.vehicle]);
    }
  };

  const addTrip = async (trip: Omit<Trip, "id" | "created_at" | "driver_id">) => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Not authenticated");

    const headers = { Authorization: `Bearer ${token}` };

    const res = await axios.post(
      `${API}/trips`,
      {
        ...trip,
      },
      { headers }
    );

    if (res.data?.trip) {
      setTrips((prev) => [...prev, res.data.trip]);

      // Also update local mileage to match backend logic
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === trip.vehicle_id
            ? { ...v, current_mileage: trip.end_mileage }
            : v
        )
      );
    }
  };

  const addExpense = async (
    expense: Omit<Expense, "id" | "created_at" | "user_id">
  ) => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Not authenticated");

    const headers = { Authorization: `Bearer ${token}` };

    const res = await axios.post(
      `${API}/expenses`,
      {
        ...expense,
      },
      { headers }
    );

    if (res.data?.expense) {
      setExpenses((prev) => [...prev, res.data.expense]);
    }
  };

  return {
    vehicles,
    trips,
    expenses,
    loading,
    addVehicle,
    addTrip,
    addExpense,
  };
}
