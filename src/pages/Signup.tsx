import { AuthLayout } from '../components/auth/AuthLayout';
import { SignupForm } from '../components/auth/SignupForm';

export function Signup() {
  return (
    <AuthLayout cardMaxWidthClass="max-w-[540px]">
      <SignupForm />
    </AuthLayout>
  );
}
