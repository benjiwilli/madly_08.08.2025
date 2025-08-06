import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { UserPlus, Eye, EyeOff } from 'lucide-react';

export function SignupForm({ onToggleMode }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    role: 'analyst',
    department: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signUp, authError, clearError } = useAuth();

  const roleOptions = [
    { value: 'analyst', label: 'Analyst' },
    { value: 'vp_director', label: 'VP/Director' },
    { value: 'integration_lead', label: 'Integration Lead' },
    { value: 'partner', label: 'Partner' },
    { value: 'admin', label: 'Admin' }
  ];

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setIsLoading(true);
    clearError();

    if (formData?.password !== formData?.confirmPassword) {
      setIsLoading(false);
      return;
    }

    const userData = {
      full_name: formData?.full_name,
      role: formData?.role,
      department: formData?.department
    };

    const result = await signUp(formData?.email, formData?.password, userData);
    setIsLoading(false);

    if (result?.success) {
      // Show success message or redirect
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e?.target?.name]: e?.target?.value
    }));
  };

  const passwordsMatch = formData?.password === formData?.confirmPassword;

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
          <p className="text-gray-600 mt-2">Join mad lab</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <Input
              id="full_name"
              name="full_name"
              type="text"
              value={formData?.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData?.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
              Role
            </label>
            <Select
              name="role"
              value={formData?.role}
              onChange={handleChange}
              options={roleOptions}
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <Input
              id="department"
              name="department"
              type="text"
              value={formData?.department}
              onChange={handleChange}
              placeholder="e.g., Investment, Operations, Legal"
              className="w-full"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData?.password}
                onChange={handleChange}
                placeholder="Create a password"
                required
                className="w-full pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData?.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
                className={`w-full pr-10 ${!passwordsMatch && formData?.confirmPassword ? 'border-red-300' : ''}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {!passwordsMatch && formData?.confirmPassword && (
              <p className="text-destructive text-xs mt-1">Passwords do not match</p>
            )}
          </div>

          {authError && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-destructive text-sm">{authError}</p>
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading || !passwordsMatch}
            className="w-full bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <button
              onClick={onToggleMode}
              className="text-primary hover:text-blue-700 font-medium"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignupForm;