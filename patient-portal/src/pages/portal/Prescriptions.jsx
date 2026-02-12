import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, Download, Pill } from 'lucide-react';
import { format } from 'date-fns';

const Prescriptions = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPrescriptions = async () => {
            try {
                // Assuming endpoint
                const response = await api.get('/prescriptions/my-prescriptions');
                setPrescriptions(response.data.data || response.data);
            } catch (error) {
                console.error("Failed to load prescriptions", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPrescriptions();
    }, []);

    const handleDownload = (id) => {
        // Mock download logic or redirect to PDF URL if available
        alert("Downloading prescription...");
    };

    return (
        <div className="space-y-6 container mx-auto p-4 max-w-5xl">
            <h1 className="text-3xl font-bold">My Prescriptions</h1>

            {loading ? (
                <div className="grid md:grid-cols-2 gap-4">
                    {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
                </div>
            ) : prescriptions.length > 0 ? (
                <div className="grid md:grid-cols-1 gap-4">
                    {prescriptions.map((rx) => (
                        <Card key={rx._id} className="hover:shadow-md transition-shadow">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-lg font-semibold flex items-center">
                                    <Pill className="mr-2 h-5 w-5 text-primary" />
                                    Rx #{rx._id.slice(-6).toUpperCase()}
                                </CardTitle>
                                <span className="text-sm text-muted-foreground">{format(new Date(rx.date), 'PPP')}</span>
                            </CardHeader>
                            <CardContent>
                                <div className="flex justify-between items-center mt-2">
                                    <div>
                                        <p className="font-medium">Dr. {rx.doctor?.fullName}</p>
                                        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                                            {rx.medicines?.map(m => m.name).join(', ') || "Medicines details"}
                                        </p>
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => handleDownload(rx._id)}>
                                        <Download className="mr-2 h-4 w-4" /> Download
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                    <h3 className="text-lg font-medium text-muted-foreground">No prescriptions recorded</h3>
                </div>
            )}
        </div>
    );
};

export default Prescriptions;
