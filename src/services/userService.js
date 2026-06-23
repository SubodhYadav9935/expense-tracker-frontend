import axiosInstance from '../api/axiosInstance';

/**
 * userService.js
 * ──────────────
 * Maps to UserController endpoints:
 *   GET /api/users/me
 *   PUT /api/users/me
 */

export const userService = {
  /** Get the currently authenticated user's profile */
  getProfile: async () => {
    const response = await axiosInstance.get('/users/me');
    return response.data; // ApiResponse<UserResponse>
  },

  /**
   * Update user profile (name, email, password)
   * @param {{ name: string, email: string, password: string }} data
   */
  updateProfile: async (data) => {
    const response = await axiosInstance.put('/users/me', data);
    return response.data;
  },
};
