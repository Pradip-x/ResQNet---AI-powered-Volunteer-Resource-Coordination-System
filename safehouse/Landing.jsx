import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import GlassCard from '../components/ui/GlassCard';

const features = [
  { icon: '🚨', title: 'Real-time Coordination', desc: 'Live request tracking with instant updates powered by Firestore.' },
  { icon: '🤖', title: 'Smart Allocation', desc: 'AI-driven volunteer assignment using skill matching and proximity scoring.' },
  { icon: '🗺️', title: 'Crisis Mapping', desc: 'Interactive map visualization with urgency-coded markers.' },
  { icon: '⚡', title: 'Instant Response', desc: 'Role-based dashboards for admins and volunteers with real-time sync.' },
  { icon: '📊', title: 'Live Analytics', desc: 'Track completion rates, request types, and team performance.' },
  { icon: '🧪', title: 'Demo Simulation', desc: 'One-click simulation with real database interaction for testing.' },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen gradient-bg text-white overflow-hidden">
      {/* Ambient background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent-500/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl" />
      </div>

      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex items-center justify-between px-6 lg:px-16 py-5"
      >
        <h1 className="text-2xl font-bold gradient-text">ResQNet</h1>
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => navigate('/login')}>Sign In</Button>
          <Button onClick={() => navigate('/signup')}>Get Started</Button>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-32 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm text-dark-300 mb-8">
            <span className="w-2 h-2 bg-success-400 rounded-full animate-pulse" />
            Live Crisis Coordination Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
            <span className="gradient-text">Coordinate Crisis</span>
            <br />
            <span className="text-white">Response in Real-Time</span>
          </h1>
          <p className="text-lg md:text-xl text-dark-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            ResQNet connects volunteers with crisis zones using smart allocation, live tracking, and real-time coordination — saving lives when every second counts.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" onClick={() => navigate('/signup')}>
              Start Coordinating →
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/login')}>
              Sign In
            </Button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid grid-cols-3 gap-6 max-w-md mx-auto mt-20"
        >
          {[
            { value: 'Real-time', label: 'Updates' },
            { value: 'Smart', label: 'Allocation' },
            { value: 'Live', label: 'Mapping' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-bold gradient-text">{s.value}</p>
              <p className="text-xs text-dark-400 mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-32">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold text-center mb-16"
        >
          Built for <span className="gradient-text">Crisis Response</span>
        </motion.h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <GlassCard hover className="h-full">
                <span className="text-3xl mb-4 block">{f.icon}</span>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-dark-400 leading-relaxed">{f.desc}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-sm text-dark-500">
        <p>© 2026 ResQNet — Crisis Coordination Platform</p>
      </footer>
    </div>
  );
}
