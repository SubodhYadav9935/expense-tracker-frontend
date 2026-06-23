import axiosInstance from '../api/axiosInstance';

/**
 * authService.js
 * ─────────────
 * Maps to AuthController endpoints:
 *   POST /api/auth/register
 *   POST /api/auth/login
 *   POST /api/auth/logout
 */

export const authService = {
  /**
   * Register a new user.
   * @param {{ name: string, email: string, password: string }} data
   * @returns {Promise<{ token, tokenType, expiresIn, user }>}
   */
  register: async (data) => {
    const response = await axiosInstance.post('/auth/register', data);
    return response.data; // ApiResponse<AuthResponse>
  },

  /**
   * Login with email + password.
   * @param {{ email: string, password: string }} data
   * @returns {Promise<{ token, tokenType, expiresIn, user }>}
   */
  login: async (data) => {
    const response = await axiosInstance.post('/auth/login', data);
    return response.data; // ApiResponse<AuthResponse>
  },

  /**
   * Logout — notifies server (JWT is stateless so client-side clear is the real logout)
   */
  logout: async () => {
    const response = await axiosInstance.post('/auth/logout');
    return response.data;
  },
};
