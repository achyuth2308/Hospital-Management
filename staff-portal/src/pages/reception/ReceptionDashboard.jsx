import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Clock, CheckCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const ReceptionDashboard = () => {
    const [stats, setStats] = useState({ waiting: 0, inProgress: 0, completed: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch queue stats or raw appointments
                const response = await api.get('/appointments/today'); // Assuming general endpoint
                const data = response.data.data || response.data;

                setStats({
                    waiting: data.filter(a => a.status === 'CONFIRMED' || a.status === 'WAITING').length,
                    inProgress: data.filter(a => a.status === 'IN_PROGRESS').length,
                    completed: data.filter(a => a.status === 'COMPLETED').length
                });

            } catch (error) {
                console.error("Failed to load dashboard", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const StatCard = ({ title, value, icon: Icon, color }) => (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className={`h-4 w-4 text-${color}-500`} />
            </CardHeader>
            <CardContent>
                {loading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{value}</div>}
            </CardContent>
        </Card>
    );

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Reception Dashboard</h1>
            <div className="grid gap-4 md:grid-cols-3">
                <StatCard title="Waiting Queue" value={stats.waiting} icon={Users} color="amber" />
                <StatCard title="In Progress" value={stats.inProgress} icon={Clock} color="blue" />
                <StatCard title="Completed" value={stats.completed} icon={CheckCircle} color="green" />
            </div>

            <div className="grid gap-4 grid-cols-1">
                <Card>
                    <CardHeader><CardTitle>Live Queue Status</CardTitle></CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Detailed queue list goes here...</p>
                        {/* Could reuse Appointment list component here */}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default ReceptionDashboard;
