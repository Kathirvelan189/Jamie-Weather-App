import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = DefaultIcon;

function getWeatherDescription(code) {
  const weatherMap = {
    0: "☀️ Clear sky",
    1: "🌤️ Mainly clear",
    2: "🌥️ Partly cloudy",
    3: "☁️ Overcast",
    45: "🌫️ Fog",
    48: "🌫️ Depositing rime fog",
    51: "🌦️ Drizzle: Light",
    53: "🌦️ Drizzle: Moderate",
    55: "🌦️ Drizzle: Dense",
    56: "🌧️ Freezing Drizzle: Light",
    57: "🌧️ Freezing Drizzle: Dense",
    61: "🌧️ Rain: Slight",
    63: "🌧️ Rain: Moderate",
    65: "🌧️ Rain: Heavy",
    66: "🌨️ Freezing Rain: Light",
    67: "🌨️ Freezing Rain: Heavy",
    71: "❄️ Snow fall: Slight",
    73: "❄️ Snow fall: Moderate",
    75: "❄️ Snow fall: Heavy",
    77: "❄️ Snow grains",
    80: "🌦️ Rain showers: Slight",
    81: "🌧️ Rain showers: Moderate",
    82: "🌧️ Rain showers: Violent",
    85: "❄️ Snow showers: Slight",
    86: "❄️ Snow showers: Heavy",
    95: "🌩️ Thunderstorm: Slight or moderate",
    96: "⛈️ Thunderstorm with slight hail",
    99: "⛈️ Thunderstorm with heavy hail",
  };
  return weatherMap[code] || "Unknown weather";
}

function ChangeView({ center, zoom }) {
  const map = useMap();
  map.flyTo(center, zoom);
  return null;
}

