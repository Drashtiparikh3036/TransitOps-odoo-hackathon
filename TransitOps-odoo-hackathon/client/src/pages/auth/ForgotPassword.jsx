import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { forgotPasswordSchema } from '../../utils/validators.js';
import { ROUTES } from '../../constants/routes.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import { useNotification } from '../../hooks/useNotification.js';
import { authApi } from '../../api/auth.api.js';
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

export default function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { notifySuccess, notifyError } = useNotification();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      await authApi.forgotPassword(data.email);
      setIsSent(true);
      notifySuccess('Password reset link sent to your email');
    } catch (error) {
      notifyError(error.response?.data?.message || error.message || 'Failed to send reset link');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSent) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full text-center luxury-card"
      >
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.25)]">
          <Mail size={28} />
        </div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-white">
          Check your email
        </h2>
        <p className="mb-8 text-sm text-slate-400 leading-relaxed">
          We've sent a password reset link to your email address. Please check your inbox and spam folder.
        </p>
        <Link to={ROUTES.LOGIN}>
          <Button 
            variant="outline" 
            fullWidth 
            leftIcon={<ArrowLeft size={16} />}
            className="border-white/10 text-white hover:bg-white/5 hover:text-white"
          >
            Back to login
          </Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full luxury-card"
    >
      <motion.div variants={itemVariants} className="mb-10 mt-[-1.5rem] text-center lg:text-left">
        <h2 className="text-3xl font-extrabold tracking-tight text-white bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          Forgot password?
        </h2>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
          No worries, we'll send you reset instructions.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <motion.div variants={itemVariants}>
          <Input
            label="Email Address"
            type="email"
            placeholder="Enter your registered email"
            leftIcon={<Mail size={18} className="text-slate-400" />}
            error={errors.email?.message}
            {...register('email')}
            required
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <Button
            type="submit"
            fullWidth
            size="lg"
            isLoading={isLoading}
            leftIcon={!isLoading && <Send size={18} />}
            className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.35)] transition-all duration-300 border-none font-semibold rounded-xl"
          >
            Reset Password
          </Button>
        </motion.div>
      </form>

      <motion.div variants={itemVariants} className="mt-8 text-center">
        <Link
          to={ROUTES.LOGIN}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={14} />
          Back to login
        </Link>
      </motion.div>
    </motion.div>
  );
}


