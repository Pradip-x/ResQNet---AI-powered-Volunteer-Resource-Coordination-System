import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center text-center p-4">
      <div>
        <h1 className="text-8xl font-bold gradient-text mb-4">404</h1>
        <p className="text-xl text-dark-300 mb-8">Page not found</p>
        <Link to="/"><Button>← Back to Home</Button></Link>
      </div>
    </div>
  );
}
