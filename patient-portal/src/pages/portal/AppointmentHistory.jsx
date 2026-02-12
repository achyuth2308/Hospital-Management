import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Calendar, Clock, MapPin, User, XCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const getStatusColor = (status) => {
    switch (status) {
        case 'CONFIRMED': return 'bg-green-100 text-green-800 hover:bg-green-100';
        case 'CANCELLED': return 'bg-red-100 text-red-800 hover:bg-red-100';
        case 'PENDING': return 'bg-amber-100 text-amber-800 hover:bg-amber-100';
        case 'COMPLETED': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
        default: return 'bg-gray-100 text-gray-800';
    }
};

const AppointmentHistory = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const response = await api.get('/appointments/my-appointments');
                setAppointments(response.data.data || response.data);
            } catch (error) {
                console.error("Failed to fetch appointments", error);

                // If API is missing or fails, show empty state instead of crashing
                // toast.error("Could not load appointments."); 
            } finally {
                setLoading(false);
            }
        };
        fetchAppointments();
    }, []);

    const handleCancel = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
        try {
            await api.put(`/appointments/cancel/${id}`);
            toast.success("Appointment cancelled successfully.");
            // Refresh list
            const response = await api.get('/appointments/my-appointments');
            setAppointments(response.data.data || response.data);
        } catch (error) {
            console.error("Cancellation failed", error);
            toast.error("Failed to cancel appointment.");
        }
    };

    return (
        <div className="space-y-6 container mx-auto p-4 max-w-5xl">
            <h1 className="text-3xl font-bold">My Appointments</h1>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
                </div>
            ) : appointments.length > 0 ? (
                <div className="grid gap-6">
                    {appointments.map((apt) => (
                        <Card key={apt._id} className="overflow-hidden">
                            <CardContent className="p-0">
                                <div className="flex flex-col sm:flex-row">
                                    {/* Left Status Strip */}
                                    <div className={`w-full sm:w-2 ${getStatusColor(apt.status).split(' ')[0]} min-h-[5px] sm:min-h-full`} />

                                    <div className="p-6 flex-1 flex flex-col sm:flex-row gap-6 justify-between items-start sm:items-center">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2">
                                                <Badge className={getStatusColor(apt.status)} variant="outline">
                                                    {apt.status}
                                                </Badge>
                                                <span className="text-sm text-muted-foreground">ID: {apt.appointmentId || apt._id.slice(-6)}</span>
                                            </div>

                                            <div>
                                                <h3 className="text-xl font-semibold flex items-center gap-2">
                                                    <User className="h-5 w-5 text-primary" />
                                                    {apt.doctor?.fullName || "Unassigned Doctor"}
                                                </h3>
                                                <p className="text-sm text-muted-foreground ml-7">{apt.doctor?.department?.name || "General Medicine"}</p>
                                            </div>

                                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <Calendar className="h-4 w-4" />
                                                    {format(new Date(apt.appointmentDate), 'PPP')}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Clock className="h-4 w-4" />
                                                    {apt.timeSlot}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="h-4 w-4" />
                                                    Room 302
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-row sm:flex-col gap-3 w-full sm:w-auto">
                                            {apt.status === 'CONFIRMED' || apt.status === 'PENDING' ? (
                                                <Button variant="destructive" size="sm" onClick={() => handleCancel(apt._id)}>
                                                    Cancel
                                                </Button>
                                            ) : null}
                                            {apt.status === 'COMPLETED' && (
                                                <Button variant="outline" size="sm" asChild>
                                                    <a href={`/portal/prescriptions?appointment=${apt._id}`}>View Rx</a>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                    <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                    <h3 className="text-lg font-medium text-muted-foreground">No appointment history found</h3>
                    <Button variant="link" className="mt-2" asChild>
                        <a href="/portal/book-appointment">Book your first appointment</a>
                    </Button>
                </div>
            )}
        </div>
    );
};

export default AppointmentHistory;
