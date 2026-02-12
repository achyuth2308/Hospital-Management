import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea'; // Need to create or use standard
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Play, CheckCircle, FileText, FlaskConical, Loader2 } from 'lucide-react';

const DoctorAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedApt, setSelectedApt] = useState(null);

    // Prescription Modal State
    const [prescriptionOpen, setPrescriptionOpen] = useState(false);
    const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
    const [notes, setNotes] = useState('');
    const [prescribing, setPrescribing] = useState(false);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const response = await api.get('/doctor/appointments'); // Fetch all or active
            setAppointments(response.data.data || response.data);
        } catch (error) {
            console.error("Failed to fetch appointments", error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/doctor/appointments/${id}/status`, { status });
            toast.success(`Appointment marked as ${status}`);
            fetchAppointments();
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const handlePrescriptionSubmit = async () => {
        setPrescribing(true);
        try {
            // Determine backend structure. Usually POST /prescriptions
            await api.post('/prescriptions', {
                appointmentId: selectedApt._id,
                patientId: selectedApt.patientId, // Ensure appointment object has this
                medicines,
                notes
            });

            toast.success("Prescription saved");
            setPrescriptionOpen(false);

            // Auto complete appointment if desired, or let doctor do it
            if (confirm("Mark appointment as COMPLETED?")) {
                await updateStatus(selectedApt._id, 'COMPLETED');
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to save prescription");
        } finally {
            setPrescribing(false);
        }
    };

    const addMedicine = () => {
        setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);
    };

    const updateMedicine = (index, field, value) => {
        const newMeds = [...medicines];
        newMeds[index][field] = value;
        setMedicines(newMeds);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">My Appointments</h1>

            <div className="grid gap-6">
                {loading ? <p>Loading...</p> : appointments.map((apt) => (
                    <Card key={apt._id} className="overflow-hidden">
                        <CardContent className="p-6 flex flex-col md:flex-row justify-between gap-4">
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-xl font-semibold">{apt.patientName}</h3>
                                    <Badge variant={
                                        apt.status === 'COMPLETED' ? 'secondary' :
                                            apt.status === 'IN_PROGRESS' ? 'default' : 'outline'
                                    }>
                                        {apt.status}
                                    </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">ID: {apt._id}</p>
                                <p className="text-sm font-medium">Reason: {apt.reason}</p>
                            </div>

                            <div className="flex items-center gap-2">
                                {apt.status === 'CONFIRMED' && (
                                    <Button onClick={() => updateStatus(apt._id, 'IN_PROGRESS')}>
                                        <Play className="mr-2 h-4 w-4" /> Start Consult
                                    </Button>
                                )}

                                {apt.status === 'IN_PROGRESS' && (
                                    <>
                                        <Dialog open={prescriptionOpen && selectedApt?._id === apt._id} onOpenChange={(open) => {
                                            setPrescriptionOpen(open);
                                            if (open) setSelectedApt(apt);
                                            else {
                                                setMedicines([{ name: '', dosage: '', frequency: '', duration: '' }]);
                                                setNotes('');
                                            }
                                        }}>
                                            <DialogTrigger asChild>
                                                <Button variant="outline" onClick={() => setSelectedApt(apt)}>
                                                    <FileText className="mr-2 h-4 w-4" /> Prescribe
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-3xl">
                                                <DialogHeader>
                                                    <DialogTitle>Write Prescription for {apt.patientName}</DialogTitle>
                                                </DialogHeader>
                                                <div className="space-y-4 py-4">
                                                    {medicines.map((med, index) => (
                                                        <div key={index} className="grid grid-cols-4 gap-2 items-end">
                                                            <div className="col-span-1">
                                                                <label className="text-xs">Medicine Name</label>
                                                                <Input
                                                                    placeholder="Paracetamol"
                                                                    value={med.name}
                                                                    onChange={(e) => updateMedicine(index, 'name', e.target.value)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs">Dosage</label>
                                                                <Input
                                                                    placeholder="500mg"
                                                                    value={med.dosage}
                                                                    onChange={(e) => updateMedicine(index, 'dosage', e.target.value)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs">Frequency</label>
                                                                <Input
                                                                    placeholder="1-0-1"
                                                                    value={med.frequency}
                                                                    onChange={(e) => updateMedicine(index, 'frequency', e.target.value)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs">Duration</label>
                                                                <Input
                                                                    placeholder="5 days"
                                                                    value={med.duration}
                                                                    onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <Button type="button" variant="ghost" size="sm" onClick={addMedicine}>+ Add Medicine</Button>

                                                    <div className="space-y-2">
                                                        <label className="text-sm font-medium">Notes / Diagnosis</label>
                                                        <textarea
                                                            className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                            placeholder="Clinical notes..."
                                                            value={notes}
                                                            onChange={(e) => setNotes(e.target.value)}
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button onClick={handlePrescriptionSubmit} disabled={prescribing}>
                                                        {prescribing ? <Loader2 className="animate-spin h-4 w-4" /> : 'Save Prescription'}
                                                    </Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>

                                        <Button variant="default" className="bg-green-600 hover:bg-green-700" onClick={() => updateStatus(apt._id, 'COMPLETED')}>
                                            <CheckCircle className="mr-2 h-4 w-4" /> Finish
                                        </Button>
                                    </>
                                )}

                                <Button variant="ghost" size="icon">
                                    <FlaskConical className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default DoctorAppointments;
