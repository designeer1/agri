import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/client';
import toast from 'react-hot-toast';

// ---------- Static data (from original HTML) ----------
const CROPS = [
  { name: 'Wheat', emoji: '🌾', category: 'Cereals', img: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400&auto=format&fit=crop&q=70' },
  { name: 'Rice', emoji: '🍚', category: 'Cereals', img: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&auto=format&fit=crop&q=70' },
  { name: 'Maize / Corn', emoji: '🌽', category: 'Cereals', img: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400&auto=format&fit=crop&q=70' },
  { name: 'Tomato', emoji: '🍅', category: 'Vegetables', img: 'https://images.unsplash.com/photo-1546094096-0df4bcaad337?w=400&auto=format&fit=crop&q=70' },
  { name: 'Potato', emoji: '🥔', category: 'Vegetables', img: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&auto=format&fit=crop&q=70' },
  { name: 'Soybean', emoji: '🫘', category: 'Legumes', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&auto=format&fit=crop&q=70' },
  { name: 'Cotton', emoji: '🤍', category: 'Cash Crops', img: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=400&auto=format&fit=crop&q=70' },
  { name: 'Banana', emoji: '🍌', category: 'Fruits', img: 'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=400&auto=format&fit=crop&q=70' },
];

const SOIL_CENTERS = [
  { flag: '🇮🇳', name: 'ICAR–Indian Institute of Soil Science', city: 'Bhopal, Madhya Pradesh', country: 'India', continent: 'Asia', services: ['pH', 'NPK', 'Organic Carbon'], contact: 'iiss@icar.org.in' },
  { flag: '🇮🇳', name: 'Punjab Agricultural University', city: 'Ludhiana, Punjab', country: 'India', continent: 'Asia', services: ['pH', 'EC', 'NPK'], contact: 'pausoillab@pau.edu' },
  { flag: '🇺🇸', name: 'Penn State Agricultural Lab', city: 'University Park, Pennsylvania', country: 'USA', continent: 'Americas', services: ['pH', 'NPK', 'Organic Matter'], contact: 'axlab@psu.edu' },
  { flag: '🇰🇪', name: 'Kenya Agricultural Research Institute', city: 'Nairobi, Kenya', country: 'Kenya', continent: 'Africa', services: ['pH', 'NPK', 'Organic Carbon'], contact: 'kari@kalro.org' },
];

const LANGUAGES = [
  { region: '🌏 South Asia', langs: ['Hindi', 'Bengali', 'Telugu', 'Tamil', 'Kannada', 'Marathi'] },
  { region: '🌍 Africa', langs: ['Swahili', 'Hausa', 'Amharic', 'Yoruba', 'Zulu'] },
  { region: '🌍 Europe', langs: ['English', 'Spanish', 'French', 'German', 'Italian'] },
];

const FEATURES = [
  { title: 'AI Crop Advisory', desc: 'Personalised AI-driven advice tailored to your region, season, soil type and weather.', icon: '🤖' },
  { title: 'Live Weather Tracking', desc: 'Real-time forecasts via OpenWeather. Know exactly when to plant, irrigate, or harvest.', icon: '🌤️' },
  { title: 'Market Price Tracker', desc: 'Live MSP rates and commodity prices. Never undersell your produce again.', icon: '📈' },
  { title: 'Irrigation Scheduler', desc: 'ET₀-based scheduling tells you exactly how much water your crops need.', icon: '💧' },
];

const TESTIMONIALS = [
  { name: 'Ravi Kumar', role: 'Rice Farmer, Andhra Pradesh', text: 'The AI crop advisor told me exactly when to apply fertilizer and I got 30% more yield. I use it in Telugu so I understand everything.' },
  { name: 'Priya Sharma', role: 'Wheat Farmer, Punjab', text: 'The government scheme finder helped me apply for PM-KISAN and PMFBY the same day.' },
  { name: 'James Osei', role: 'Extension Worker, Ghana', text: 'I manage 200+ farmers from one dashboard. The soil center finder helped every farmer get their soil tested affordably.' },
];

// ---------- Country-State-District Database ----------
const countryData = {
  'India': {
    states: {
      'Andhra Pradesh': ['Anantapur', 'Chittoor', 'East Godavari', 'Guntur', 'Krishna', 'Kurnool', 'Nellore', 'Prakasam', 'Srikakulam', 'Visakhapatnam', 'Vizianagaram', 'West Godavari', 'YSR Kadapa'],
      'Karnataka': ['Bagalkot', 'Bangalore Rural', 'Bangalore Urban', 'Belgaum', 'Bellary', 'Bidar', 'Bijapur', 'Chamarajanagar', 'Chikballapur', 'Chikmagalur', 'Chitradurga', 'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Gulbarga', 'Hassan', 'Haveri', 'Hospete', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysore', 'Raichur', 'Ramanagara', 'Shimoga', 'Tumkur', 'Udupi', 'Uttara Kannada', 'Yadgir'],
      'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Thane', 'Solapur', 'Kolhapur', 'Amravati', 'Nanded', 'Sangli', 'Jalgaon', 'Akola', 'Latur', 'Dhule', 'Ahmednagar', 'Chandrapur', 'Parbhani', 'Jalna', 'Buldhana', 'Yavatmal', 'Wardha', 'Beed', 'Hingoli', 'Osmanabad', 'Gondia', 'Washim', 'Gadchiroli', 'Sindhudurg', 'Ratnagiri', 'Raigad', 'Palghar', 'Bhandara'],
      'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Erode', 'Vellore', 'Thoothukudi', 'Dindigul', 'Thanjavur', 'Kancheepuram', 'Cuddalore', 'Kanyakumari', 'Tiruppur', 'Karur', 'Nagapattinam', 'Virudhunagar', 'Sivaganga', 'Ramanathapuram'],
      'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Mahabubnagar', 'Nalgonda', 'Rangareddy', 'Medak', 'Sangareddy', 'Siddipet', 'Jagtial', 'Peddapalli', 'Adilabad', 'Nirmal', 'Mancherial', 'Kamareddy', 'Vikarabad', 'Nagarkurnool', 'Wanaparthy', 'Jogulamba Gadwal', 'Bhadradri Kothagudem', 'Jayashankar Bhupalpally'],
      'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Hoshiarpur', 'Pathankot', 'Moga', 'Firozpur', 'Kapurthala', 'Barnala', 'Faridkot', 'Fatehgarh Sahib', 'Gurdaspur', 'Mansa', 'Muktsar', 'Nawanshahr', 'Rupnagar', 'Sangrur', 'Tarn Taran'],
      'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Ghaziabad', 'Allahabad', 'Meerut', 'Noida', 'Bareilly', 'Aligarh', 'Moradabad', 'Saharanpur', 'Gorakhpur', 'Mathura', 'Faizabad', 'Firozabad', 'Jhansi', 'Muzzafarnagar', 'Rampur', 'Shahjahanpur'],
      'West Bengal': ['Kolkata', 'Howrah', 'Darjeeling', 'Siliguri', 'Asansol', 'Durgapur', 'Kharagpur', 'Malda', 'Bardhaman', 'Hooghly', 'Nadia', 'Murshidabad', 'Birbhum', 'Cooch Behar', 'Bankura', 'Purulia', 'Alipurduar', 'Jalpaiguri', 'North 24 Parganas', 'South 24 Parganas'],
      'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Anand', 'Gandhinagar', 'Mehsana', 'Bharuch', 'Navsari', 'Valsad', 'Kutch', 'Surendranagar', 'Amreli', 'Patan', 'Morbi', 'Porbandar'],
      'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner', 'Alwar', 'Bhilwara', 'Sikar', 'Jaisalmer', 'Bharatpur', 'Chittorgarh', 'Pali', 'Sri Ganganagar', 'Tonk', 'Hanumangarh', 'Barmer', 'Jalore', 'Nagaur', 'Dausa'],
      'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain', 'Sagar', 'Dewas', 'Ratlam', 'Rewa', 'Satna', 'Chhindwara', 'Khandwa', 'Khargone', 'Burhanpur', 'Shivpuri', 'Mandsaur', 'Neemuch', 'Damoh', 'Hoshangabad', 'Vidisha'],
      'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga', 'Purnia', 'Arrah', 'Begusarai', 'Katihar', 'Munger', 'Chhapra', 'Hajipur', 'Samastipur', 'Saharsa', 'Motihari', 'Bettiah', 'Siwan', 'Sasaram', 'Aurangabad', 'Kishanganj'],
      'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur', 'Sambalpur', 'Puri', 'Balasore', 'Baripada', 'Bhadrak', 'Jharsuguda', 'Koraput', 'Rayagada', 'Angul', 'Dhenkanal', 'Kendrapara', 'Jagatsinghpur', 'Nayagarh', 'Phulbani', 'Bolangir', 'Sundargarh'],
      'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Kollam', 'Thrissur', 'Palakkad', 'Malappuram', 'Kannur', 'Alappuzha', 'Kottayam', 'Pathanamthitta', 'Idukki', 'Wayanad', 'Kasargod'],
      'Haryana': ['Gurugram', 'Faridabad', 'Hisar', 'Rohtak', 'Panipat', 'Ambala', 'Karnal', 'Sonipat', 'Yamunanagar', 'Panchkula', 'Sirsa', 'Bhiwani', 'Jind', 'Kaithal', 'Rewari', 'Mahendragarh', 'Nuh', 'Palwal', 'Fatehabad', 'Charkhi Dadri'],
      'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Hazaribagh', 'Deoghar', 'Giridih', 'Ramgarh', 'Chaibasa', 'Dumka', 'Godda', 'Pakur', 'Garhwa', 'Chatra', 'Koderma', 'Latehar', 'Lohardaga', 'Gumla', 'Simdega', 'Khunti'],
      'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba', 'Durg', 'Rajnandgaon', 'Jagdalpur', 'Raigarh', 'Ambikapur', 'Kawardha', 'Mahasamund', 'Dhamtari', 'Janjgir', 'Surguja', 'Kanker', 'Kondagaon', 'Narayanpur', 'Bijapur', 'Dantewada', 'Sukma'],
      'Assam': ['Guwahati', 'Dibrugarh', 'Jorhat', 'Nagaon', 'Silchar', 'Tezpur', 'Tinsukia', 'Bongaigaon', 'Goalpara', 'Barpeta', 'Karimganj', 'Hailakandi', 'Dhemaji', 'Lakhimpur', 'Sivasagar', 'Golaghat', 'Kokrajhar', 'Udalguri', 'Chirang', 'Baksa'],
      'Uttarakhand': ['Dehradun', 'Haridwar', 'Haldwani', 'Roorkee', 'Rishikesh', 'Kashipur', 'Rudrapur', 'Kotdwar', 'Tehri', 'Pauri', 'Almora', 'Nainital', 'Pithoragarh', 'Champawat', 'Bageshwar', 'Uttarkashi', 'Chamoli', 'Rudraprayag', 'Mussoorie', 'Vikasnagar'],
      'Himachal Pradesh': ['Shimla', 'Manali', 'Dharamshala', 'Kullu', 'Mandi', 'Solan', 'Palampur', 'Chamba', 'Dalhousie', 'Hamirpur', 'Bilaspur', 'Una', 'Kangra', 'Kinnaur', 'Lahaul', 'Spiti', 'Nahan', 'Paonta Sahib', 'Kasauli', 'Parwanoo'],
      'Goa': ['North Goa', 'South Goa']
    }
  },
  'USA': {
    states: {
      'California': ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento', 'Fresno', 'Santa Clara', 'Oakland', 'San Jose', 'Long Beach', 'Bakersfield'],
      'Texas': ['Houston', 'Dallas', 'Austin', 'San Antonio', 'Fort Worth', 'El Paso', 'Arlington', 'Corpus Christi', 'Plano', 'Lubbock'],
      'New York': ['New York City', 'Buffalo', 'Rochester', 'Syracuse', 'Albany', 'Yonkers', 'New Rochelle', 'Mount Vernon', 'Schenectady'],
      'Florida': ['Miami', 'Orlando', 'Tampa', 'Jacksonville', 'Fort Lauderdale', 'St. Petersburg', 'Hialeah', 'Cape Coral', 'Port St. Lucie'],
      'Illinois': ['Chicago', 'Aurora', 'Naperville', 'Peoria', 'Springfield', 'Rockford', 'Joliet', 'Elgin', 'Waukegan'],
      'Washington': ['Seattle', 'Spokane', 'Tacoma', 'Vancouver', 'Bellevue', 'Kent', 'Everett', 'Renton', 'Yakima'],
      'Ohio': ['Columbus', 'Cleveland', 'Cincinnati', 'Toledo', 'Akron', 'Dayton', 'Parma', 'Canton', 'Youngstown']
    }
  },
  'UK': {
    states: {
      'England': ['London', 'Manchester', 'Birmingham', 'Liverpool', 'Leeds', 'Bristol', 'Sheffield', 'Newcastle', 'Nottingham', 'Leicester'],
      'Scotland': ['Edinburgh', 'Glasgow', 'Aberdeen', 'Dundee', 'Inverness', 'Stirling', 'Perth', 'Paisley', 'East Kilbride'],
      'Wales': ['Cardiff', 'Swansea', 'Newport', 'Bangor', 'St Davids', 'St Asaph', 'Wrexham', 'Barry', 'Llandudno'],
      'Northern Ireland': ['Belfast', 'Derry', 'Lisburn', 'Newry', 'Bangor', 'Armagh']
    }
  },
  'Australia': {
    states: {
      'New South Wales': ['Sydney', 'Newcastle', 'Wollongong', 'Central Coast', 'Parramatta', 'Penrith', 'Gosford', 'Albury', 'Wagga Wagga'],
      'Victoria': ['Melbourne', 'Geelong', 'Ballarat', 'Bendigo', 'Shepparton', 'Melton', 'Sunbury', 'Wodonga', 'Traralgon'],
      'Queensland': ['Brisbane', 'Gold Coast', 'Cairns', 'Townsville', 'Sunshine Coast', 'Toowoomba', 'Mackay', 'Rockhampton', 'Bundaberg'],
      'Western Australia': ['Perth', 'Fremantle', 'Mandurah', 'Bunbury', 'Albany', 'Kalgoorlie', 'Geraldton', 'Joondalup'],
      'South Australia': ['Adelaide', 'Mount Gambier', 'Whyalla', 'Murray Bridge', 'Port Lincoln', 'Port Augusta']
    }
  },
  'Canada': {
    states: {
      'Ontario': ['Toronto', 'Ottawa', 'Mississauga', 'Brampton', 'Hamilton', 'London', 'Markham', 'Vaughan', 'Kitchener', 'Windsor'],
      'Quebec': ['Montreal', 'Quebec City', 'Laval', 'Longueuil', 'Gatineau', 'Sherbrooke', 'Trois-Rivieres', 'Terrebonne', 'Brossard'],
      'British Columbia': ['Vancouver', 'Victoria', 'Surrey', 'Burnaby', 'Richmond', 'Coquitlam', 'Kelowna', 'Langley', 'Abbotsford'],
      'Alberta': ['Calgary', 'Edmonton', 'Red Deer', 'Lethbridge', 'St. Albert', 'Medicine Hat', 'Grande Prairie', 'Airdrie'],
      'Manitoba': ['Winnipeg', 'Brandon', 'Steinbach', 'Portage la Prairie', 'Winkler', 'Selkirk', 'Morden']
    }
  }
};

