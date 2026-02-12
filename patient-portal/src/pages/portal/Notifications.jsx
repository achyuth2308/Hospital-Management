import { useState, useEffect } from 'react';
import api from '@/api/axios';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, Info, CheckCircle, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                // Assuming endpoint
                const response = await api.get('/notifications');
                setNotifications(response.data.data || response.data);
            } catch (error) {
                console.error("Failed to load notifications", error);
            } finally {
                setLoading(false);
            }
        };
        fetchNotifications();
    }, []);

    const getIcon = (type) => {
        switch (type) {
            case 'SUCCESS': return <CheckCircle className="h-5 w-5 text-green-500" />;
            case 'WARNING': return <AlertTriangle className="h-5 w-5 text-amber-500" />;
            default: return <Info className="h-5 w-5 text-blue-500" />;
        }
    };

    return (
        <div className="space-y-6 container mx-auto p-4 max-w-3xl">
            <h1 className="text-3xl font-bold">Notifications</h1>

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
                </div>
            ) : notifications.length > 0 ? (
                <div className="space-y-4">
                    {notifications.map((notif) => (
                        <Card key={notif._id} className={notif.read ? "bg-background" : "bg-muted/30 border-l-4 border-l-primary"}>
                            <CardContent className="p-4 flex gap-4">
                                <div className="mt-1">
                                    {getIcon(notif.type)}
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-semibold text-sm sm:text-base">{notif.title}</h4>
                                    <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                                    <p className="text-xs text-muted-foreground mt-2 text-right">
                                        {format(new Date(notif.createdAt), 'PP p')}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                    <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                    <h3 className="text-lg font-medium text-muted-foreground">You're all caught up!</h3>
                    <p className="text-sm text-muted-foreground">No new notifications.</p>
                </div>
            )}
        </div>
    );
};

export default Notifications;
