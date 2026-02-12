import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '@/store/authStore';

const RoleRoute = ({ allowedRoles }) => {
    const { isAuthenticated, role } = useAuthStore();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(role)) {
        // Redirect to their appropriate dashboard if they try to access unauthorized route
        switch (role) {
            case 'ADMIN': return <Navigate to="/admin" replace />;
            case 'DOCTOR': return <Navigate to="/doctor" replace />;
            case 'RECEPTION': return <Navigate to="/reception" replace />;
            case 'LAB': return <Navigate to="/lab" replace />;
            default: return <Navigate to="/login" replace />;
        }
    }

    return <Outlet />;
};

export default RoleRoute;
