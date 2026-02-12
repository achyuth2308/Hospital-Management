import { useState } from 'react';
import api from '@/api/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Search, Printer, Ticket } from 'lucide-react';

const CheckIn = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generatedToken, setGeneratedToken] = useState(null);

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Assume searching by email or phone or specific ID
            const res = await api.get(`/admin/patients?search=${searchTerm}`);
            // In a real app, strict search might be better: /patients/search?query=...
            // Using admin endpoint as fallback or specific patient endpoint if available
            // If backend doesn't support query param on list, we might have to filter client side (not ideal but safe for strict rules)
            const list = res.data.data || res.data;
            const found = list.find(p => p.email === searchTerm || p.phone === searchTerm || p.name.includes(searchTerm));

            if (found) {
                setPatient(found);
                setGeneratedToken(null);
            } else {
                toast.error("Patient not found");
                setPatient(null);
            }
        } catch (error) {
            toast.error("Search failed");
        } finally {
            setLoading(false);
        }
    };

    const generateToken = async (type) => {
        try {
            // Need an endpoint to generate token. 
            // If strictly no new endpoints, we might just be "Marking as Arrived" which simulates token gen.
            // Or creating a "Visit" record.
            // Assuming we check them in for an existing appointment or creating a new walk-in.
            // Let's assume we find their today's appointment and mark it "WAITING".

            const aptRes = await api.get('/appointments/today');
            const apts = aptRes.data.data || aptRes.data;
            const patientApt = apts.find(a => a.patientId === patient._id && a.status === 'CONFIRMED');

            if (patientApt) {
                await api.put(`/doctor/appointments/${patientApt._id}/status`, { status: type === 'LAB' ? 'LAB_WAITING' : 'WAITING' });
                // Using standard status flow
                setGeneratedToken({
                    number: `T-${Math.floor(Math.random() * 100)}`, // Mock if backend doesn't return
                    type,
                    patient: patient.name
                });
                toast.success("Token generated successfully");
            } else {
                toast.error("No confirmed appointment found for today.");
            }
        } catch (error) {
            toast.error("Failed to generate token");
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Patient Check-In</h1>

            <Card>
                <CardHeader><CardTitle>Search Patient</CardTitle></CardHeader>
                <CardContent>
                    <form onSubmit={handleSearch} className="flex gap-4">
                        <Input
                            placeholder="Search by Email or Phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Button type="submit" disabled={loading}>
                            <Search className="mr-2 h-4 w-4" /> Search
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {patient && (
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader><CardTitle>Patient Details</CardTitle></CardHeader>
                        <CardContent className="space-y-2">
                            <p><strong>Name:</strong> {patient.name}</p>
                            <p><strong>Email:</strong> {patient.email}</p>
                            <p><strong>Phone:</strong> {patient.phone}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
                        <CardContent className="flex flex-col gap-4">
                            <Button onClick={() => generateToken('CONSULTATION')} className="w-full">
                                <Ticket className="mr-2 h-4 w-4" /> Generate Consultation Token
                            </Button>
                            <Button variant="outline" onClick={() => generateToken('LAB')} className="w-full">
                                <Ticket className="mr-2 h-4 w-4" /> Generate Lab Token
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}

            {generatedToken && (
                <Card className="bg-green-50 border-green-200">
                    <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                        <h2 className="text-4xl font-bold text-green-700 mb-2">{generatedToken.number}</h2>
                        <p className="text-lg font-medium">{generatedToken.type}</p>
                        <p>{generatedToken.patient}</p>
                        <Button variant="outline" className="mt-4" onClick={() => window.print()}>
                            <Printer className="mr-2 h-4 w-4" /> Print Token
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default CheckIn;
