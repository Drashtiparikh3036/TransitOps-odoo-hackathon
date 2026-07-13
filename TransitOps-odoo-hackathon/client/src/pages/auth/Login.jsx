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
import { motion } from 'framer-motion';

// Premium Staggered Spring Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { type: 'spring', stiffness: 100, damping: 15 }
  }
};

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
    setIsLoading(true);
    const res = await login({
      email: data.email,
      password: data.password,
      rememberMe: data.rememberMe,
    });
    setIsLoading(false);
    if (res.success) {
      navigate(ROUTES.DASHBOARD);
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full luxury-card"
    >
      {/* Header - Shifted slightly higher up with mt-[-1.5rem] and mb-10 */}
      <motion.div variants={itemVariants} className="mb-10 mt-[-1.5rem] text-center lg:text-left">
        <h2 className="text-3xl font-extrabold tracking-tight text-white bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          Welcome back
        </h2>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
          Please enter your credentials to access your console.
        </p>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <motion.div variants={itemVariants}>
          <Input
            label="Email Address"
            type="email"
            placeholder="admin@transitops.in"
            leftIcon={<Mail size={18} className="text-slate-400" />}
            error={errors.email?.message}
            {...register('email')}
            required
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            leftIcon={<Lock size={18} className="text-slate-400" />}
            error={errors.password?.message}
            {...register('password')}
            required
          />
        </motion.div>

        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <Checkbox
            label="Remember me"
            {...register('rememberMe')}
          />
          <Link
            to={ROUTES.FORGOT_PASSWORD}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
          >
            Forgot password?
          </Link>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Button
            type="submit"
            fullWidth
            size="lg"
            isLoading={isLoading}
            leftIcon={!isLoading && <LogIn size={18} />}
            className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.35)] transition-all duration-300 border-none font-semibold rounded-xl"
          >
            Sign In
          </Button>
        </motion.div>
      </form>
      
      {/* Contact Admin */}
      <motion.div variants={itemVariants} className="mt-10 text-center text-xs text-slate-500">
        Don't have an account?{' '}
        <a href="#" className="font-semibold text-blue-400 hover:text-blue-300 transition-colors">
          Contact administrator
        </a>
      </motion.div>
    </motion.div>
  );
}


