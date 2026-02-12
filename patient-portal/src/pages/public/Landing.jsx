import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Calendar, Users, Activity, Phone } from 'lucide-react';
import useAuthStore from '@/store/authStore';

const Landing = () => {
    const { isAuthenticated } = useAuthStore();
    const navigate = useNavigate();

    const handleBookAppointment = () => {
        if (isAuthenticated) {
            navigate('/portal/book-appointment');
        } else {
            navigate('/login');
        }
    };

    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero Section */}
            <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
                {/* Video Background */}
                <div className="absolute inset-0 z-0">
                    <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                        src="https://videos.pexels.com/video-files/7579951/7579951-uhd_2560_1440_25fps.mp4"
                    >
                        {/* Fallback image if video fails or not supported */}
                        <img src="https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&q=80&w=2000" alt="Hospital interior" className="w-full h-full object-cover" />
                    </video>
                    {/* Dark Overlay */}
                    <div className="absolute inset-0 bg-black/50" />
                </div>

                {/* Hero Content */}
                <div className="relative z-10 text-center px-4 max-w-4xl mx-auto text-white space-y-6">
                    <h1 className="text-4xl md:text-6xl font-bold tracking-tight animate-fade-in-up">
                        World-Class Healthcare <br /> <span className="text-primary-foreground">At Your Fingertips</span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-200 max-w-2xl mx-auto">
                        Experience the future of medical care with Clinixa. seamless appointments, expert doctors, and your health records, all in one secure place.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                        <Button
                            size="lg"
                            className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 text-white"
                            onClick={handleBookAppointment}
                        >
                            <Calendar className="mr-2 h-5 w-5" />
                            Book Appointment
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="text-lg px-8 py-6 bg-white/10 hover:bg-white/20 text-white border-white/50 backdrop-blur-sm"
                            asChild
                        >
                            <Link to="/departments">
                                <Activity className="mr-2 h-5 w-5" />
                                Explore Departments
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section className="py-20 bg-background">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold text-foreground">Putting Patients First, Always.</h2>
                            <p className="text-muted-foreground text-lg leading-relaxed">
                                At Clinixa, we believe in a patient-centric approach to healthcare. Our state-of-the-art facilities and dedicated team of specialists ensure that you receive the best care possible.
                            </p>
                            <ul className="space-y-4">
                                {[
                                    '24/7 Emergency Care',
                                    'Advanced Diagnostic Labs',
                                    'Expert Specialists in 20+ Fields',
                                    'Secure Digital Health Records'
                                ].map((item, index) => (
                                    <li key={index} className="flex items-center text-foreground">
                                        <div className="h-2 w-2 bg-primary rounded-full mr-3" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <Button variant="link" className="p-0 h-auto text-primary text-lg" asChild>
                                <Link to="/about" className="flex items-center">
                                    Learn More about Us <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                        <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                            <img
                                src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1000"
                                alt="Hospital Team"
                                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Stats / Features */}
            <section className="py-16 bg-muted/30">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-background p-8 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                            <div className="h-12 w-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-6">
                                <Users className="h-6 w-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Expert Doctors</h3>
                            <p className="text-muted-foreground">Access to over 500+ certified medical specialists across various departments.</p>
                        </div>
                        <div className="bg-background p-8 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                            <div className="h-12 w-12 bg-teal-100 text-teal-600 rounded-lg flex items-center justify-center mb-6">
                                <Activity className="h-6 w-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Advanced Technology</h3>
                            <p className="text-muted-foreground">Equipped with the latest medical technology for accurate diagnosis and treatment.</p>
                        </div>
                        <div className="bg-background p-8 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                            <div className="h-12 w-12 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center mb-6">
                                <Phone className="h-6 w-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-2">24/7 Support</h3>
                            <p className="text-muted-foreground">Round-the-clock medical support and emergency services whenever you need them.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Landing;
