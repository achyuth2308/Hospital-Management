import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '@/api/axios';
import useAuthStore from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, FileText, FlaskConical, Bell, Plus, Clock } from 'lucide-react';
import { format } from 'date-fns';

const Dashboard = () => {
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        upcomingAppointments: 0,
        pendingReports: 0,
        unreadNotifications: 0
    });
    const [recentAppointments, setRecentAppointments] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch appointments to get stats
                const appointmentsRes = await api.get('/appointments/my-appointments');
                const appointments = appointmentsRes.data.data || [];

                // Calculate stats (mocking calculation if backend doesn't provide summary endpoint)
                const upcoming = appointments.filter(apt => new Date(apt.appointmentDate) > new Date() && apt.status !== 'CANCELLED').length;

                // Assuming we might not have endpoints for reports/notifications yet, mocking 0 or trying to fetch if possible
                // For now, using placeholders or handling 404s gracefully if I try to fetch them

                setStats({
                    upcomingAppointments: upcoming,
                    pendingReports: 0, // Placeholder
                    unreadNotifications: 0 // Placeholder
                });

                setRecentAppointments(appointments.slice(0, 3)); // Show top 3

            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const QuickAction = ({ to, icon: Icon, label, colorClass }) => (
        <Link to={to} className="group">
            <Card className="hover:shadow-md transition-all duration-300 border-l-4" style={{ borderLeftColor: 'var(--primary)' }}>
                <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-full ${colorClass} bg-opacity-10 group-hover:bg-opacity-20 transition-colors`}>
                            <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
                        </div>
                        <span className="font-semibold text-lg">{label}</span>
                    </div>
                </CardContent>
            </Card>
        </Link>
    );

    return (
        <div className="space-y-8 p-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name?.split(' ')[0] || 'Patient'}!</h1>
                <p className="text-muted-foreground mt-2">Here's an overview of your health dashboard today.</p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
                        <Calendar className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        {loading ? <Skeleton className="h-8 w-16" /> : (
                            <div className="text-2xl font-bold">{stats.upcomingAppointments}</div>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">Scheduled visits</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Pending Reports</CardTitle>
                        <FlaskConical className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        {loading ? <Skeleton className="h-8 w-16" /> : (
                            <div className="text-2xl font-bold">{stats.pendingReports}</div>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">Lab results waiting</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                        <CardTitle className="text-sm font-medium">Notifications</CardTitle>
                        <Bell className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        {loading ? <Skeleton className="h-8 w-16" /> : (
                            <div className="text-2xl font-bold">{stats.unreadNotifications}</div>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">New updates</p>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <div>
                <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <QuickAction to="/portal/book-appointment" icon={Plus} label="Book Appointment" colorClass="bg-primary text-primary" />
                    <QuickAction to="/portal/appointments" icon={Calendar} label="History" colorClass="bg-blue-500 text-blue-500" />
                    <QuickAction to="/portal/prescriptions" icon={FileText} label="Prescriptions" colorClass="bg-green-500 text-green-500" />
                    <QuickAction to="/portal/lab-reports" icon={FlaskConical} label="Lab Reports" colorClass="bg-purple-500 text-purple-500" />
                </div>
            </div>

            {/* Recent Activity / Appointments */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Upcoming Schedule</CardTitle>
                        <CardDescription>Your next confirmed appointments.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-16 w-full" />
                                <Skeleton className="h-16 w-full" />
                            </div>
                        ) : recentAppointments.filter(a => new Date(a.appointmentDate) >= new Date()).length > 0 ? (
                            <div className="space-y-4">
                                {recentAppointments
                                    .filter(a => new Date(a.appointmentDate) >= new Date())
                                    .slice(0, 3)
                                    .map((apt) => (
                                        <div key={apt._id} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center gap-4">
                                                <div className="bg-primary/10 p-2 rounded-full text-primary">
                                                    <Calendar className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <h4 className="font-semibold">{apt.doctor?.fullName || 'Doctor'}</h4>
                                                    <p className="text-sm text-muted-foreground">
                                                        {format(new Date(apt.appointmentDate), 'PPP')} at {apt.timeSlot}
                                                    </p>
                                                </div>
                                            </div>
                                            <Button variant="outline" size="sm" asChild>
                                                <Link to={`/portal/appointments`}>Details</Link>
                                            </Button>
                                        </div>
                                    ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                <Clock className="h-10 w-10 mx-auto mb-3 opacity-20" />
                                <p>No upcoming appointments.</p>
                                <Button variant="link" asChild className="mt-2">
                                    <Link to="/portal/book-appointment">Book Now</Link>
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Health Tips or Banner */}
                <Card className="bg-gradient-to-br from-primary/90 to-blue-600 text-white border-none shadow-lg">
                    <CardHeader>
                        <CardTitle>Stay Healthy!</CardTitle>
                        <CardDescription className="text-blue-100">Daily health tip just for you.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-lg font-medium leading-relaxed">
                            "Drink at least 8 glasses of water today. Staying hydrated helps maintain energy levels and brain function."
                        </p>
                        <Button variant="secondary" className="mt-6 w-full sm:w-auto">
                            Read More Tips
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
