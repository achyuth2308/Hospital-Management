import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { UserPlus, Pencil, Power, Loader2, Phone, Mail } from 'lucide-react';

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', phone: '',
        department: '', experience: '', fee: '',
        status: 'ACTIVE'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [docRes, deptRes] = await Promise.all([
                api.get('/admin/doctors'),
                api.get('/admin/departments')
            ]);
            setDoctors(docRes.data.data || docRes.data);
            setDepartments(deptRes.data.data || deptRes.data);
        } catch (error) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editingDoctor) {
                await api.put(`/admin/doctors/${editingDoctor._id}`, formData);
                toast.success('Doctor profile updated');
            } else {
                // Assuming POST /admin/doctors creates a new doctor user
                // Backend usually requires a password for new users. 
                // We'll set a default one or expect backend to generate it.
                // Assuming payload alignment.
                await api.post('/admin/doctors', { ...formData, password: 'Password@123' });
                toast.success('Doctor added successfully');
            }
            setIsDialogOpen(false);
            fetchData();
            resetForm();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const toggleStatus = async (doctor) => {
        try {
            const newStatus = doctor.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
            await api.put(`/admin/doctors/${doctor._id}/status`, { status: newStatus });
            toast.success(`Doctor marked as ${newStatus}`);
            fetchData();
        } catch (error) {
            // Fallback if specific status endpoint doesn't exist, try full update
            try {
                await api.put(`/admin/doctors/${doctor._id}`, { status: doctor.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' });
                toast.success('Status updated');
                fetchData();
            } catch (e) {
                toast.error('Failed to update status');
            }
        }
    };

    const openEdit = (doctor) => {
        setEditingDoctor(doctor);
        setFormData({
            firstName: doctor.firstName,
            lastName: doctor.lastName,
            email: doctor.email,
            phone: doctor.phone,
            department: doctor.department?._id || doctor.department, // Handle populated object or ID
            experience: doctor.experience,
            fee: doctor.fee,
            status: doctor.status
        });
        setIsDialogOpen(true);
    };

    const resetForm = () => {
        setEditingDoctor(null);
        setFormData({
            firstName: '', lastName: '', email: '', phone: '',
            department: '', experience: '', fee: '', status: 'ACTIVE'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Doctors Management</h1>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) resetForm();
                }}>
                    <DialogTrigger asChild>
                        <Button>
                            <UserPlus className="mr-2 h-4 w-4" /> Add Doctor
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>{editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">First Name</label>
                                <Input name="firstName" value={formData.firstName} onChange={handleInputChange} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Last Name</label>
                                <Input name="lastName" value={formData.lastName} onChange={handleInputChange} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Email</label>
                                <Input name="email" type="email" value={formData.email} onChange={handleInputChange} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Phone</label>
                                <Input name="phone" value={formData.phone} onChange={handleInputChange} required />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Department</label>
                                <Select
                                    value={formData.department}
                                    onValueChange={(val) => setFormData({ ...formData, department: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Department" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departments.map(d => (
                                            <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Experience (Years)</label>
                                <Input name="experience" type="number" value={formData.experience} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Consultation Fee</label>
                                <Input name="fee" type="number" value={formData.fee} onChange={handleInputChange} required />
                            </div>

                            <DialogFooter className="col-span-2 pt-4">
                                <Button type="submit" disabled={submitting} className="w-full">
                                    {submitting ? <Loader2 className="animate-spin h-4 w-4" /> : (editingDoctor ? 'Update Profile' : 'Create Doctor')}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Doctor</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
                        ) : doctors.map((doc) => (
                            <TableRow key={doc._id}>
                                <TableCell>
                                    <div className="font-medium">Dr. {doc.firstName} {doc.lastName}</div>
                                    <div className="text-xs text-muted-foreground">{doc.experience} Years Exp.</div>
                                </TableCell>
                                <TableCell>{doc.department?.name || 'N/A'}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col text-sm">
                                        <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {doc.email}</span>
                                        <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {doc.phone}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={doc.status === 'ACTIVE' ? 'default' : 'secondary'}>
                                        {doc.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="ghost" size="icon" onClick={() => openEdit(doc)}>
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className={doc.status === 'ACTIVE' ? 'text-red-500' : 'text-green-500'}
                                        onClick={() => toggleStatus(doc)}
                                    >
                                        <Power className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default Doctors;
