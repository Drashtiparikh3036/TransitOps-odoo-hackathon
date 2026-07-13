import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { resetPasswordSchema } from '../../utils/validators.js';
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

export default function ResetPassword() {
  const { token } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { notifySuccess, notifyError } = useNotification();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      await authApi.resetPassword(token, data.password);
      setIsSuccess(true);
      notifySuccess('Password has been reset successfully');
    } catch (error) {
      notifyError(error.response?.data?.message || error.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full text-center luxury-card"
      >
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.25)]">
          <CheckCircle2 size={28} />
        </div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight text-white">
          Password Reset Complete
        </h2>
        <p className="mb-8 text-sm text-slate-400 leading-relaxed">
          Your password has been successfully reset. You can now use your new password to sign in.
        </p>
        <Link to={ROUTES.LOGIN}>
          <Button 
            variant="primary" 
            fullWidth
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 hover:shadow-[0_0_20px_rgba(59,130,246,0.35)] transition-all duration-300 border-none font-semibold rounded-xl"
          >
            Sign in now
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
          Set new password
        </h2>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
          Your new password must be different from previously used passwords.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <motion.div variants={itemVariants}>
          <Input
            label="New Password"
            type="password"
            placeholder="••••••••"
            leftIcon={<Lock size={18} className="text-slate-400" />}
            error={errors.password?.message}
            {...register('password')}
            required
            helperText="Must be at least 8 characters with upper, lower, and number."
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            leftIcon={<Lock size={18} className="text-slate-400" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
            required
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <Button
            type="submit"
            fullWidth
            size="lg"
            isLoading={isLoading}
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


