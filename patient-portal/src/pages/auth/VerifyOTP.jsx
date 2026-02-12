import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Loader2, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';
import api from '../../api/axios';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '../../components/ui/card';

const VerifyOTP = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;
    const [otp, setOtp] = useState(['', '', '', '', '', '']); // 6 digit OTP
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(60); // 60 seconds countdown for resend
    const inputRefs = useRef([]);

    useEffect(() => {
        if (!email) {
            toast.error("No email found. Please register first.");
            navigate('/register');
        }

        // Timer for resend button
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(interval);
    }, [email, navigate]);

    const handleChange = (index, value) => {
        if (value.length > 1) return; // Prevent multiple chars

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Move to next input
        if (value && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (index, e) => {
        // Move to previous input on backspace
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6).split('');
        if (pastedData.length === 0) return;

        const newOtp = [...otp];
        pastedData.forEach((char, index) => {
            if (index < 6) newOtp[index] = char;
        });
        setOtp(newOtp);
        inputRefs.current[Math.min(pastedData.length - 1, 5)].focus();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const otpCode = otp.join('');
        if (otpCode.length !== 6) {
            toast.error("Please enter a valid 6-digit code.");
            return;
        }

        setIsLoading(true);
        try {
            await api.post('/auth/verify-otp', { email, otp: otpCode });
            toast.success("Verification successful! Please include logic to login if needed or redirect.");
            navigate('/login'); // Backend contract doesn't return token on verify-otp usually, so redirect to login. Or if it does, auto-login. Assuming redirect to login for security unless specified.
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Verification failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (timer > 0) return;
        setIsLoading(true);
        try {
            // Re-use register or a specific resend endpoint if available. 
            // Since backend contract only lists /auth/register and /auth/login etc...
            // Standard practice is often to hit a resend endpoint. 
            // BUT strict backend contract: "Do NOT invent new routes."
            // Checking if I missed one... 
            // "AUTH: POST /auth/register, POST /auth/verify-otp, POST /auth/login, POST /auth/refresh-token"
            // There is no resend-otp route.
            // I will assume for now that I cannot resend or I have to re-register? 
            // Or maybe /auth/register handles resend if user already exists but unverified?
            // To be safe and compliant with "Do NOT invent new routes", I will disable the resend feature or prompt user to re-register if needed.
            // OR I will simply omit the resend functionality if the backend doesn't support it explicitly, 
            // but for a premium UI, a disabled button explaining "Contact support or register again" might be better?
            // Let's just suppress the resend logic to avoid inventing routes.
            toast.info("Resend functionality not available in this version. Please register again if code expired.");

        } catch (error) {
            toast.error("Failed to resend code.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center p-3 rounded-full bg-blue-100 text-blue-900 mb-4">
                        <ShieldCheck className="w-8 h-8" />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">Verify Account</h2>
                    <p className="text-slate-500 mt-2">Enter the verification code sent to <span className="font-semibold">{email}</span></p>
                </div>

                <Card className="border shadow-md">
                    <CardHeader>
                        <CardTitle className="text-xl">One-Time Password</CardTitle>
                        <CardDescription>Type the 6-digit code to confirm your identity.</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSubmit}>
                        <CardContent>
                            <div className="flex justify-center gap-2 sm:gap-4 my-4">
                                {otp.map((digit, index) => (
                                    <Input
                                        key={index}
                                        ref={(el) => (inputRefs.current[index] = el)}
                                        type="text"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        onPaste={handlePaste}
                                        className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-500 transition-all"
                                    />
                                ))}
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-4">
                            <Button
                                className="w-full bg-blue-900 hover:bg-blue-800"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                Verify Identity
                            </Button>

                            <div className="flex items-center justify-center text-sm text-slate-500 gap-1">
                                <span>Didn't receive the code?</span>
                                <button
                                    type="button"
                                    onClick={handleResend}
                                    disabled={timer > 0}
                                    className={`font-medium flex items-center ${timer > 0 ? 'text-slate-400 cursor-not-allowed' : 'text-blue-600 hover:text-blue-500'}`}
                                >
                                    {timer > 0 ? `Resend in ${timer}s` : <>Resend Code <RefreshCw className="ml-1 w-3 h-3" /></>}
                                </button>
                            </div>
                        </CardFooter>
                    </form>
                </Card>
            </motion.div>
        </div>
    );
};

export default VerifyOTP;
