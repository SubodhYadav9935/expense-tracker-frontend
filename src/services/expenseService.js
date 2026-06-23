import axiosInstance from '../api/axiosInstance';

/**
 * expenseService.js
 * ─────────────────
 * Maps to ExpenseController endpoints:
 *   GET    /api/expenses/dashboard
 *   GET    /api/expenses             (paginated)
 *   GET    /api/expenses/search      (keyword)
 *   GET    /api/expenses/category/:category
 *   GET    /api/expenses/:id
 *   POST   /api/expenses
 *   PUT    /api/expenses/:id
 *   DELETE /api/expenses/:id
 */

export const expenseService = {
  /** Dashboard analytics */
  getDashboard: async () => {
    const response = await axiosInstance.get('/expenses/dashboard');
    return response.data; // ApiResponse<DashboardResponse>
  },

  /**
   * Get all expenses (paginated + sorted)
   * @param {{ page, size, sortBy, direction }} params
   */
  getAllExpenses: async ({ page = 0, size = 10, sortBy = 'expenseDate', direction = 'desc' } = {}) => {
    const response = await axiosInstance.get('/expenses', {
      params: { page, size, sortBy, direction },
    });
    return response.data; // ApiResponse<Page<ExpenseResponse>>
  },

  /**
   * Search expenses by keyword
   * @param {{ keyword, page, size }} params
   */
  searchExpenses: async ({ keyword, page = 0, size = 10 }) => {
    const response = await axiosInstance.get('/expenses/search', {
      params: { keyword, page, size },
    });
    return response.data;
  },

  /**
   * Get expenses by category
   * @param {string} category - FOOD | TRAVEL | SHOPPING | BILLS | ENTERTAINMENT
   * @param {{ page, size }} params
   */
  getByCategory: async (category, { page = 0, size = 10 } = {}) => {
    const response = await axiosInstance.get(`/expenses/category/${category}`, {
      params: { page, size },
    });
    return response.data;
  },

  /** Get single expense by ID */
  getById: async (id) => {
    const response = await axiosInstance.get(`/expenses/${id}`);
    return response.data;
  },

  /**
   * Create new expense
   * @param {{ title, amount, category, expenseDate }} data
   */
  create: async (data) => {
    const response = await axiosInstance.post('/expenses', data);
    return response.data;
  },

  /**
   * Update expense
   * @param {number} id
   * @param {{ title, amount, category, expenseDate }} data
   */
  update: async (id, data) => {
    const response = await axiosInstance.put(`/expenses/${id}`, data);
    return response.data;
  },

  /** Delete expense by ID */
  delete: async (id) => {
    const response = await axiosInstance.delete(`/expenses/${id}`);
    return response.data;
  },
};
