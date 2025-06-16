'use client';


interface AuthProps {
  children: React.ReactNode;
}

const AuthWrapper: React.FC<AuthProps> = ({ children }) => {
 

  return <>{children}</>;
};

export default AuthWrapper;
