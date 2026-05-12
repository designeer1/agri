import { useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function ForgotPassword({ onClose }) {
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const sendOTP = async () => {
    if (!phone) {
      toast.error('Phone number is required');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password/send-otp', { phone });
      toast.success('OTP sent! Check the Django terminal for the code.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!otp || !newPassword) {
      toast.error('OTP and new password are required');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password/verify-otp', { phone, otp, new_password: newPassword });
      toast.success('Password reset successfully. Please login.');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-96">
        {step === 1 && (
          <>
            <h2 className="text-xl font-bold mb-4">Forgot Password</h2>
            <input
              type="tel"
              placeholder="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-2 border rounded mb-3"
            />
            <button
              onClick={sendOTP}
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
            <button
              onClick={onClose}
              className="w-full mt-2 text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          </>
        )}
        {step === 2 && (
          <>
            <h2 className="text-xl font-bold mb-4">Verify OTP & Reset Password</h2>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full p-2 border rounded mb-3"
            />
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-2 border rounded mb-3"
            />
            <button
              onClick={resetPassword}
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
            <button
              onClick={onClose}
              className="w-full mt-2 text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          </>
        )}
      </div>
    </div>
  );
}