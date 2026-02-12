import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
    persist(
        (set) => ({
            user: null,
            accessToken: null,
            role: null,
            isAuthenticated: false,

            setLogin: (user, accessToken, role) =>
                set({ user, accessToken, role, isAuthenticated: true }),

            logout: () =>
                set({ user: null, accessToken: null, role: null, isAuthenticated: false }),

            updateUser: (userData) =>
                set((state) => ({ user: { ...state.user, ...userData } })),
        }),
        {
            name: 'staff-auth-storage',
        }
    )
);

export default useAuthStore;
