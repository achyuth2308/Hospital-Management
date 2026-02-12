import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { FlaskConical, Download, FileBarChart } from 'lucide-react';
import { format } from 'date-fns';

const LabReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                // Assuming endpoint
                const response = await api.get('/reports/my-reports');
                setReports(response.data.data || response.data);
            } catch (error) {
                console.error("Failed to load reports", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReports();
    }, []);

    return (
        <div className="space-y-6 container mx-auto p-4 max-w-5xl">
            <h1 className="text-3xl font-bold">Lab Reports</h1>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
                </div>
            ) : reports.length > 0 ? (
                <div className="space-y-4">
                    {reports.map((report) => (
                        <Card key={report._id}>
                            <CardContent className="p-6 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="bg-purple-100 p-3 rounded-full text-purple-600">
                                        <FlaskConical className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">{report.testName || "Blood Test"}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {format(new Date(report.date), 'PPP')} • Dr. {report.doctor?.fullName}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Badge variant={report.status === 'COMPLETED' ? 'default' : 'secondary'}>
                                        {report.status || 'PENDING'}
                                    </Badge>
                                    {report.fileUrl && (
                                        <Button variant="ghost" size="icon" asChild>
                                            <a href={report.fileUrl} target="_blank" rel="noopener noreferrer">
                                                <Download className="h-5 w-5 text-muted-foreground hover:text-foreground" />
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                    <FileBarChart className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                    <h3 className="text-lg font-medium text-muted-foreground">No lab reports found</h3>
                </div>
            )}
        </div>
    );
};

export default LabReports;
