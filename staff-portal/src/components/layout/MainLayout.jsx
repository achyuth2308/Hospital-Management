import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import useAuthStore from '@/store/authStore';
import { Button } from '@/components/ui/button';
import {
    LayoutDashboard, Users, UserCog, Building2, FileText,
    LogOut, Stethoscope, Microscope, ClipboardList, CreditCard,
    Menu, X, Bell
} from 'lucide-react';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const MainLayout = () => {
    const { user, role, logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getNavItems = () => {
        switch (role) {
            case 'ADMIN':
                return [
                    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
                    { label: 'Departments', path: '/admin/departments', icon: Building2 },
                    { label: 'Doctors', path: '/admin/doctors', icon: Stethoscope },
                    { label: 'Patients', path: '/admin/patients', icon: Users },
                    { label: 'Audit Logs', path: '/admin/audit-logs', icon: FileText },
                ];
            case 'DOCTOR':
                return [
                    { label: 'Dashboard', path: '/doctor', icon: LayoutDashboard },
                    { label: 'My Appointments', path: '/doctor/appointments', icon: ClipboardList },
                    { label: 'Prescriptions', path: '/doctor/prescriptions', icon: FileText },
                    { label: 'Lab Orders', path: '/doctor/lab-orders', icon: Microscope },
                ];
            case 'RECEPTION':
                return [
                    { label: 'Dashboard', path: '/reception', icon: LayoutDashboard },
                    { label: 'Check-In', path: '/reception/check-in', icon: UserCog },
                    { label: 'Tokens', path: '/reception/tokens', icon: ClipboardList },
                    { label: 'Billing', path: '/reception/billing', icon: CreditCard },
                ];
            case 'LAB':
                return [
                    { label: 'Dashboard', path: '/lab', icon: LayoutDashboard },
                    { label: 'Lab Orders', path: '/lab/orders', icon: Microscope },
                ];
            default:
                return [];
        }
    };

    const navItems = getNavItems();
    const isActive = (path) => location.pathname === path || (path !== '/admin' && location.pathname.startsWith(path + '/'));

    return (
        <div className="min-h-screen bg-muted/20 flex">
            {/* Sidebar */}
            <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-background border-r transition-all duration-300 flex flex-col fixed h-full z-20`}>
                <div className="h-16 flex items-center justify-center border-b px-4">
                    <div className="flex items-center gap-2 font-bold text-xl text-primary">
                        <div className="bg-primary text-primary-foreground p-1 rounded">
                            <Stethoscope className="w-5 h-5" />
                        </div>
                        {isSidebarOpen && <span>Clinixa</span>}
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive(item.path)
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                }`}
                        >
                            <item.icon className="w-5 h-5 shrink-0" />
                            {isSidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t">
                    <Link
                        to="/profile"
                        className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground`}
                    >
                        <UserCog className="w-5 h-5 shrink-0" />
                        {isSidebarOpen && <span className="text-sm font-medium">Profile</span>}
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                {/* Header */}
                <header className="h-16 border-b bg-background flex items-center justify-between px-6 sticky top-0 z-10">
                    <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!isSidebarOpen)}>
                        <Menu className="w-5 h-5" />
                    </Button>

                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon">
                            <Bell className="w-5 h-5 text-muted-foreground" />
                        </Button>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user?.avatar} alt={user?.name} />
                                        <AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">{user?.name}</p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            {user?.email}
                                        </p>
                                        <div className="mt-1">
                                            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                                                {role}
                                            </span>
                                        </div>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => navigate('/profile')}>
                                    Profile
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:text-red-500">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
