import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '@/api/axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar'; // Ensure calendar component exists or use standard input
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CalendarIcon, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';

// Assuming basic Calendar component from shadcn/ui is available. 
// If not, I'll fallback to standard date input if `Calendar` import fails (but user said "Use shadcn/ui").
// I'll proceed assuming standard shadcn structure.

const BookAppointment = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const preselectedDoctorId = searchParams.get('doctor');

    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);

    // Data
    const [departments, setDepartments] = useState([]);
    const [doctors, setDoctors] = useState([]);

    // Selection
    const [selectedDept, setSelectedDept] = useState("");
    const [selectedDoctor, setSelectedDoctor] = useState(preselectedDoctorId || "");
    const [date, setDate] = useState(new Date());
    const [timeSlot, setTimeSlot] = useState("");
    const [reason, setReason] = useState("");

    // Mock slots (Real app would fetch availability)
    const timeSlots = [
        "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
        "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM",
        "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
    ];

    useEffect(() => {
        const fetchMetadata = async () => {
            try {
                const [deptRes, docRes] = await Promise.all([
                    api.get('/departments'),
                    api.get('/doctors')
                ]);
                setDepartments(deptRes.data.data || deptRes.data);
                setDoctors(docRes.data.data || docRes.data);

                if (preselectedDoctorId) {
                    const doc = (docRes.data.data || docRes.data).find(d => d._id === preselectedDoctorId || d.id === preselectedDoctorId);
                    if (doc) {
                        setSelectedDept(doc.department?._id || doc.department);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch booking data", error);
                toast.error("Could not load departments/doctors");
            }
        };
        fetchMetadata();
    }, [preselectedDoctorId]);

    const filteredDoctors = selectedDept
        ? doctors.filter(doc => (doc.department?._id || doc.department) === selectedDept)
        : doctors;

    const handleSubmit = async () => {
        if (!selectedDoctor || !date || !timeSlot) {
            toast.error("Please complete all fields");
            return;
        }

        setIsLoading(true);
        try {
            await api.post('/appointments/book', {
                doctorId: selectedDoctor,
                appointmentDate: date.toISOString(),
                timeSlot,
                reason: reason || "General Checkup"
            });
            toast.success("Appointment booked successfully!");
            navigate('/portal/appointments');
        } catch (error) {
            console.error("Booking failed", error);
            toast.error(error.response?.data?.message || "Failed to book appointment. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold mb-8 text-center">Book an Appointment</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Appointment Details</CardTitle>
                    <CardDescription>Fill in the details to schedule your visit.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">

                    {/* Department Selection */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Department</label>
                        <Select value={selectedDept} onValueChange={(val) => { setSelectedDept(val); setSelectedDoctor(""); }}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Department" />
                            </SelectTrigger>
                            <SelectContent>
                                {departments.map(dept => (
                                    <SelectItem key={dept._id} value={dept._id}>{dept.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Doctor Selection */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Doctor</label>
                        <Select value={selectedDoctor} onValueChange={setSelectedDoctor} disabled={!selectedDept}>
                            <SelectTrigger>
                                <SelectValue placeholder={!selectedDept ? "Select Department First" : "Select Doctor"} />
                            </SelectTrigger>
                            <SelectContent>
                                {filteredDoctors.map(doc => (
                                    <SelectItem key={doc._id} value={doc._id}>{doc.fullName}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Date and Time */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 flex flex-col">
                            <label className="text-sm font-medium">Date</label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        onSelect={setDate}
                                        initialFocus
                                        disabled={(date) => date < new Date()}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Time Slot</label>
                            <Select value={timeSlot} onValueChange={setTimeSlot}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Time" />
                                </SelectTrigger>
                                <SelectContent>
                                    {timeSlots.map(slot => (
                                        <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Reason */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Reason for Visit (Optional)</label>
                        <textarea
                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            placeholder="Briefly describe your symptoms..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={handleSubmit} disabled={isLoading || !selectedDoctor || !date || !timeSlot}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                        Confirm Booking
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
};

export default BookAppointment;