function MapEvents({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

const AdvancedParticleBackground = ({ weatherCode }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];

    const resizeCanvas = () => {
      if (containerRef.current) {
        canvas.width = containerRef.current.clientWidth;
        canvas.height = containerRef.current.clientHeight;
      }
    };

    class Particle {
      constructor(type) {
        this.type = type;
        this.reset();
      }

      reset() {
        const width = canvas.width;
        const height = canvas.height;
        
        switch(this.type) {
          case 'snow':
            this.x = Math.random() * width;
            this.y = Math.random() * -100;
            this.size = Math.random() * 3 + 1;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 1 + 0.5;
            this.alpha = Math.random() * 0.8 + 0.2;
            this.color = `rgba(255, 255, 255, ${this.alpha})`;
            this.wobble = Math.random() * 2;
            break;
            
          case 'rain':
            this.x = Math.random() * width;
            this.y = Math.random() * -50;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 2 - 1;
            this.speedY = Math.random() * 5 + 8;
            this.alpha = Math.random() * 0.6 + 0.4;
            this.color = `rgba(174, 194, 224, ${this.alpha})`;
            this.length = Math.random() * 10 + 5;
            break;
            
          default:
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.3 - 0.15;
            this.speedY = Math.random() * 0.3 - 0.15;
            this.alpha = Math.random() * 0.5 + 0.1;
            this.color = `hsl(${Math.random() * 60 + 200}, 70%, 60%)`;
        }
        
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = Math.random() * 0.02 - 0.01;
      }

      update() {
        switch(this.type) {
          case 'snow':
            this.x += Math.sin(this.angle) * this.wobble + this.speedX;
            this.y += this.speedY;
            this.angle += this.angleSpeed;
            break;
            
          case 'rain':
            this.x += this.speedX;
            this.y += this.speedY;
            break;
            
          default:
            this.x += this.speedX;
            this.y += this.speedY;
        }

        if (this.y > canvas.height || this.x < 0 || this.x > canvas.width) {
          this.reset();
          if (this.type === 'snow' || this.type === 'rain') {
            this.y = -10;
          }
        }
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        
        switch(this.type) {
          case 'snow':
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            break;
            
          case 'rain':
            ctx.fillRect(this.x, this.y, 1, this.length);
            break;
            
          default:
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
      }
    }

    const getParticleConfig = (code) => {
      const configs = {
        71: { type: 'snow', count: 100 },
        73: { type: 'snow', count: 150 },
        75: { type: 'snow', count: 200 },
        61: { type: 'rain', count: 200 }, 
        63: { type: 'rain', count: 300 },
        65: { type: 'rain', count: 400 },
        80: { type: 'rain', count: 150 },
        81: { type: 'rain', count: 250 },
        82: { type: 'rain', count: 350 },
      };
      return configs[code] || { type: 'default', count: 50 };
    };

    const initParticles = () => {
      particles = [];
      const config = getParticleConfig(weatherCode);
      
      for (let i = 0; i < config.count; i++) {
        particles.push(new Particle(config.type));
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      
      if ([71, 73, 75].includes(weatherCode)) {
        gradient.addColorStop(0, 'rgba(200, 220, 255, 0.1)');
        gradient.addColorStop(1, 'rgba(150, 180, 220, 0.05)');
      } else if ([61, 63, 65, 80, 81, 82].includes(weatherCode)) {
        gradient.addColorStop(0, 'rgba(100, 120, 180, 0.1)');
        gradient.addColorStop(1, 'rgba(70, 90, 140, 0.05)');
      } else {
        gradient.addColorStop(0, 'rgba(59, 130, 246, 0.05)');
        gradient.addColorStop(1, 'rgba(139, 92, 246, 0.02)');
      }
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(particle => {
        particle.update();
        particle.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    resizeCanvas();
    initParticles();
    animate();

    window.addEventListener('resize', resizeCanvas);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [weatherCode]);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
};
const Weather3DCard = ({ weather, city, temperature }) => {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    
    setMousePosition({ x, y });
  };

  const cardStyle = {
    transform: isHovered 
      ? `perspective(1000px) rotateY(${mousePosition.x * 10}deg) rotateX(${mousePosition.y * -10}deg) scale3d(1.02, 1.02, 1.02)`
      : 'perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)',
    transition: 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)'
  };

  return (
    <div
      ref={cardRef}
      style={cardStyle}
      className="relative bg-gradient-to-br from-white/15 to-white/5 rounded-3xl p-8 border border-white/20 backdrop-blur-2xl shadow-2xl cursor-pointer transform-gpu"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
    >
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-cyan-500/10 animate-border-flow"></div>
      <div className="absolute -top-4 -right-4 w-20 h-20 bg-yellow-400/20 rounded-full blur-xl animate-float-slow"></div>
      <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-blue-400/20 rounded-full blur-xl animate-float-slower"></div>
      
      <div className="relative z-10">
        <h2 className="text-2xl font-bold text-white mb-6">
          Weather in <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent animate-text-shimmer">{city}</span>
        </h2>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <AnimatedWeatherIcon weatherCode={weather.weather_code} size="text-6xl" />
              <div>
                <div className="text-7xl font-black bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent animate-count-up">
                  {temperature !== null ? `${temperature}°C` : '--°C'}
                </div>
                <div className="text-gray-300 font-medium text-xl mt-2">
                  {getWeatherDescription(weather.weather_code).split(' ').slice(1).join(' ')}
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 pt-6">
            <div className="text-center p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-lg hover:bg-white/15 transition-all duration-300 hover:scale-105">
              <div className="text-2xl mb-3 animate-bounce-slow">💨</div>
              <div className="text-white font-bold text-lg">{weather.wind_speed_10m} km/h</div>
              <div className="text-gray-400 text-sm">Wind Speed</div>
            </div>
            <div className="text-center p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-lg hover:bg-white/15 transition-all duration-300 hover:scale-105">
              <div className="text-2xl mb-3 animate-pulse">🌡️</div>
              <div className="text-white font-bold text-lg">Feels like {Math.round(weather.temperature_2m)}°C</div>
              <div className="text-gray-400 text-sm">Real Feel</div>
            </div>
            <div className="text-center p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-lg hover:bg-white/15 transition-all duration-300 hover:scale-105">
              <div className="text-2xl mb-3 animate-rotate-3d">📊</div>
              <div className="text-white font-bold text-lg">{weather.weather_code}</div>
              <div className="text-gray-400 text-sm">Weather Code</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AnimatedWeatherIcon = ({ weatherCode, size = 'text-4xl' }) => {
  const getAnimation = (code) => {
    const animations = {
      0: 'animate-sun-spin-glow', 
      1: 'animate-cloud-float-3d',
      2: 'animate-cloud-float-slow-3d', 
      3: 'animate-cloud-drift-3d', 
      45: 'animate-fog-swirl', 
      51: 'animate-drizzle-3d', 
      61: 'animate-rain-fall-3d',
      71: 'animate-snow-fall-3d', 
      95: 'animate-thunderstorm-3d',
    };
    return animations[code] || 'animate-float-3d';
  };

  return (
    <div className={`${size} ${getAnimation(weatherCode)} transform-gpu filter drop-shadow-lg`}>
      {getWeatherDescription(weatherCode).split(' ')[0]}
    </div>
  );
};
const InteractiveSearch = ({ searchTerm, setSearchTerm, handleSearch, loading, searchFocus, setSearchFocus }) => {
  const inputRef = useRef(null);

  return (
    <form onSubmit={handleSearch} className="space-y-4 transform-gpu">
      <div className={`relative transition-all duration-500 group ${
        searchFocus ? 'transform scale-105' : ''
      }`}>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/40 to-purple-600/40 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse-glow"></div>
        <div className="relative bg-gradient-to-r from-white/15 to-white/10 rounded-2xl border border-white/20 backdrop-blur-2xl overflow-hidden">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-border-spin"></div>
          <div className="absolute inset-[2px] rounded-2xl bg-gradient-to-br from-slate-900/95 to-slate-800/95"></div>
          
          <div className="relative flex items-center px-4 py-1 z-10">
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setSearchFocus(true)}
              onBlur={() => setSearchFocus(false)}
              placeholder="🔍 Enter city name..."
              className="w-full px-3 py-4 bg-transparent border-none focus:outline-none focus:ring-0 text-white placeholder-gray-400 text-lg z-20"
            />
            <button
              type="submit"
              disabled={loading}
              className="relative px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-500/50 disabled:from-gray-600 disabled:to-gray-700 transition-all duration-300 shadow-2xl hover:shadow-3xl hover:scale-105 active:scale-95 z-20 backdrop-blur-lg transform-gpu overflow-hidden group"
            >
              {/* Button background animation */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <span className="relative z-10 flex items-center space-x-2">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <span className="text-lg">🌎</span>
                    <span>Go</span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default function App() {
  const [position, setPosition] = useState([51.505, -0.09]); 
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState("London");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [searchFocus, setSearchFocus] = useState(false);
  const [temperature, setTemperature] = useState(null);
  const [activeTab, setActiveTab] = useState('current');

  const DEFAULT_ZOOM = 10;
  const mapCenter = useMemo(() => [position[0], position[1]], [position]);

  useEffect(() => {
    fetchWeather(position[0], position[1]);
    const timer = setTimeout(() => setIsInitialLoad(false), 1000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (weather?.temperature_2m) {
      const targetTemp = weather.temperature_2m;
      const startTemp = temperature || targetTemp - 8;
      const diff = targetTemp - startTemp;
      const duration = 2000;
      const startTime = performance.now();

      const animateTemperature = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentTemp = startTemp + diff * easeOutQuart;
        
        setTemperature(Math.round(currentTemp * 10) / 10);
        
        if (progress < 1) {
          requestAnimationFrame(animateTemperature);
        } else {
          setTemperature(targetTemp);
        }
      };

      requestAnimationFrame(animateTemperature);
    }
  }, [weather?.temperature_2m]);

  const fetchWeather = async (lat, lon) => {
    try {
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m`;
      const response = await fetch(weatherUrl);
      if (!response.ok) throw new Error("Weather data not available.");
      
      const data = await response.json();
      setWeather(data.current);
    } catch (err) {
      setError(err.message);
      setWeather(null); 
    } finally {
      setLoading(false); 
    }
  };

  const fetchGeocoding = async (cityName) => {
    setLoading(true);
    setError(null);
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`;
      const response = await fetch(geoUrl);
      if (!response.ok) throw new Error("Geocoding service error.");
      
      const data = await response.json();
      if (!data.results || data.results.length === 0) {
        throw new Error(`Could not find city: "${cityName}". Please try again.`);
      }
      
      const { latitude, longitude, name } = data.results[0];
      setPosition([latitude, longitude]);
      setCity(name);
      await fetchWeather(latitude, longitude);
      
    } catch (err) {
      setError(err.message);
      setLoading(false); 
    }
  };

  const fetchReverseGeocoding = async (lat, lon) => {
    setLoading(true);
    setError(null);
    try {
      const reverseGeoUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`;
      const response = await fetch(reverseGeoUrl, {
        headers: { 'Accept-Language': 'en' } 
      });
      if (!response.ok) throw new Error("Location lookup service error.");
      
      const data = await response.json();
      const newCity = data.address?.city || data.address?.town || data.address?.village || data.address?.hamlet || "Selected Location";
      
      setCity(newCity);
      setSearchTerm(newCity); 
      await fetchWeather(lat, lon);
      
    } catch (err) {
      setError("Could not get location information.");
      setLoading(false); 
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      fetchGeocoding(searchTerm);
    } else {
      setError("Please enter a city name.");
    }
  };

  const handleMapClick = (latlng) => {
    setPosition([latlng.lat, latlng.lng]);
    fetchReverseGeocoding(latlng.lat, latlng.lng);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 font-['Inter'] relative overflow-hidden">
      <AdvancedParticleBackground weatherCode={weather?.weather_code} />
      
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 bg-gradient-to-r from-blue-500/30 to-purple-600/30 rounded-full blur-4xl animate-orb-3d-1"></div>
        <div className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 bg-gradient-to-r from-cyan-400/30 to-blue-500/30 rounded-full blur-4xl animate-orb-3d-2"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-4xl animate-orb-3d-3"></div>
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px] animate-grid-flow"></div>
      </div>
      <div className={`relative w-full max-w-8xl transform-gpu transition-all duration-1000 ${
        isInitialLoad ? 'scale-90 opacity-0 translate-y-20 rotate-x-10' : 'scale-100 opacity-100 translate-y-0 rotate-x-0'
      }`}>
        
        <div className="relative bg-white/10 backdrop-blur-3xl rounded-4xl border border-white/20 shadow-4xl overflow-hidden">
          <div className="absolute inset-0 rounded-4xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-cyan-500/20 animate-border-3d"></div>
          <div className="absolute inset-4 rounded-3xl bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>
          <div className="relative grid grid-cols-1 xl:grid-cols-3 z-10 p-2">
            <div className="xl:col-span-1 p-8 space-y-8 relative">
              <div className="space-y-6 transform-gpu">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="w-3 h-16 bg-gradient-to-b from-blue-400 to-purple-500 rounded-full animate-grow-3d shadow-2xl"></div>
                    <div className="absolute inset-0 w-3 h-16 bg-gradient-to-b from-white/40 to-transparent rounded-full animate-shimmer"></div>
                  </div>
                  <div className="space-y-3">
                    <h1 className="text-6xl font-black bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent animate-text-3d-glow">
                      Weather Now
                    </h1>
                    <p className="text-gray-400 text-xl font-light animate-fade-in-up-delayed">
                      Immersive weather experience
                    </p>
                  </div>
                </div>
              </div>

              <InteractiveSearch 
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                handleSearch={handleSearch}
                loading={loading}
                searchFocus={searchFocus}
                setSearchFocus={setSearchFocus}
              />

              <div className="min-h-32 transform-gpu transition-all duration-500">
                {loading && (
                  <div className="flex items-center justify-center space-x-6 p-8 bg-white/10 rounded-3xl border border-white/20 backdrop-blur-2xl animate-pulse-3d">
                    <div className="flex space-x-3">
                      <div className="w-4 h-4 bg-blue-400 rounded-full animate-bounce-3d-1 shadow-lg"></div>
                      <div className="w-4 h-4 bg-purple-400 rounded-full animate-bounce-3d-2 shadow-lg"></div>
                      <div className="w-4 h-4 bg-cyan-400 rounded-full animate-bounce-3d-3 shadow-lg"></div>
                    </div>
                    <span className="text-gray-300 text-xl font-medium bg-gradient-to-r from-gray-300 to-gray-400 bg-clip-text text-transparent">
                      Loading weather magic...
                    </span>
                  </div>
                )}
                {error && !loading && (
                  <div className="p-6 bg-red-500/20 border border-red-500/30 text-red-200 rounded-3xl backdrop-blur-2xl animate-shake-3d shadow-2xl">
                    <div className="flex items-center space-x-4">
                      <div className="text-3xl animate-pulse">🌪️</div>
                      <div>
                        <strong className="font-bold text-xl">Weather Alert!</strong>
                        <p className="text-lg mt-2">{error}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {!loading && weather && (
                <div className="transform-gpu transition-all duration-700 animate-slide-in-up-3d">
                  <Weather3DCard 
                    weather={weather} 
                    city={city}
                    temperature={temperature}
                  />
                </div>
              )}
            </div>

            <div className="xl:col-span-2 h-96 xl:h-full w-full min-h-[700px] relative">
              <div className={`absolute inset-6 rounded-3xl overflow-hidden shadow-4xl border-2 border-white/30 backdrop-blur-2xl transform-gpu transition-all duration-700 ${
                loading ? 'opacity-60 scale-95 grayscale' : 'opacity-100 scale-100 grayscale-0'
              }`}>
                <MapContainer
                  center={mapCenter}
                  zoom={DEFAULT_ZOOM}
                  className="w-full h-full rounded-3xl"
                  scrollWheelZoom={true}
                >
                  <ChangeView center={mapCenter} zoom={DEFAULT_ZOOM} />
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={position}>
                    <Popup className="rounded-2xl shadow-2xl border border-white/20 backdrop-blur-lg">
                      <div className="p-4 text-center bg-white/95 rounded-xl">
                        <strong className="text-gray-800 text-lg">{city}</strong> <br /> 
                        <span className="text-blue-600 font-bold text-xl">
                          {weather ? `${weather.temperature_2m}°C` : 'Loading...'}
                        </span>
                      </div>
                    </Popup>
                  </Marker>
                  <MapEvents onMapClick={handleMapClick} />
                </MapContainer>
                
                {/* Enhanced Map Overlay */}
                <div className="absolute bottom-8 left-8 bg-black/70 text-white px-6 py-4 rounded-2xl text-lg backdrop-blur-2xl border border-white/20 animate-float-gentle shadow-2xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-ping-slow shadow-lg"></div>
                    <span className="font-semibold">Click anywhere on map to explore weather</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced CSS Animations */}
      <style jsx>{`
        @keyframes sun-spin-glow {
          0% { transform: rotate(0deg) scale(1); filter: brightness(1) drop-shadow(0 0 20px gold) hue-rotate(0deg); }
          50% { transform: rotate(180deg) scale(1.2); filter: brightness(1.4) drop-shadow(0 0 40px orange) hue-rotate(180deg); }
          100% { transform: rotate(360deg) scale(1); filter: brightness(1) drop-shadow(0 0 20px gold) hue-rotate(360deg); }
        }
        
        @keyframes cloud-float-3d {
          0%, 100% { transform: translate3d(0, 0, 0) rotateY(0deg); }
          25% { transform: translate3d(5px, -3px, 10px) rotateY(5deg); }
          75% { transform: translate3d(-5px, 2px, -10px) rotateY(-5deg); }
        }
        
        @keyframes rain-fall-3d {
          0% { transform: translate3d(0, -20px, 0) scale3d(1, 1, 1); opacity: 0; }
          50% { transform: translate3d(10px, 0, 10px) scale3d(1.2, 1.2, 1.2); opacity: 1; }
          100% { transform: translate3d(20px, 20px, 0) scale3d(0.8, 0.8, 0.8); opacity: 0; }
        }
        
        @keyframes snow-fall-3d {
          0% { transform: translate3d(0, -20px, 0) rotateX(0deg) rotateY(0deg); opacity: 0; }
          50% { transform: translate3d(15px, 0, 15px) rotateX(180deg) rotateY(180deg); opacity: 1; }
          100% { transform: translate3d(30px, 20px, 0) rotateX(360deg) rotateY(360deg); opacity: 0; }
        }
        
        @keyframes thunderstorm-3d {
          0%, 100% { transform: scale3d(1, 1, 1) rotateY(0deg); filter: brightness(1) hue-rotate(0deg); }
          25% { transform: scale3d(1.3, 1.3, 1.3) rotateY(90deg); filter: brightness(2) hue-rotate(90deg); }
          50% { transform: scale3d(1, 1, 1) rotateY(180deg); filter: brightness(1) hue-rotate(180deg); }
          75% { transform: scale3d(1.2, 1.2, 1.2) rotateY(270deg); filter: brightness(1.8) hue-rotate(270deg); }
        }
        
        @keyframes orb-3d-1 {
          0%, 100% { transform: translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg); }
          33% { transform: translate3d(-50px, -50px, 50px) rotateX(120deg) rotateY(120deg); }
          66% { transform: translate3d(50px, 50px, -50px) rotateX(240deg) rotateY(240deg); }
        }
        
        @keyframes orb-3d-2 {
          0%, 100% { transform: translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg); }
          33% { transform: translate3d(60px, 40px, -60px) rotateX(180deg) rotateY(180deg); }
          66% { transform: translate3d(-40px, -60px, 40px) rotateX(300deg) rotateY(300deg); }
        }
        
        @keyframes border-3d {
          0%, 100% { opacity: 0.3; transform: perspective(1000px) rotateX(0deg) rotateY(0deg); }
          25% { opacity: 0.6; transform: perspective(1000px) rotateX(5deg) rotateY(5deg); }
          50% { opacity: 0.8; transform: perspective(1000px) rotateX(0deg) rotateY(10deg); }
          75% { opacity: 0.6; transform: perspective(1000px) rotateX(-5deg) rotateY(5deg); }
        }
        
        @keyframes text-3d-glow {
          0%, 100% { 
            text-shadow: 
              0 0 20px rgba(59, 130, 246, 0.8),
              0 0 40px rgba(59, 130, 246, 0.6),
              0 0 60px rgba(59, 130, 246, 0.4);
            transform: translateZ(0);
          }
          50% { 
            text-shadow: 
              0 0 30px rgba(59, 130, 246, 1),
              0 0 60px rgba(59, 130, 246, 0.8),
              0 0 90px rgba(59, 130, 246, 0.6);
            transform: translateZ(20px);
          }
        }
        
        @keyframes bounce-3d-1 {
          0%, 100% { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); }
          50% { transform: translate3d(0, -15px, 10px) scale3d(1.2, 1.2, 1.2); }
        }
        
        @keyframes bounce-3d-2 {
          0%, 100% { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); }
          50% { transform: translate3d(0, -20px, 15px) scale3d(1.3, 1.3, 1.3); }
        }
        
        @keyframes bounce-3d-3 {
          0%, 100% { transform: translate3d(0, 0, 0) scale3d(1, 1, 1); }
          50% { transform: translate3d(0, -25px, 20px) scale3d(1.4, 1.4, 1.4); }
        }
        
        @keyframes grid-flow {
          0% { background-position: 0 0; }
          100% { background-position: 50px 50px; }
        }
        
        @keyframes border-spin {
          0% { transform: rotate(0deg) scale(1); }
          100% { transform: rotate(360deg) scale(1.05); }
        }
        
        @keyframes count-up {
          0% { transform: scale3d(0.8, 0.8, 0.8) translateZ(-20px); opacity: 0; }
          100% { transform: scale3d(1, 1, 1) translateZ(0); opacity: 1; }
        }
        
        .animate-sun-spin-glow { animation: sun-spin-glow 4s linear infinite; }
        .animate-cloud-float-3d { animation: cloud-float-3d 6s ease-in-out infinite; }
        .animate-rain-fall-3d { animation: rain-fall-3d 2s linear infinite; }
        .animate-snow-fall-3d { animation: snow-fall-3d 3s linear infinite; }
        .animate-thunderstorm-3d { animation: thunderstorm-3d 3s ease-in-out infinite; }
        .animate-orb-3d-1 { animation: orb-3d-1 25s ease-in-out infinite; }
        .animate-orb-3d-2 { animation: orb-3d-2 30s ease-in-out infinite; }
        .animate-orb-3d-3 { animation: orb-3d-3 35s ease-in-out infinite; }
        .animate-border-3d { animation: border-3d 8s ease-in-out infinite; }
        .animate-text-3d-glow { animation: text-3d-glow 4s ease-in-out infinite; }
        .animate-bounce-3d-1 { animation: bounce-3d-1 2s ease-in-out infinite; }
        .animate-bounce-3d-2 { animation: bounce-3d-2 2s ease-in-out infinite 0.1s; }
        .animate-bounce-3d-3 { animation: bounce-3d-3 2s ease-in-out infinite 0.2s; }
        .animate-grid-flow { animation: grid-flow 20s linear infinite; }
        .animate-border-spin { animation: border-spin 3s linear infinite; }
        .animate-count-up { animation: count-up 1.5s ease-out forwards; }
        
        .rounded-4xl { border-radius: 2.5rem; }
        .shadow-4xl { box-shadow: 0 50px 100px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1); }
        .backdrop-blur-3xl { backdrop-filter: blur(60px); }
        
        .hover\\:rotate-x-5:hover {
          transform: perspective(1000px) rotateX(5deg) rotateY(5deg);
        }
      `}</style>
    </div>
  );
}