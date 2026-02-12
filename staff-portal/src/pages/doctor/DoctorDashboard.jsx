import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, UserCheck, Clock, CheckCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import useAuthStore from '@/store/authStore';

const DoctorDashboard = () => {
    const { user } = useAuthStore();
    const [appointments, setAppointments] = useState([]);
    const [stats, setStats] = useState({ today: 0, completed: 0, pending: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch today's appointments for this doctor
                // Assuming query params or specific endpoint
                const today = new Date().toISOString().split('T')[0];
                const response = await api.get('/doctor/appointments', { params: { date: today } });
                const data = response.data.data || response.data;

                setAppointments(data);

                // Calculate stats locally if no endpoint
                const completed = data.filter(a => a.status === 'COMPLETED').length;
                const pending = data.filter(a => a.status === 'CONFIRMED' || a.status === 'IN_PROGRESS').length;

                setStats({
                    today: data.length,
                    completed,
                    pending
                });

            } catch (error) {
                console.error("Failed to load dashboard", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Welcome, Dr. {user?.firstName || 'Doctor'}</h1>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Appointments Today</CardTitle>
                        <Calendar className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.today}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Remaining</CardTitle>
                        <Clock className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.pending}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.completed}</div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Today's Schedule</CardTitle>
                        <CardDescription>{format(new Date(), 'PPPP')}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <Skeleton className="h-20 w-full" />
                        ) : appointments.length > 0 ? (
                            <div className="space-y-4">
                                {appointments.map((apt) => (
                                    <div key={apt._id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-primary/10 p-2 rounded-full text-primary font-bold">
                                                {apt.timeSlot}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">{apt.patientName}</h4>
                                                <p className="text-sm text-muted-foreground">{apt.reason || 'General Checkup'}</p>
                                            </div>
                                        </div>
                                        <Button size="sm" variant={apt.status === 'COMPLETED' ? 'outline' : 'default'}>
                                            {apt.status}
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground">
                                No appointments scheduled for today.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default DoctorDashboard;
