import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, Lock, LogIn } from 'lucide-react';
import { loginSchema } from '../../utils/validators.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useNotification } from '../../hooks/useNotification.js';
import { ROUTES } from '../../constants/routes.js';
import Input from '../../components/common/Input.jsx';
import Checkbox from '../../components/common/Checkbox.jsx';
import Button from '../../components/common/Button.jsx';
import { authApi } from '../../api/auth.api.js';

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { notifySuccess, notifyError } = useNotification();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      // Actual API call
      // const response = await authApi.login(data);
      // login(response.user, response.token, data.rememberMe);
      
      // MOCK LOGIN FOR DEVELOPMENT
      setTimeout(() => {
        const mockUser = {
          id: 1,
          name: 'Admin User',
          firstName: 'Admin',
          lastName: 'User',
          email: data.email,
          role: 'super_admin',
        };
        const mockToken = 'mock-jwt-token-12345';
        
        login(mockUser, mockToken, data.rememberMe);
        notifySuccess('Successfully logged in');
        navigate(ROUTES.DASHBOARD);
        setIsLoading(false);
      }, 1000);
      
    } catch (error) {
      notifyError(error.message || 'Invalid email or password');
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8 text-center lg:text-left">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Welcome back
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Please enter your details to sign in to your account.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email Address"
          type="email"
          placeholder="admin@fleetops.com"
          leftIcon={<Mail size={18} />}
          error={errors.email?.message}
          {...register('email')}
          required
        />

        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          leftIcon={<Lock size={18} />}
          error={errors.password?.message}
          {...register('password')}
          required
        />

        <div className="flex items-center justify-between">
          <Checkbox
            label="Remember me"
            {...register('rememberMe')}
          />
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          isLoading={isLoading}
          leftIcon={!isLoading && <LogIn size={18} />}
          className="mt-2"
        >
          Sign In
        </Button>
      </form>
      
      <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Don't have an account?{' '}
        <a href="#" className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400">
          Contact administrator
        </a>
      </div>
    </div>
  );
}
