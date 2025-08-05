import React, { useState, useEffect } from 'react';
import { supabase } from '../../utils/supabase';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Alert, AlertDescription } from '../ui/Alert';
import { Shield, Smartphone, CheckCircle, XCircle } from 'lucide-react';

const TwoFactorAuth = ({ onSuccess, onCancel }) => {
  const [step, setStep] = useState('setup'); // 'setup', 'verify', 'enabled'
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (step === 'setup') {
      generateTOTPSecret();
    }
  }, [step]);

  const generateTOTPSecret = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Generate TOTP secret and QR code
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp'
      });

      if (error) throw error;

      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      setStep('verify');
    } catch (err) {
      setError('Failed to generate 2FA setup. Please try again.');
      console.error('2FA setup error:', err);
    } finally {
      setLoading(false);
    }
  };

  const verifyAndEnable2FA = async () => {
    try {
      setLoading(true);
      setError('');
      
      const { data, error } = await supabase.auth.mfa.challenge({
        factorId: secret,
        code: verificationCode
      });

      if (error) throw error;

      setSuccess('Two-factor authentication enabled successfully!');
      setStep('enabled');
      
      setTimeout(() => {
        onSuccess?.();
      }, 2000);
    } catch (err) {
      setError('Invalid verification code. Please try again.');
      console.error('2FA verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    onCancel?.();
  };

  if (step === 'enabled') {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <CardTitle className="text-green-600">2FA Enabled!</CardTitle>
          <CardDescription>
            Your account is now protected with two-factor authentication.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
          <Shield className="w-6 h-6 text-blue-600" />
        </div>
        <CardTitle>Enable Two-Factor Authentication</CardTitle>
        <CardDescription>
          Add an extra layer of security to your account
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {step === 'setup' && (
          <div className="space-y-4">
            <div className="text-center">
              <Smartphone className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                We'll help you set up 2FA using an authenticator app like Google Authenticator or Authy.
              </p>
            </div>
            
            <div className="flex gap-3">
              <Button 
                onClick={generateTOTPSecret} 
                disabled={loading}
                className="flex-1"
              >
                {loading ? 'Setting up...' : 'Set Up 2FA'}
              </Button>
              <Button 
                variant="outline" 
                onClick={handleSkip}
                className="flex-1"
              >
                Skip for Now
              </Button>
            </div>
          </div>
        )}

        {step === 'verify' && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="bg-white p-4 rounded-lg border mb-4">
                {qrCode && (
                  <img 
                    src={qrCode} 
                    alt="QR Code for 2FA" 
                    className="mx-auto"
                  />
                )}
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Scan this QR code with your authenticator app, then enter the 6-digit code below.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Verification Code</label>
              <Input
                type="text"
                placeholder="Enter 6-digit code"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                maxLength={6}
                className="text-center text-lg tracking-widest"
              />
            </div>

            <div className="flex gap-3">
              <Button 
                onClick={verifyAndEnable2FA} 
                disabled={loading || verificationCode.length !== 6}
                className="flex-1"
              >
                {loading ? 'Verifying...' : 'Verify & Enable'}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setStep('setup')}
                className="flex-1"
              >
                Back
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TwoFactorAuth;