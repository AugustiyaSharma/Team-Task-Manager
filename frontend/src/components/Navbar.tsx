import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../api";
import toast from "react-hot-toast";

interface User {
  id: number;
  email: string;
  first_name?: string;
  last_name?: string;
}

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setUser(response.data.user);
    } catch (error) {
      // User not authenticated
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-8">
          <h1 className="text-2xl font-bold">📋 Task Manager</h1>
          <div className="flex gap-6">
            <button
              onClick={() => navigate("/dashboard")}
              className="hover:text-blue-200 transition font-medium"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate("/projects")}
              className="hover:text-blue-200 transition font-medium"
            >
              Projects
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-sm">
            <p className="font-medium">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-blue-100">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};
