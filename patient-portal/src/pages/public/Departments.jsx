import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Activity, Heart, Brain, Bone, Eye, UserPlus } from 'lucide-react'; // Example icons

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                // Determine if we should mock or fetch. 
                // User said "Align strictly with backend endpoints" and "Do NOT create mock APIs".
                // Assuming GET /departments exists.
                const response = await api.get('/departments');
                setDepartments(response.data.data || response.data); // Adjust based on API structure
            } catch (error) {
                console.error('Failed to fetch departments:', error);
                toast.error('Failed to load departments. Please try again later.');
                // Fallback for UI demonstration if API fails (Optional, but user said "Never crash UI")
                // using empty array to show "No departments found" or keep loading false
            } finally {
                setLoading(false);
            }
        };

        fetchDepartments();
    }, []);

    // Helper to map department names to icons (optional aesthetic touch)
    const getIcon = (name) => {
        const lower = name.toLowerCase();
        if (lower.includes('cardio')) return <Heart className="h-8 w-8 text-red-500" />;
        if (lower.includes('neuro')) return <Brain className="h-8 w-8 text-purple-500" />;
        if (lower.includes('ortho')) return <Bone className="h-8 w-8 text-stone-500" />;
        if (lower.includes('ophthal')) return <Eye className="h-8 w-8 text-blue-500" />;
        if (lower.includes('pediat')) return <UserPlus className="h-8 w-8 text-green-500" />;
        return <Activity className="h-8 w-8 text-primary" />;
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8 text-center">Our Departments</h1>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Card key={i} className="overflow-hidden">
                            <CardHeader className="pb-2">
                                <Skeleton className="h-8 w-3/4 mb-2" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-4 w-full mb-2" />
                                <Skeleton className="h-4 w-5/6" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : departments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {departments.map((dept) => (
                        <Card key={dept._id || dept.id} className="hover:shadow-lg transition-shadow duration-300">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                                <CardTitle className="text-xl font-semibold">
                                    {dept.name}
                                </CardTitle>
                                {getIcon(dept.name)}
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-base mt-2">
                                    {dept.description || "Leading the way in specialized medical care."}
                                </CardDescription>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-muted-foreground">
                    <p>No departments available at the moment.</p>
                </div>
            )}
        </div>
    );
};

export default Departments;
