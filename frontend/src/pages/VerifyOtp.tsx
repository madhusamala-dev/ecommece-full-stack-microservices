import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authApi } from '../api/auth';
import { setCredentials } from '../store/authSlice';
import { Shield, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VerifyOtp() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const email = (location.state as any)?.email || '';
  const signupData = (location.state as any)?.signupData;

  useEffect(() => {
    if (!email) navigate('/signup');
  }, [email, navigate]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Please enter complete OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.completeSignup(signupData);
      if (response.data.success && response.data.data) {
        dispatch(setCredentials(response.data.data));
        toast.success('Account created successfully!');
        navigate('/');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      await authApi.resendOtp(email);
      toast.success('OTP resent to your email');
    } catch (error: any) {
      toast.error('Failed to resend OTP');
    }
  };

  return (
    <div className="card">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 rounded-full mb-4">
          <Shield className="w-6 h-6 text-primary-600" />
        </div>
        <h2 className="text-2xl font-bold">Verify OTP</h2>
        <p className="text-gray-600 mt-2">Enter the 6-digit code sent to <strong>{email}</strong></p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-center gap-3">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputRefs.current[index] = el; }}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-12 h-14 text-center text-xl font-bold border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          ))}
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Verifying...' : 'Verify OTP'}
        </button>

        <button type="button" onClick={handleResendOtp} className="flex items-center justify-center gap-2 text-sm text-primary-600 hover:text-primary-700 w-full">
          <RefreshCw className="w-4 h-4" /> Resend OTP
        </button>
      </form>
    </div>
  );
}
