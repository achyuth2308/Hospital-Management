import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button'; // Ensure Button is imported
import { format } from 'date-fns';

const DoctorPrescriptions = () => {
    const [prescriptions, setPrescriptions] = useState([]);

    useEffect(() => {
        // Fetch logic
        const fetch = async () => {
            const res = await api.get('/doctor/prescriptions'); // endpoint check
            setPrescriptions(res.data.data || res.data);
        };
        fetch();
    }, []);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Prescriptions History</h1>
            <div className="grid gap-4">
                {prescriptions.map(p => (
                    <Card key={p._id}>
                        <CardHeader>
                            <CardTitle>{p.patient?.name} - {format(new Date(p.createdAt), 'PPP')}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>{p.medicines?.length} medicines prescribed.</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};
export default DoctorPrescriptions;
