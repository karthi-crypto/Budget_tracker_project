import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8888/api", // backend prefix
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('pbt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// signup API
export const signup = (formData) => {
  // Use relative endpoint path, baseURL is auto-prepended
  return api.post("/auth/signup", formData);
};
export const login= (form)=> {
  console.log(form);
    return api.post("/auth/login", form);
    // .then(res => {
    //   const { user, token } = res.data;
    //   localStorage.setItem('pbt_token', token);
    //   setUser(user);
    // });
  };

export const getAccounts = () => api.get("/accounts");
export const getAccountById = (id) => api.get(`/accounts/${id}`);
export const createAccount = (data) => api.post("/accounts", data);
export const updateAccount = (id, data) => api.put(`/accounts/${id}`, data);
export const deleteAccount = (id) => api.delete(`/accounts/${id}`);

// AuditLog APIs
export const getAuditLogs = () => api.get("/audit-logs");
export const getAuditLogById = (id) => api.get(`/audit-logs/${id}`);
export const createAuditLog = (data) => api.post("/audit-logs", data);
export const updateAuditLog = (id, data) => api.put(`/audit-logs/${id}`, data);
export const deleteAuditLog = (id) => api.delete(`/audit-logs/${id}`);

// BudgetAllocation APIs
export const getBudgetAllocations = () => api.get("/budget-allocations");
export const getBudgetAllocationById = (id) => api.get(`/budget-allocations/${id}`);
export const createBudgetAllocation = (data) => api.post("/budget-allocations", data);
export const updateBudgetAllocation = (id, data) => api.put(`/budget-allocations/${id}`, data);
export const deleteBudgetAllocation = (id) => api.delete(`/budget-allocations/${id}`);

// Budget APIs
export const getBudgets = () => api.get("/budgets");
export const getBudgetById = (id) => api.get(`/budgets/${id}`);
export const createBudget = (data) => api.post("/budgets", data);
export const updateBudget = (id, data) => api.put(`/budgets/${id}`, data);
export const deleteBudget = (id) => api.delete(`/budgets/${id}`);

// Category APIs
export const getCategories = () => api.get("/categories");
export const addCategory = (data) => api.post("/categories", data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);
export const getCategorySummary = () => api.get("/categories/summary");
export const getDashboardSummary = () => api.get("/dashboard/summary");

// Goal APIs
export const getGoals = () => api.get("/goals");
export const getGoalById = (id) => api.get(`/goals/${id}`);
export const createGoal = (data) => api.post("/goals", data);
export const updateGoal = (id, data) => api.put(`/goals/${id}`, data);
export const deleteGoal = (id) => api.delete(`/goals/${id}`);

export const getMe = (token) => api.get("/auth/me", {
  headers: { Authorization: `Bearer ${token}` }
});

// Notification APIs
export const getNotifications = () => api.get("/notifications");
export const getNotificationById = (id) => api.get(`/notifications/${id}`);
export const createNotification = (data) => api.post("/notifications", data);
export const updateNotification = (id, data) => api.put(`/notifications/${id}`, data);
export const deleteNotification = (id) => api.delete(`/notifications/${id}`);

// Session APIs
export const getSessions = () => api.get("/sessions");
export const getSessionById = (id) => api.get(`/sessions/${id}`);
export const createSession = (data) => api.post("/sessions", data);
export const updateSession = (id, data) => api.put(`/sessions/${id}`, data);
export const deleteSession = (id) => api.delete(`/sessions/${id}`);

// Transaction APIs
export const getTransactions = () => api.get("/transactions");
export const getTransactionById = (id) => api.get(`/transactions/${id}`);
export const createTransaction = (data) => api.post("/transactions", data);
export const updateTransaction = (id, data) => api.put(`/transactions/${id}`, data);
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`);
export const searchTransactions = (searchRequest) => api.post("/transactions/search", searchRequest);

// User APIs
export const getUsers = () => api.get("/users");
export const getUserById = (id) => api.get(`/users/${id}`);
export const createUser = (data) => api.post("/users", data);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/users/${id}`);

export default api;