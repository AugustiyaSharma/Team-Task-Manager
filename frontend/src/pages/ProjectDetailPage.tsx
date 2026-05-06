import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { projectAPI, taskAPI, teamAPI } from "../api";
import toast from "react-hot-toast";
import { Navbar } from "../components/Navbar";

interface Project {
  id: number;
  name: string;
  description: string;
  owner_id: number;
}

interface Task {
  id: number;
  title: string;
  description?: string;
  status: string;
  assignee_id?: number;
  due_date?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

interface TeamMember {
  id: number;
  user_id: number;
  email: string;
  first_name?: string;
  last_name?: string;
  role: string;
}

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = parseInt(id || "0");

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"tasks" | "team">("tasks");

  // Modal states
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState<number | null>(null);
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [memberEmail, setMemberEmail] = useState("");

  const fetchProjectData = useCallback(async () => {
    try {
      const projectRes = await projectAPI.get(projectId);
      setProject(projectRes.data.project);

      const tasksRes = await taskAPI.getByProject(projectId);
      setTasks(tasksRes.data.tasks);

      const membersRes = await teamAPI.getMembers(projectId);
      setTeamMembers(membersRes.data.members);
    } catch (error: any) {
      toast.error("Failed to load project data");
      navigate("/projects");
    } finally {
      setLoading(false);
    }
  }, [navigate, projectId]);

  useEffect(() => {
    fetchProjectData();
  }, [fetchProjectData]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTaskTitle.trim()) {
      toast.error("Task title is required");
      return;
    }

    try {
      await taskAPI.create(
        projectId,
        newTaskTitle,
        newTaskDesc,
        newTaskAssignee || undefined,
        newTaskDueDate || undefined,
      );
      toast.success("Task created!");
      setNewTaskTitle("");
      setNewTaskDesc("");
      setNewTaskAssignee(null);
      setNewTaskDueDate("");
      setShowTaskModal(false);
      fetchProjectData();
    } catch (error: any) {
      toast.error("Failed to create task");
    }
  };

  const handleUpdateTaskStatus = async (taskId: number, newStatus: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    try {
      await taskAPI.update(
        taskId,
        task.title,
        task.description,
        newStatus,
        task.assignee_id,
        task.due_date,
      );
      toast.success("Task updated!");
      fetchProjectData();
    } catch (error: any) {
      toast.error("Failed to update task");
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await taskAPI.delete(taskId);
      toast.success("Task deleted");
      fetchProjectData();
    } catch (error: any) {
      toast.error("Failed to delete task");
    }
  };

  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!memberEmail.trim()) {
      toast.error("Email is required");
      return;
    }

    try {
      await teamAPI.addMember(projectId, memberEmail, "member");
      toast.success("Team member added!");
      setMemberEmail("");
      setShowTeamModal(false);
      fetchProjectData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add member");
    }
  };

  const handleRemoveTeamMember = async (userId: number) => {
    if (!window.confirm("Remove this team member?")) return;

    try {
      await teamAPI.removeMember(projectId, userId);
      toast.success("Team member removed");
      fetchProjectData();
    } catch (error: any) {
      toast.error("Failed to remove member");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "todo":
        return "bg-gray-100 text-gray-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "done":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-600">Loading project...</p>
        </div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <Navbar />
        <div className="flex items-center justify-center min-h-screen">
          <p className="text-gray-600">Project not found</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => navigate("/projects")}
              className="text-blue-600 hover:text-blue-800 mb-4"
            >
              ← Back to Projects
            </button>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              {project.name}
            </h1>
            <p className="text-gray-600">
              {project.description || "No description"}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b">
            <button
              onClick={() => setActiveTab("tasks")}
              className={`px-6 py-3 font-semibold border-b-2 transition ${
                activeTab === "tasks"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-800"
              }`}
            >
              Tasks
            </button>
            <button
              onClick={() => setActiveTab("team")}
              className={`px-6 py-3 font-semibold border-b-2 transition ${
                activeTab === "team"
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-800"
              }`}
            >
              Team Members
            </button>
          </div>

          {/* Tasks Tab */}
          {activeTab === "tasks" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Tasks</h2>
                <button
                  onClick={() => setShowTaskModal(true)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  + New Task
                </button>
              </div>

              {tasks.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg">
                  <p className="text-gray-600 mb-4">No tasks yet</p>
                  <button
                    onClick={() => setShowTaskModal(true)}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Create your first task
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Title
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Assignee
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Due Date
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map((task) => (
                        <tr key={task.id} className="border-b hover:bg-gray-50">
                          <td className="px-6 py-4 text-gray-800 font-medium">
                            {task.title}
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {task.first_name
                              ? `${task.first_name} ${task.last_name}`
                              : "Unassigned"}
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={task.status}
                              onChange={(e) =>
                                handleUpdateTaskStatus(task.id, e.target.value)
                              }
                              className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)} border-none cursor-pointer`}
                            >
                              <option value="todo">To Do</option>
                              <option value="in_progress">In Progress</option>
                              <option value="done">Done</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {task.due_date
                              ? new Date(task.due_date).toLocaleDateString()
                              : "-"}
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              className="text-red-600 hover:text-red-800 font-medium text-sm"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Team Tab */}
          {activeTab === "team" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Team Members
                </h2>
                <button
                  onClick={() => setShowTeamModal(true)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  + Add Member
                </button>
              </div>

              {teamMembers.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg">
                  <p className="text-gray-600">No team members yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {teamMembers.map((member) => (
                    <div
                      key={member.id}
                      className="bg-white rounded-lg shadow-lg p-6"
                    >
                      <h3 className="font-semibold text-gray-800 mb-1">
                        {member.first_name} {member.last_name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3">
                        {member.email}
                      </p>
                      <div className="flex justify-between items-center">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                          {member.role}
                        </span>
                        <button
                          onClick={() => handleRemoveTeamMember(member.user_id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Create New Task
            </h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Title *
                </label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Enter task title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Enter task description"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Due Date
                </label>
                <input
                  type="date"
                  value={newTaskDueDate}
                  onChange={(e) => setNewTaskDueDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Team Member Modal */}
      {showTeamModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Add Team Member
            </h2>
            <form onSubmit={handleAddTeamMember} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="member@example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowTeamModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
