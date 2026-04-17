import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import GlassCard from '../components/ui/GlassCard';
import ShapeGrid from '../components/animations/ShapeGrid';
import SpotlightCard from '../components/animations/SpotlightCard';

const SKILL_OPTIONS = ['medical', 'first-aid', 'food', 'cooking', 'logistics', 'rescue', 'driving', 'swimming', 'firefighting'];

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('volunteer');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const toggleSkill = (skill) => {
    setSelectedSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const profile = await signup(email, password, role, { skills: selectedSkills });
      await setDoc(doc(db, "users", profile.uid), {
      email: email,
      role: role,
      skills: selectedSkills
      });
      navigate(profile?.role === 'admin' ? '/admin' : '/volunteer');
    } catch (err) {
      setError(err.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#0B0A10] overflow-hidden">
      
      {/* ShapeGrid Background */}
      <div className="absolute inset-0 z-0">
        <ShapeGrid
          speed={0.4}
          size={45}
          direction="diagonal"
          borderColor="#2A2438"
          hoverColor="#6C5CE7"
          shape="square"
          hoverTrailAmount={1}
        />
      </div>

      {/* Glow Effects */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/3 -left-24 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 -right-24 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl" />
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1
            className="text-4xl font-bold bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent cursor-pointer"
            onClick={() => navigate('/')}
          >
            ResQNet
          </h1>
          <p className="text-gray-400 mt-2">
            Create your account
          </p>
        </div>

        {/* Spotlight Wrapper */}
        <SpotlightCard
          className="rounded-2xl"
          spotlightColor="rgba(139, 92, 246, 0.25)"
        >
          <GlassCard>
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />

              <Input
                label="Password"
                type="password"
                placeholder="enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              {/* Role Selection */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-gray-300">Choose your role</label>
                <div className="flex gap-3">
                  {['volunteer', 'admin'].map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                        role === r
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {r === 'admin' ? '🛡️ Admin' : '🤝 Volunteer'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Skills */}
              {role === 'volunteer' && (
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-300">Choose your skills</label>
                  <div className="flex flex-wrap gap-2">
                    {SKILL_OPTIONS.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSkill(s)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          selectedSkills.includes(s)
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full" loading={loading}>
                Create Account
              </Button>
            </form>

            <p className="text-center text-sm text-gray-400 mt-6">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-purple-400 hover:text-purple-300 font-medium"
              >
                Sign in
              </Link>
            </p>
          </GlassCard>
        </SpotlightCard>
      </motion.div>
    </div>
  );
}