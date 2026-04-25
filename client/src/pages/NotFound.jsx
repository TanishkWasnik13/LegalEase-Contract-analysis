import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiArrowLeft } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { getHomeRoute } from '../utils/helpers';

export default function NotFound() {
  const { user } = useAuth();

  return (
    <motion.div
      className="not-found-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      id="not-found-page"
    >
      <div className="not-found-code">404</div>
      <h2>Page Not Found</h2>
      <p>The page you're looking for doesn't exist or has been moved. Let's get you back on track.</p>
      <Link to={getHomeRoute(user?.role)} className="btn btn-primary btn-lg">
        <HiArrowLeft size={18} />
        Back to Dashboard
      </Link>
    </motion.div>
  );
}