// ---------- Modal Components ----------
function LoginModal({ onClose, setShowRegister }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(phone, password);
      toast.success('Logged in');
      window.location.href = '/dashboard';
    } catch (err) {
      toast.error('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const sendOTP = async () => {
    if (!phone) {
      toast.error('Phone number required');
      return;
    }
    setOtpLoading(true);
    try {
      await api.post('/auth/forgot-password/send-otp', { phone });
      toast.success('OTP sent! Check the Django terminal for the code.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to send OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!otp || !newPassword) {
      toast.error('OTP and new password required');
      return;
    }
    setOtpLoading(true);
    try {
      await api.post('/auth/forgot-password/verify-otp', { phone, otp, new_password: newPassword });
      toast.success('Password reset. Please login.');
      setShowForgot(false);
      setStep(1);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Reset failed');
    } finally {
      setOtpLoading(false);
    }
  };

  if (!showForgot) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
        <div className="bg-[#142019] border border-green-800 rounded-2xl p-8 w-96 max-w-md relative">
          <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white text-xl">✕</button>
          <h2 className="text-2xl font-bold text-white mb-4">Login</h2>
          <form onSubmit={handleSubmit}>
            <input type="tel" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-3 mb-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white" required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 mb-4 rounded-xl bg-[#1c2e22] border border-green-800 text-white" required />
            <div className="text-right mb-3">
              <button type="button" onClick={() => setShowForgot(true)} className="text-sm text-green-400 hover:text-green-300">Forgot Password?</button>
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition">{loading ? 'Logging in...' : 'Login'}</button>
          </form>
          <div className="mt-4 text-center">
            <button onClick={() => { onClose(); setShowRegister(true); }} className="text-green-400 hover:text-green-300 text-sm">Don't have an account? Register</button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
        <div className="bg-[#142019] border border-green-800 rounded-2xl p-8 w-96 max-w-md relative">
          <button onClick={() => { setShowForgot(false); setStep(1); }} className="absolute top-3 right-3 text-gray-400 hover:text-white text-xl">✕</button>
          <h2 className="text-2xl font-bold text-white mb-4">Forgot Password</h2>
          <input type="tel" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-3 mb-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white" required />
          <button onClick={sendOTP} disabled={otpLoading} className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition">{otpLoading ? 'Sending...' : 'Send OTP'}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-[#142019] border border-green-800 rounded-2xl p-8 w-96 max-w-md relative">
        <button onClick={() => { setShowForgot(false); setStep(1); }} className="absolute top-3 right-3 text-gray-400 hover:text-white text-xl">✕</button>
        <h2 className="text-2xl font-bold text-white mb-4">Reset Password</h2>
        <input type="text" placeholder="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} className="w-full p-3 mb-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white" required />
        <input type="password" placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full p-3 mb-4 rounded-xl bg-[#1c2e22] border border-green-800 text-white" required />
        <button onClick={resetPassword} disabled={otpLoading} className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition">{otpLoading ? 'Resetting...' : 'Reset Password'}</button>
      </div>
    </div>
  );
}

// Updated RegisterModal with dynamic dropdowns and add functionality
// Updated RegisterModal with consistent dropdown sizes
function RegisterModal({ onClose, setShowLogin }) {
  const [form, setForm] = useState({ 
    phone: '', 
    password: '', 
    full_name: '', 
    country: 'India',
    state: '', 
    district: '' 
  });
  const [loading, setLoading] = useState(false);
  const [showAddCountry, setShowAddCountry] = useState(false);
  const [showAddState, setShowAddState] = useState(false);
  const [showAddDistrict, setShowAddDistrict] = useState(false);
  const [newCountry, setNewCountry] = useState('');
  const [newState, setNewState] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  
  // Get available states for selected country
  const getStates = () => {
    if (countryData[form.country]) {
      return Object.keys(countryData[form.country].states);
    }
    return [];
  };
  
  // Get available districts for selected state
  const getDistricts = () => {
    if (countryData[form.country] && countryData[form.country].states[form.state]) {
      return countryData[form.country].states[form.state];
    }
    return [];
  };
  
  const states = getStates();
  const districts = getDistricts();
  
  // Handle adding new country
  const handleAddCountry = () => {
    if (newCountry.trim()) {
      countryData[newCountry] = { states: {} };
      setForm({ ...form, country: newCountry, state: '', district: '' });
      setShowAddCountry(false);
      setNewCountry('');
      toast.success(`Country "${newCountry}" added!`);
    } else {
      toast.error('Please enter a country name');
    }
  };
  
  // Handle adding new state
  const handleAddState = () => {
    if (newState.trim()) {
      if (!countryData[form.country].states) {
        countryData[form.country].states = {};
      }
      countryData[form.country].states[newState] = [];
      setForm({ ...form, state: newState, district: '' });
      setShowAddState(false);
      setNewState('');
      toast.success(`State "${newState}" added to ${form.country}!`);
    } else {
      toast.error('Please enter a state name');
    }
  };
  
  // Handle adding new district
  const handleAddDistrict = () => {
    if (newDistrict.trim()) {
      if (!countryData[form.country].states[form.state]) {
        countryData[form.country].states[form.state] = [];
      }
      countryData[form.country].states[form.state].push(newDistrict);
      setForm({ ...form, district: newDistrict });
      setShowAddDistrict(false);
      setNewDistrict('');
      toast.success(`District "${newDistrict}" added to ${form.state}!`);
    } else {
      toast.error('Please enter a district name');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      if (res.status === 201) {
        toast.success('Account created! Please login.');
        onClose();
        setShowLogin(true);
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#142019] border border-green-800 rounded-2xl w-full max-w-4xl">
        {/* Header */}
        <div className="border-b border-green-800 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-white">Create Account</h2>
              <p className="text-gray-400 text-sm mt-1">Join YieldAI Global and start your farming journey</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">✕</button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column - Personal Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Full Name *</label>
                  <input 
                    type="text" 
                    placeholder="Enter your full name"
                    value={form.full_name} 
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })} 
                    className="w-full p-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition" 
                    required 
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Phone Number *</label>
                  <input 
                    type="tel" 
                    placeholder="Enter your phone number"
                    value={form.phone} 
                    onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                    className="w-full p-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition" 
                    required 
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Password *</label>
                  <input 
                    type="password" 
                    placeholder="Create a password (min 6 characters)"
                    value={form.password} 
                    onChange={(e) => setForm({ ...form, password: e.target.value })} 
                    className="w-full p-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition" 
                    required 
                  />
                </div>
              </div>
              
              {/* Right Column - Location Info */}
              <div className="space-y-4">
                {/* Country */}
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Country *</label>
                  <div className="flex gap-2">
                    <select
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value, state: '', district: '' })}
                      className="flex-1 p-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition cursor-pointer"
                    >
                      {Object.keys(countryData).map(country => (
                        <option key={country} value={country}>{country}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowAddCountry(true)}
                      className="w-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xl transition"
                      title="Add new country"
                    >
                      +
                    </button>
                  </div>
                </div>
                
                {/* State */}
                <div>
                  <label className="block text-sm text-gray-400 mb-2">State *</label>
                  <div className="flex gap-2">
                    <select
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value, district: '' })}
                      className="flex-1 p-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!form.country}
                    >
                      <option value="">Select state</option>
                      {states.map(state => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowAddState(true)}
                      className="w-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!form.country}
                      title="Add new state"
                    >
                      +
                    </button>
                  </div>
                </div>
                
                {/* District */}
                <div>
                  <label className="block text-sm text-gray-400 mb-2">District (Optional)</label>
                  <div className="flex gap-2">
                    <select
                      value={form.district}
                      onChange={(e) => setForm({ ...form, district: e.target.value })}
                      className="flex-1 p-3 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!form.state}
                    >
                      <option value="">Select district</option>
                      {districts.map(district => (
                        <option key={district} value={district}>{district}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowAddDistrict(true)}
                      className="w-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!form.state}
                      title="Add new district"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="border-t border-green-800 p-6">
            <div className="flex gap-3">
              <button 
                type="submit" 
                disabled={loading} 
                className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
              <button 
                type="button"
                onClick={onClose} 
                className="px-6 py-3 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white font-semibold transition"
              >
                Cancel
              </button>
            </div>
            
            <div className="mt-4 text-center">
              <button 
                type="button"
                onClick={() => { onClose(); setShowLogin(true); }} 
                className="text-green-400 hover:text-green-300 text-sm transition"
              >
                Already have an account? Login
              </button>
            </div>
          </div>
        </form>
      </div>
      
      {/* Add Country Modal */}
      {showAddCountry && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60]">
          <div className="bg-[#142019] border border-green-800 rounded-2xl p-6 w-96">
            <h3 className="text-lg font-bold text-white mb-3">Add New Country</h3>
            <input
              type="text"
              placeholder="Enter country name"
              value={newCountry}
              onChange={(e) => setNewCountry(e.target.value)}
              className="w-full p-3 mb-4 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition"
              autoFocus
              onKeyPress={(e) => e.key === 'Enter' && handleAddCountry()}
            />
            <div className="flex gap-2">
              <button onClick={handleAddCountry} className="flex-1 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition">Add Country</button>
              <button onClick={() => { setShowAddCountry(false); setNewCountry(''); }} className="flex-1 py-2 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white font-semibold transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Add State Modal */}
      {showAddState && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60]">
          <div className="bg-[#142019] border border-green-800 rounded-2xl p-6 w-96">
            <h3 className="text-lg font-bold text-white mb-3">Add New State</h3>
            <p className="text-sm text-gray-400 mb-3">to {form.country}</p>
            <input
              type="text"
              placeholder="Enter state name"
              value={newState}
              onChange={(e) => setNewState(e.target.value)}
              className="w-full p-3 mb-4 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition"
              autoFocus
              onKeyPress={(e) => e.key === 'Enter' && handleAddState()}
            />
            <div className="flex gap-2">
              <button onClick={handleAddState} className="flex-1 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition">Add State</button>
              <button onClick={() => { setShowAddState(false); setNewState(''); }} className="flex-1 py-2 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white font-semibold transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Add District Modal */}
      {showAddDistrict && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60]">
          <div className="bg-[#142019] border border-green-800 rounded-2xl p-6 w-96">
            <h3 className="text-lg font-bold text-white mb-3">Add New District</h3>
            <p className="text-sm text-gray-400 mb-3">to {form.state}, {form.country}</p>
            <input
              type="text"
              placeholder="Enter district name"
              value={newDistrict}
              onChange={(e) => setNewDistrict(e.target.value)}
              className="w-full p-3 mb-4 rounded-xl bg-[#1c2e22] border border-green-800 text-white focus:outline-none focus:border-green-500 transition"
              autoFocus
              onKeyPress={(e) => e.key === 'Enter' && handleAddDistrict()}
            />
            <div className="flex gap-2">
              <button onClick={handleAddDistrict} className="flex-1 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition">Add District</button>
              <button onClick={() => { setShowAddDistrict(false); setNewDistrict(''); }} className="flex-1 py-2 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-white font-semibold transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
// ---------- Main Landing Page ----------
export default function LandingPage() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const [cropSearch, setCropSearch] = useState('');
  const [cropCategory, setCropCategory] = useState('All');
  const [soilSearch, setSoilSearch] = useState('');
  const [soilContinent, setSoilContinent] = useState('All');
  const [langSearch, setLangSearch] = useState('');

  const cropCategories = ['All', ...new Set(CROPS.map((c) => c.category))];
  const soilContinents = ['All', 'Asia', 'Americas', 'Africa', 'Europe'];

  const filteredCrops = CROPS.filter((c) => {
    const matchName = c.name.toLowerCase().includes(cropSearch.toLowerCase());
    const matchCat = cropCategory === 'All' || c.category === cropCategory;
    return matchName && matchCat;
  });

  const filteredSoil = SOIL_CENTERS.filter((s) => {
    const searchStr = `${s.name} ${s.city} ${s.country} ${s.continent}`.toLowerCase();
    const matchSearch = soilSearch === '' || searchStr.includes(soilSearch.toLowerCase());
    const matchCont = soilContinent === 'All' || s.continent === soilContinent;
    return matchSearch && matchCont;
  });

  const filteredLangs = LANGUAGES.map((block) => ({
    ...block,
    langs: block.langs.filter((l) => l.toLowerCase().includes(langSearch.toLowerCase())),
  })).filter((block) => block.langs.length > 0);

  const galleryImages = [
    'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=300&auto=format',
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&auto=format',
    'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?w=300&auto=format',
  ];

  return (
    <div className="bg-[#0b1a10] text-[#e8f5ec] font-sans overflow-x-hidden pt-16">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 w-full z-20 flex items-center justify-between px-5vw h-16 bg-black/90 backdrop-blur border-b border-white/10">
        <a href="#" className="flex items-center gap-2 text-white font-extrabold text-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#22a05a] to-[#a3e635] flex items-center justify-center">🌾</div>
          YieldAI Global
        </a>
        <ul className="hidden md:flex gap-6 text-sm text-gray-300">
          <li><a href="#crops" className="hover:text-white">Crops</a></li>
          <li><a href="#soil" className="hover:text-white">Soil Centers</a></li>
          <li><a href="#features" className="hover:text-white">Features</a></li>
          <li><a href="#languages" className="hover:text-white">Languages</a></li>
          <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
        </ul>
        <div className="flex gap-3">
          <button onClick={() => setShowLogin(true)} className="px-4 py-1.5 rounded-lg border border-green-700 text-green-300 hover:bg-green-900/40 text-sm">Log in</button>
          <a href="#pricing" className="px-4 py-1.5 rounded-lg bg-[#22a05a] text-white font-semibold hover:bg-[#1a7f4b] text-sm">Free Trial</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-5 py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1800&auto=format" className="w-full h-full object-cover brightness-30" alt="hero" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1a10] to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-green-900/40 border border-green-700 rounded-full px-4 py-1 text-sm text-green-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span> Live in 195+ countries worldwide
          </div>
          <h1 className="text-4xl md:text-6xl font-black leading-tight bg-gradient-to-r from-white to-green-300 bg-clip-text text-transparent">
            AI-Powered Farming for Every Farmer on Earth
          </h1>
          <p className="mt-4 text-gray-300 text-lg">
            Crop advisory, soil testing centers, live market prices, irrigation scheduling, government schemes — all in your language.
          </p>
          <div className="mt-8 flex gap-4 justify-center">
            <a href="#pricing" className="btn bg-[#22a05a] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#1a7f4b] transition">Start 14-Day Free Trial</a>
            <a href="#crops" className="btn border border-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/10 transition">Explore Crops</a>
          </div>
        </div>
      </section>

      {/* Gallery Strip */}
      <div className="border-y border-white/10 overflow-hidden py-4">
        <div className="flex gap-4 animate-scroll w-max">
          {[...galleryImages, ...galleryImages].map((img, i) => (
            <img key={i} src={img} className="w-64 h-40 object-cover rounded-xl brightness-75 hover:brightness-100 transition" alt="crop" />
          ))}
        </div>
      </div>

      {/* Crops Section */}
      <section id="crops" className="px-5 py-16">
        <div className="text-center mb-8">
          <span className="text-green-400 text-xs tracking-wider">CROP EXPLORER</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">50+ crops supported worldwide</h2>
        </div>
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8">
          <input type="text" placeholder="🔍 Search crops — e.g. wheat, tomato..." value={cropSearch} onChange={(e) => setCropSearch(e.target.value)} className="w-full md:w-80 px-4 py-2 rounded-lg bg-[#1c2e22] border border-green-800 text-white" />
          <div className="flex gap-2 flex-wrap">
            {cropCategories.map((cat) => (
              <button key={cat} onClick={() => setCropCategory(cat)} className={`px-3 py-1 rounded-full text-sm ${cropCategory === cat ? 'bg-green-600 text-white' : 'bg-[#1c2e22] text-gray-300 hover:bg-green-900'}`}>{cat}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredCrops.map((crop) => (
            <div key={crop.name} className="bg-[#142019] border border-green-900 rounded-2xl overflow-hidden hover:scale-105 transition">
              <img src={crop.img} alt={crop.name} className="w-full h-32 object-cover" />
              <div className="p-3">
                <div className="font-bold">{crop.emoji} {crop.name}</div>
                <div className="text-xs text-gray-400">{crop.category}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Soil Centers Section */}
      <section id="soil" className="px-5 py-16 bg-black/20">
        <div className="text-center mb-8">
          <span className="text-green-400 text-xs tracking-wider">SOIL TESTING CENTERS</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Find a soil testing center near you</h2>
        </div>
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8">
          <input type="text" placeholder="🔍 Search by country, city or lab name..." value={soilSearch} onChange={(e) => setSoilSearch(e.target.value)} className="w-full md:w-80 px-4 py-2 rounded-lg bg-[#1c2e22] border border-green-800 text-white" />
          <div className="flex gap-2 flex-wrap">
            {soilContinents.map((cont) => (
              <button key={cont} onClick={() => setSoilContinent(cont)} className={`px-3 py-1 rounded-full text-sm ${soilContinent === cont ? 'bg-green-600 text-white' : 'bg-[#1c2e22] text-gray-300 hover:bg-green-900'}`}>{cont}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSoil.map((center) => (
            <div key={center.name} className="bg-[#142019] border border-green-900 rounded-2xl p-5">
              <div className="flex gap-3">
                <div className="text-3xl">{center.flag}</div>
                <div>
                  <div className="font-bold">{center.name}</div>
                  <div className="text-sm text-green-300">📍 {center.city}, {center.country}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {center.services.map((s) => (
                  <span key={s} className="text-xs bg-green-900/30 text-green-300 px-2 py-1 rounded-full">{s}</span>
                ))}
              </div>
              <div className="text-xs text-gray-400 mt-3">✉️ {center.contact}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-5 py-16">
        <div className="text-center mb-12">
          <span className="text-green-400 text-xs tracking-wider">FEATURES</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Everything a modern farmer needs</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-[#142019] border border-green-900 rounded-2xl p-5 hover:border-green-700 transition">
              <div className="text-4xl mb-3">{f.icon}</div>
              <div className="font-bold text-xl">{f.title}</div>
              <p className="text-gray-400 text-sm mt-2">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Languages */}
      <section id="languages" className="px-5 py-16 bg-black/20">
        <div className="text-center mb-8">
          <span className="text-green-400 text-xs tracking-wider">GLOBAL LANGUAGES</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Farming advice in 70+ languages</h2>
        </div>
        <input type="text" placeholder="🔍 Search a language..." value={langSearch} onChange={(e) => setLangSearch(e.target.value)} className="w-full md:w-80 mx-auto block mb-8 px-4 py-2 rounded-lg bg-[#1c2e22] border border-green-800 text-white" />
        <div className="space-y-6">
          {filteredLangs.map((block) => (
            <div key={block.region}>
              <div className="text-sm font-bold text-green-400">{block.region}</div>
              <div className="flex flex-wrap gap-2 mt-2">
                {block.langs.map((lang) => (
                  <span key={lang} className="px-3 py-1 rounded-full bg-[#1c2e22] text-sm">{lang}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="px-5 py-16">
        <div className="text-center mb-8">
          <span className="text-green-400 text-xs tracking-wider">PRICING</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Simple, transparent pricing</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="bg-[#142019] border border-green-900 rounded-2xl p-6 text-center">
            <div className="text-xl font-bold">Free Trial</div>
            <div className="text-4xl font-bold mt-2">$0 <span className="text-base font-normal text-gray-400">/ 14 days</span></div>
            <ul className="mt-4 space-y-2 text-left">
              <li>✓ Full platform access</li>
              <li>✓ AI crop advisory</li>
              <li>✓ Live weather data</li>
              <li>✓ Market prices</li>
            </ul>
            <button className="mt-6 w-full py-2 rounded-xl bg-green-600 hover:bg-green-700">Start Free Trial</button>
          </div>
          <div className="bg-[#142019] border-2 border-green-600 rounded-2xl p-6 text-center relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-600 text-xs px-3 py-1 rounded-full">MOST POPULAR</div>
            <div className="text-xl font-bold">Pro Monthly</div>
            <div className="text-4xl font-bold mt-2">$12 <span className="text-base font-normal text-gray-400">/ month</span></div>
            <ul className="mt-4 space-y-2 text-left">
              <li>✓ Unlimited farmer profiles</li>
              <li>✓ SMS & WhatsApp alerts</li>
              <li>✓ AI chatbot (unlimited)</li>
              <li>✓ Analytics dashboard</li>
            </ul>
            <button className="mt-6 w-full py-2 rounded-xl bg-green-600 hover:bg-green-700">Get Started — $12/mo</button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-5 py-16 bg-black/20">
        <div className="text-center mb-8">
          <span className="text-green-400 text-xs tracking-wider">TESTIMONIALS</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Trusted by farmers worldwide</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-[#142019] border border-green-900 rounded-2xl p-5">
              <p className="italic text-gray-300">“{t.text}”</p>
              <div className="mt-4 font-bold">{t.name}</div>
              <div className="text-sm text-gray-400">{t.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-5 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
        <div className="flex items-center gap-2"><div className="w-6 h-6 rounded-md bg-gradient-to-br from-green-500 to-green-300"></div>YieldAI Global</div>
        <div className="flex gap-6">
          <a href="#crops" className="hover:text-white">Crops</a>
          <a href="#soil" className="hover:text-white">Soil Centers</a>
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#languages" className="hover:text-white">Languages</a>
          <a href="#pricing" className="hover:text-white">Pricing</a>
        </div>
        <div>© 2026 YieldAI Global. All rights reserved.</div>
      </footer>

      {/* Modals */}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} setShowRegister={setShowRegister} />}
      {showRegister && <RegisterModal onClose={() => setShowRegister(false)} setShowLogin={setShowLogin} />}

      <style>{`
        @keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-scroll { animation: scroll 30s linear infinite; }
        .animate-scroll:hover { animation-play-state: paused; }
      `}</style>
    </div>
  );
}