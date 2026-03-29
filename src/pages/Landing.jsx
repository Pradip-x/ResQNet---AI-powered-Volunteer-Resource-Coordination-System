import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import ColorBends from '../components/background/ColorBends';
import BlurText from '../components/animations/BlurText';
import BorderGlow from '../components/ui/BorderGlow';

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
        speed={0.3}
        scale={1}
        frequency={1}
        warpStrength={1}
        mouseInfluence={0.5}
        noise={0.04}
        transparent
        autoRotate={-1}
      />

      <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px]" />

      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex items-center justify-between px-6 lg:px-14 py-4"
      >
        <h1 className="text-xl font-semibold tracking-tight">ResQNet</h1>

        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => navigate('/login')}>
            Sign In
          </Button>
          <Button onClick={() => navigate('/signup')}>
            Get Started
          </Button>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pt-16 pb-20 text-center">

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-white/70 mb-6">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Live Crisis Coordination Platform
        </div>

        <div className="mb-4">
          <BlurText
            text="Coordinate Crisis"
            delay={100}
            animateBy="words"
            direction="top"
            className="text-4xl md:text-6xl font-extrabold leading-tight justify-center"
          />
          <BlurText
            text="Response in Real-Time"
            delay={100}
            animateBy="words"
            direction="top"
            className="text-4xl md:text-6xl font-extrabold leading-tight justify-center text-white/90"
          />
        </div>

        <p className="text-base md:text-lg text-white/70 max-w-xl mx-auto mb-8 leading-relaxed">
          ResQNet connects volunteers with crisis zones using smart allocation, live tracking, and real-time coordination.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button size="lg" onClick={() => navigate('/signup')}>
            Get Started →
          </Button>
          <Button variant="secondary" size="lg" onClick={() => navigate('/login')}>
            Sign In
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto mt-14 text-sm">
          {[
            { value: 'Real-time', label: 'Updates' },
            { value: 'Intelligent', label: 'Allocation' },
            { value: 'Live', label: 'Mapping' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="font-semibold">{s.value}</p>
              <p className="text-white/50 text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pb-20">
        <h2 className="text-2xl md:text-3xl font-semibold text-center mb-10">
          Built for Crisis Response
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <BorderGlow
                edgeSensitivity={12}
                glowColor="280 80 70"
                backgroundColor="rgba(15,15,25,0.6)"
                borderRadius={24}
                glowRadius={30}
                glowIntensity={2}
                animated={false}
                className="h-full backdrop-blur-lg"
              >
                <div className="p-5 flex flex-col gap-2">
                  <span className="text-2xl">{f.icon}</span>

                  <h3 className="text-base font-semibold">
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
      <footer className="relative z-10 border-t border-white/10 py-6 text-center text-xs text-white/40">
        © 2026 ResQNet - Crisis Cordination Platform
      </footer>
    </div>
  );
}