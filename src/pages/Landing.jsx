import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import ColorBends from '../components/background/ColorBends';
import BlurText from '../components/animations/BlurText';
import BorderGlow from '../components/ui/BorderGlow';
import { Face } from 'three/examples/jsm/Addons.js';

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
    <div className="relative min-h-screen text-white overflow-hidden">

      {/* Background */}
      <ColorBends
        colors={["#ff5c7a", "#8a5cff", "#00ffd1"]}
        rotation={2}
        speed={0.32}
        scale={1}
        frequency={1}
        warpStrength={1}
        mouseInfluence={0.6}
        parallax={0.}
        noise={0.05}
        transparent
        autoRotate={-1}
      />

      {/* Overlay */}
      <div className="fixed inset-0 bg-black/40 -z-5" />

      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex items-center justify-between px-6 lg:px-16 py-5"
      >
        <h1 className="text-2xl font-bold #8">ResQNet</h1>
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={() => navigate('/login')}>Sign In</Button>
          <Button onClick={() => navigate('/signup')}>Get Started</Button>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 pb-32 text-center">

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm text-white/70 mb-8">
          <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse" />
          Live Crisis Coordination Platform
        </div>

        {/* Animated Heading */}
        <div className="mb-6">
          <BlurText
            text="Coordinate Crisis"
            delay={120}
            animateBy="words"
            direction="top"
            className="text-5xl md:text-7xl font-extrabold leading-tight justify-center text-white drop-shadow-[0_0_40px_rgba(138,92,255,0.4)]"
          />

          <BlurText
            text="Response in Real-Time"
            delay={120}
            animateBy="words"
            direction="top"
            className="text-5xl md:text-7xl font-extrabold leading-tight justify-center text-white/90"
          />
        </div>

        <p className="text-lg md:text-xl text-white/400 max-w-2xl mx-auto mb-10 leading-relaxed">
          ResQNet connects volunteers with crisis zones using smart allocation, live tracking, and real-time coordination saving lives when every second counts.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button size="lg" onClick={() => navigate('/signup')}>
            Get Started →
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/login')}>
            Sign In
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-md mx-auto mt-20">
          {[
            { value: 'Real-time', label: 'Updates' },
            { value: 'Intelligent', label: 'Allocation' },
            { value: 'Live', label: 'Mapping' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-white/50 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-32">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16 text-white">
          Built for Crisis Response
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <BorderGlow
                edgeSensitivity={14}
                glowColor="280 80 70"
                backgroundColor="rgba(10,10,20,0.6)"
                borderRadius={40}
                glowRadius={40}
                glowIntensity={2.5}
                coneSpread={-1}
                animated={false}
                colors={['#8a5cff', '#ff5c7a', '#00ffd1']}
                className="h-full backdrop-blur-xl"
              >
                <div className="p-6 h-full flex flex-col">
                  <span className="text-3xl mb-4">{f.icon}</span>

                  <h3 className="text-lg font-bold mb-2 text-white">
                    {f.title}
                  </h3>

                  <p className="text-sm text-white/60 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              </BorderGlow>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-8 text-center text-sm text-white/40">
        <p>© 2026 ResQNet - Crisis Coordination Platform</p>
      </footer>
    </div>
  );
}