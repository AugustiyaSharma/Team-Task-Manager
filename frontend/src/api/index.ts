import client from './client';

export const authAPI = {
  register: (email: string, password: string, first_name?: string, last_name?: string) =>
    client.post('/auth/register', { email, password, first_name, last_name }),
  login: (email: string, password: string) =>
    client.post('/auth/login', { email, password }),
  logout: () =>
    client.post('/auth/logout'),
  getCurrentUser: () =>
    client.get('/auth/me'),
};

export const projectAPI = {
  getAll: () =>
    client.get('/projects'),
  get: (id: number) =>
    client.get(`/projects/${id}`),
  create: (name: string, description?: string) =>
    client.post('/projects', { name, description }),
  update: (id: number, name: string, description?: string) =>
    client.put(`/projects/${id}`, { name, description }),
  delete: (id: number) =>
    client.delete(`/projects/${id}`),
};

export const taskAPI = {
  getByProject: (projectId: number, status?: string) =>
    client.get(`/projects/${projectId}/tasks`, { params: { status } }),
  create: (projectId: number, title: string, description?: string, assignee_id?: number, due_date?: string, status?: string) =>
    client.post(`/projects/${projectId}/tasks`, { title, description, assignee_id, due_date, status }),
  update: (id: number, title: string, description?: string, status?: string, assignee_id?: number, due_date?: string) =>
    client.put(`/projects/task/${id}`, { title, description, status, assignee_id, due_date }),
  delete: (id: number) =>
    client.delete(`/projects/task/${id}`),
};

export const teamAPI = {
  getMembers: (projectId: number) =>
    client.get(`/projects/${projectId}/members`),
  addMember: (projectId: number, user_email: string, role?: string) =>
    client.post(`/projects/${projectId}/members`, { user_email, role }),
  removeMember: (projectId: number, userId: number) =>
    client.delete(`/projects/${projectId}/members/${userId}`),
  updateMemberRole: (projectId: number, userId: number, role: string) =>
    client.put(`/projects/${projectId}/members/${userId}`, { role }),
};

export const dashboardAPI = {
  getDashboard: () =>
    client.get('/dashboard'),
};
