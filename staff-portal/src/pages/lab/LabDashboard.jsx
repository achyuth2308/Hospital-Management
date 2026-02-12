import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText } from 'lucide-react';
import { toast } from 'sonner';

const LabDashboard = () => {
    const [orders, setOrders] = useState([]);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await api.get('/lab/orders'); // Assuming endpoint
                setOrders(res.data.data || res.data);
            } catch (e) { console.error(e); }
        };
        fetchOrders();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/lab/orders/${id}/status`, { status });
            toast.success("Status updated");
            // Refresh logic
        } catch (e) { toast.error("Failed"); }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Lab Dashboard</h1>
            <Card>
                <CardHeader><CardTitle>Pending Orders</CardTitle></CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Test Name</TableHead>
                                <TableHead>Patient</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map(order => (
                                <TableRow key={order._id}>
                                    <TableCell>{order.testName}</TableCell>
                                    <TableCell>{order.patientName}</TableCell>
                                    <TableCell><Badge>{order.status}</Badge></TableCell>
                                    <TableCell className="space-x-2">
                                        {order.status === 'PENDING' && (
                                            <Button size="sm" onClick={() => updateStatus(order._id, 'PROCESSING')}>Start</Button>
                                        )}
                                        {order.status === 'PROCESSING' && (
                                            <Button size="sm" variant="outline"><Upload className="w-4 h-4" /></Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};
export default LabDashboard;
