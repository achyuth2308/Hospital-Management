import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/api/axios';
import useAuthStore from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { MapPin, Stethoscope } from 'lucide-react';

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDept, setSelectedDept] = useState("all");

    const { isAuthenticated } = useAuthStore();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch doctors and departments in parallel
                const [doctorsRes, deptsRes] = await Promise.all([
                    api.get('/doctors'),
                    api.get('/departments')
                ]);

                setDoctors(doctorsRes.data.data || doctorsRes.data);
                setDepartments(deptsRes.data.data || deptsRes.data);
            } catch (error) {
                console.error('Failed to fetch data:', error);
                toast.error('Failed to load doctors list.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleBook = (doctorId) => {
        if (!isAuthenticated) {
            toast.info("Please login to book an appointment");
            navigate('/login');
            return;
        }
        navigate(`/portal/book-appointment?doctor=${doctorId}`);
    };

    const filteredDoctors = selectedDept === "all"
        ? doctors
        : doctors.filter(doc => doc.department?._id === selectedDept || doc.department === selectedDept);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Find a Doctor</h1>
                    <p className="text-muted-foreground mt-2">Book an appointment with our expert specialists.</p>
                </div>

                {/* Department Filter */}
                <div className="w-full md:w-64">
                    <Select value={selectedDept} onValueChange={setSelectedDept}>
                        <SelectTrigger>
                            <SelectValue placeholder="Filter by Department" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Departments</SelectItem>
                            {departments.map(dept => (
                                <SelectItem key={dept._id || dept.id} value={dept._id || dept.id}>
                                    {dept.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row gap-4 items-center">
                                <Skeleton className="h-12 w-12 rounded-full" />
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-32" />
                                    <Skeleton className="h-3 w-24" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-4 w-full mb-2" />
                                <Skeleton className="h-4 w-3/4" />
                            </CardContent>
                            <CardFooter>
                                <Skeleton className="h-9 w-full rounded-md" />
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : filteredDoctors.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDoctors.map((doc) => (
                        <Card key={doc._id || doc.id} className="flex flex-col">
                            <CardHeader className="flex flex-row gap-4 items-start">
                                <Avatar className="h-16 w-16 border-2 border-primary/10">
                                    <AvatarImage src={doc.profileImage} alt={doc.fullName} />
                                    <AvatarFallback className="bg-primary/5 text-primary text-xl font-bold">
                                        {doc.fullName?.charAt(0) || 'D'}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-lg">{doc.fullName || `Dr. ${doc.firstName} ${doc.lastName}`}</CardTitle>
                                    <Badge variant="secondary" className="mt-2 font-normal">
                                        {doc.department?.name || "Specialist"}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 space-y-3">
                                <div className="flex items-center text-sm text-muted-foreground">
                                    <MapPin className="h-4 w-4 mr-2 text-primary" />
                                    {doc.location || "Main Hospital Building"}
                                </div>
                                <div className="flex items-center text-sm text-muted-foreground">
                                    <Stethoscope className="h-4 w-4 mr-2 text-primary" />
                                    {doc.experience ? `${doc.experience} Years Experience` : "Expert Specialist"}
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                    {doc.bio || "Dedicated to providing the best patient care with expertise and compassion."}
                                </p>
                            </CardContent>
                            <CardFooter>
                                <Button className="w-full" onClick={() => handleBook(doc._id || doc.id)}>
                                    Book Appointment
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12">
                    <p className="text-lg text-muted-foreground">No doctors found matching your criteria.</p>
                    <Button variant="link" onClick={() => setSelectedDept("all")}>Clear Filters</Button>
                </div>
            )}
        </div>
    );
};

export default Doctors;
