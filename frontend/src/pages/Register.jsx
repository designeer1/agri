import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const countryStateMap = {
  'India': ['Andhra Pradesh', 'Karnataka', 'Maharashtra', 'Tamil Nadu', 'Telangana', 'Punjab', 'Uttar Pradesh', 'West Bengal', 'Gujarat', 'Rajasthan', 'Madhya Pradesh', 'Bihar', 'Odisha', 'Kerala', 'Haryana', 'Jharkhand', 'Chhattisgarh', 'Assam', 'Uttarakhand', 'Himachal Pradesh', 'Goa'],
  'USA': ['California', 'Texas', 'New York', 'Florida', 'Illinois'],
  'UK': ['England', 'Scotland', 'Wales', 'Northern Ireland'],
  'Australia': ['New South Wales', 'Victoria', 'Queensland', 'Western Australia'],
  'Canada': ['Ontario', 'Quebec', 'British Columbia', 'Alberta'],
};

const stateDistrictMap = {
  'Andhra Pradesh': ['Anantapur', 'Chittoor', 'East Godavari', 'Guntur', 'Krishna', 'Kurnool', 'Nellore', 'Prakasam', 'Srikakulam', 'Visakhapatnam', 'Vizianagaram', 'West Godavari', 'YSR Kadapa'],
  'Karnataka': ['Bagalkot', 'Bangalore Rural', 'Bangalore Urban', 'Belgaum', 'Bellary', 'Bidar', 'Bijapur', 'Chamarajanagar', 'Chikballapur', 'Chikmagalur', 'Chitradurga', 'Dakshina Kannada', 'Davanagere', 'Dharwad', 'Gadag', 'Gulbarga', 'Hassan', 'Haveri', 'Hospete', 'Kodagu', 'Kolar', 'Koppal', 'Mandya', 'Mysore', 'Raichur', 'Ramanagara', 'Shimoga', 'Tumkur', 'Udupi', 'Uttara Kannada', 'Yadgir'],
  'Maharashtra': ['Mumbai City', 'Mumbai Suburban', 'Thane', 'Palghar', 'Raigad', 'Ratnagiri', 'Sindhudurg', 'Pune', 'Ahmednagar', 'Solapur', 'Satara', 'Sangli', 'Kolhapur', 'Nashik', 'Dhule', 'Jalgaon', 'Nandurbar', 'Aurangabad', 'Jalna', 'Parbhani', 'Hingoli', 'Nanded', 'Latur', 'Osmanabad', 'Beed', 'Nagpur', 'Wardha', 'Bhandara', 'Gondia', 'Chandrapur', 'Gadchiroli', 'Amravati', 'Akola', 'Washim', 'Yavatmal', 'Buldhana'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kancheepuram', 'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli', 'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar'],
  'Telangana': ['Hyderabad', 'Medchal-Malkajgiri', 'Ranga Reddy', 'Sangareddy', 'Medak', 'Siddipet', 'Jagtial', 'Karimnagar', 'Peddapalli', 'Jayashankar Bhupalpally', 'Warangal Urban', 'Warangal Rural', 'Mahabubabad', 'Jangaon', 'Nalgonda', 'Suryapet', 'Yadadri Bhuvanagiri', 'Bhongir', 'Mahabubnagar', 'Wanaparthy', 'Nagarkurnool', 'Jogulamba Gadwal', 'Vikarabad', 'Kamareddy', 'Nizamabad', 'Nirmal', 'Mancherial', 'Komaram Bheem Asifabad', 'Adilabad', 'Khammam', 'Kothagudem', 'Bhadradri Kothagudem'],
  'Punjab': ['Amritsar', 'Barnala', 'Bathinda', 'Faridkot', 'Fatehgarh Sahib', 'Fazilka', 'Ferozepur', 'Gurdaspur', 'Hoshiarpur', 'Jalandhar', 'Kapurthala', 'Ludhiana', 'Mansa', 'Moga', 'Muktsar', 'Nawanshahr', 'Pathankot', 'Patiala', 'Rupnagar', 'Sahibzada Ajit Singh Nagar', 'Sangrur', 'Shahid Bhagat Singh Nagar', 'Sri Muktsar Sahib', 'Tarn Taran'],
  'Uttar Pradesh': ['Agra', 'Aligarh', 'Allahabad', 'Ambedkar Nagar', 'Amethi', 'Amroha', 'Auraiya', 'Azamgarh', 'Baghpat', 'Bahraich', 'Ballia', 'Balrampur', 'Banda', 'Barabanki', 'Bareilly', 'Basti', 'Bhadohi', 'Bijnor', 'Bulandshahr', 'Chandauli', 'Chitrakoot', 'Deoria', 'Etah', 'Etawah', 'Faizabad', 'Farrukhabad', 'Fatehpur', 'Firozabad', 'Gautam Buddha Nagar', 'Ghaziabad', 'Ghazipur', 'Gonda', 'Gorakhpur', 'Hamirpur', 'Hapur', 'Hardoi', 'Hathras', 'Jalaun', 'Jaunpur', 'Jhansi', 'Kannauj', 'Kanpur Dehat', 'Kanpur Nagar', 'Kasganj', 'Kaushambi', 'Kheri', 'Kushinagar', 'Lalitpur', 'Lucknow', 'Maharajganj', 'Mahoba', 'Mainpuri', 'Mathura', 'Mau', 'Meerut', 'Mirzapur', 'Moradabad', 'Muzaffarnagar', 'Pilibhit', 'Pratapgarh', 'Raebareli', 'Rampur', 'Saharanpur', 'Sambhal', 'Sant Kabir Nagar', 'Sant Ravidas Nagar', 'Shahjahanpur', 'Shamli', 'Shravasti', 'Siddharthnagar', 'Sitapur', 'Sonbhadra', 'Sultanpur', 'Unnao', 'Varanasi'],
  'West Bengal': ['Alipurduar', 'Bankura', 'Birbhum', 'Cooch Behar', 'Dakshin Dinajpur', 'Darjeeling', 'Hooghly', 'Howrah', 'Jalpaiguri', 'Jhargram', 'Kalimpong', 'Kolkata', 'Malda', 'Murshidabad', 'Nadia', 'North 24 Parganas', 'Paschim Bardhaman', 'Paschim Medinipur', 'Purba Bardhaman', 'Purba Medinipur', 'Purulia', 'South 24 Parganas', 'Uttar Dinajpur'],
  'Gujarat': ['Ahmedabad', 'Amreli', 'Anand', 'Aravalli', 'Banaskantha', 'Bharuch', 'Bhavnagar', 'Botad', 'Chhota Udaipur', 'Dahod', 'Dangs', 'Devbhoomi Dwarka', 'Gandhinagar', 'Gir Somnath', 'Jamnagar', 'Junagadh', 'Kheda', 'Kutch', 'Mahisagar', 'Mehsana', 'Morbi', 'Narmada', 'Navsari', 'Panchmahal', 'Patan', 'Porbandar', 'Rajkot', 'Sabarkantha', 'Surat', 'Surendranagar', 'Tapi', 'Vadodara', 'Valsad'],
  'Rajasthan': ['Ajmer', 'Alwar', 'Banswara', 'Baran', 'Barmer', 'Bharatpur', 'Bhilwara', 'Bikaner', 'Bundi', 'Chittorgarh', 'Churu', 'Dausa', 'Dholpur', 'Dungarpur', 'Hanumangarh', 'Jaipur', 'Jaisalmer', 'Jalore', 'Jhalawar', 'Jhunjhunu', 'Jodhpur', 'Karauli', 'Kota', 'Nagaur', 'Pali', 'Pratapgarh', 'Rajsamand', 'Sawai Madhopur', 'Sikar', 'Sirohi', 'Sri Ganganagar', 'Tonk', 'Udaipur'],
  'Madhya Pradesh': ['Agar Malwa', 'Alirajpur', 'Anuppur', 'Ashoknagar', 'Balaghat', 'Barwani', 'Betul', 'Bhind', 'Bhopal', 'Burhanpur', 'Chhatarpur', 'Chhindwara', 'Damoh', 'Datia', 'Dewas', 'Dhar', 'Dindori', 'Guna', 'Gwalior', 'Harda', 'Hoshangabad', 'Indore', 'Jabalpur', 'Jhabua', 'Katni', 'Khandwa', 'Khargone', 'Mandla', 'Mandsaur', 'Morena', 'Narsinghpur', 'Neemuch', 'Niwari', 'Panna', 'Raisen', 'Rajgarh', 'Ratlam', 'Rewa', 'Sagar', 'Satna', 'Sehore', 'Seoni', 'Shahdol', 'Shajapur', 'Sheopur', 'Shivpuri', 'Sidhi', 'Singrauli', 'Tikamgarh', 'Ujjain', 'Umaria', 'Vidisha'],
  'Bihar': ['Araria', 'Arwal', 'Aurangabad', 'Banka', 'Begusarai', 'Bhagalpur', 'Bhojpur', 'Buxar', 'Darbhanga', 'East Champaran', 'Gaya', 'Gopalganj', 'Jamui', 'Jehanabad', 'Kaimur', 'Katihar', 'Khagaria', 'Kishanganj', 'Lakhisarai', 'Madhepura', 'Madhubani', 'Munger', 'Muzaffarpur', 'Nalanda', 'Nawada', 'Patna', 'Purnia', 'Rohtas', 'Saharsa', 'Samastipur', 'Saran', 'Sheikhpura', 'Sheohar', 'Sitamarhi', 'Siwan', 'Supaul', 'Vaishali', 'West Champaran'],
  'Odisha': ['Angul', 'Balangir', 'Balasore', 'Bargarh', 'Bhadrak', 'Boudh', 'Cuttack', 'Deogarh', 'Dhenkanal', 'Gajapati', 'Ganjam', 'Jagatsinghpur', 'Jajpur', 'Jharsuguda', 'Kalahandi', 'Kandhamal', 'Kendrapara', 'Kendujhar', 'Khordha', 'Koraput', 'Malkangiri', 'Mayurbhanj', 'Nabarangpur', 'Nayagarh', 'Nuapada', 'Puri', 'Rayagada', 'Sambalpur', 'Subarnapur', 'Sundergarh'],
  'Kerala': ['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad'],
  'Haryana': ['Ambala', 'Bhiwani', 'Charkhi Dadri', 'Faridabad', 'Fatehabad', 'Gurugram', 'Hisar', 'Jhajjar', 'Jind', 'Kaithal', 'Karnal', 'Kurukshetra', 'Mahendragarh', 'Nuh', 'Palwal', 'Panchkula', 'Panipat', 'Rewari', 'Rohtak', 'Sirsa', 'Sonipat', 'Yamunanagar'],
  'Jharkhand': ['Bokaro', 'Chatra', 'Deoghar', 'Dhanbad', 'Dumka', 'East Singhbhum', 'Garhwa', 'Giridih', 'Godda', 'Gumla', 'Hazaribagh', 'Jamtara', 'Khunti', 'Koderma', 'Latehar', 'Lohardaga', 'Pakur', 'Palamu', 'Ramgarh', 'Ranchi', 'Sahebganj', 'Seraikela Kharsawan', 'Simdega', 'West Singhbhum'],
  'Chhattisgarh': ['Balod', 'Baloda Bazar', 'Balrampur', 'Bastar', 'Bemetara', 'Bijapur', 'Bilaspur', 'Dantewada', 'Dhamtari', 'Durg', 'Gariaband', 'Janjgir-Champa', 'Jashpur', 'Kabirdham', 'Kanker', 'Kondagaon', 'Korba', 'Korea', 'Mahasamund', 'Mungeli', 'Narayanpur', 'Raigarh', 'Raipur', 'Rajnandgaon', 'Sukma', 'Surajpur', 'Surguja'],
  'Assam': ['Baksa', 'Barpeta', 'Biswanath', 'Bongaigaon', 'Cachar', 'Charaideo', 'Chirang', 'Darrang', 'Dhemaji', 'Dhubri', 'Dibrugarh', 'Dima Hasao', 'Goalpara', 'Golaghat', 'Hailakandi', 'Hojai', 'Jorhat', 'Kamrup', 'Kamrup Metropolitan', 'Karbi Anglong', 'Karimganj', 'Kokrajhar', 'Lakhimpur', 'Majuli', 'Morigaon', 'Nagaon', 'Nalbari', 'Sivasagar', 'Sonitpur', 'South Salmara-Mankachar', 'Tinsukia', 'Udalguri', 'West Karbi Anglong'],
  'Uttarakhand': ['Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun', 'Haridwar', 'Nainital', 'Pauri Garhwal', 'Pithoragarh', 'Rudraprayag', 'Tehri Garhwal', 'Udham Singh Nagar', 'Uttarkashi'],
  'Himachal Pradesh': ['Bilaspur', 'Chamba', 'Hamirpur', 'Kangra', 'Kinnaur', 'Kullu', 'Lahaul and Spiti', 'Mandi', 'Shimla', 'Sirmaur', 'Solan', 'Una'],
  'Goa': ['North Goa', 'South Goa']
};

export default function Register() {
  const [form, setForm] = useState({
    phone: '',
    password: '',
    full_name: '',
    district: '',
    state: '',
    country: 'India',
  });
  const [customCountry, setCustomCountry] = useState('');
  const [customState, setCustomState] = useState('');
  const [customDistrict, setCustomDistrict] = useState('');
  const [showCustomCountry, setShowCustomCountry] = useState(false);
  const [showCustomState, setShowCustomState] = useState(false);
  const [showCustomDistrict, setShowCustomDistrict] = useState(false);
  const [statesList, setStatesList] = useState(countryStateMap['India']);
  const [districtsList, setDistrictsList] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const countries = [...Object.keys(countryStateMap), 'Other'];

  useEffect(() => {
    if (form.country && form.country !== 'Other' && countryStateMap[form.country]) {
      setStatesList(countryStateMap[form.country]);
      setShowCustomState(false);
    } else if (form.country === 'Other') {
      setStatesList([]);
      setShowCustomState(true);
    } else {
      setStatesList([]);
    }
    setForm({ ...form, state: '', district: '' });
    setDistrictsList([]);
  }, [form.country]);

  useEffect(() => {
    if (form.state && stateDistrictMap[form.state]) {
      setDistrictsList(stateDistrictMap[form.state]);
      setShowCustomDistrict(false);
    } else if (form.state && form.state !== 'Other' && !stateDistrictMap[form.state]) {
      setShowCustomDistrict(true);
    } else {
      setDistrictsList([]);
    }
    setForm({ ...form, district: '' });
  }, [form.state]);

  const handleCountryChange = (e) => {
    const value = e.target.value;
    if (value === 'Other') {
      setShowCustomCountry(true);
      setForm({ ...form, country: '', state: '', district: '' });
    } else {
      setShowCustomCountry(false);
      setForm({ ...form, country: value, state: '', district: '' });
    }
  };

  const handleCustomCountrySave = () => {
    if (customCountry.trim()) {
      setForm({ ...form, country: customCountry.trim() });
      setShowCustomCountry(false);
      setCustomCountry('');
    }
  };

  const handleCustomStateSave = () => {
    if (customState.trim()) {
      setForm({ ...form, state: customState.trim() });
      setShowCustomState(false);
      setCustomState('');
    }
  };

  const handleCustomDistrictSave = () => {
    if (customDistrict.trim()) {
      setForm({ ...form, district: customDistrict.trim() });
      setShowCustomDistrict(false);
      setCustomDistrict('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    // Validate required fields
    if (!form.full_name || !form.phone || !form.password) {
      setMessage('❌ Please fill all required fields');
      setLoading(false);
      return;
    }
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage('✅ Account created! Redirecting to login...');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setMessage(`❌ Registration failed: ${data.detail || 'Phone number may already exist'}`);
      }
    } catch (err) {
      setMessage(`❌ Network error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96 max-h-[90vh] overflow-y-auto">
        <h1 className="text-2xl font-bold mb-6 text-center">Create Account</h1>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input 
              type="text" 
              placeholder="Enter your full name" 
              value={form.full_name} 
              onChange={e => setForm({...form, full_name: e.target.value})} 
              className="w-full p-2 border rounded" 
              required 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
            <input 
              type="tel" 
              placeholder="Enter phone number" 
              value={form.phone} 
              onChange={e => setForm({...form, phone: e.target.value})} 
              className="w-full p-2 border rounded" 
              required 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
            <input 
              type="password" 
              placeholder="Create a password" 
              value={form.password} 
              onChange={e => setForm({...form, password: e.target.value})} 
              className="w-full p-2 border rounded" 
              required 
            />
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
            <select value={form.country} onChange={handleCountryChange} className="w-full p-2 border rounded">
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {showCustomCountry && (
              <div className="flex gap-2 mt-2">
                <input 
                  type="text" 
                  placeholder="Enter country name" 
                  value={customCountry} 
                  onChange={e => setCustomCountry(e.target.value)} 
                  className="flex-1 p-2 border rounded" 
                />
                <button type="button" onClick={handleCustomCountrySave} className="bg-green-600 text-white px-3 rounded hover:bg-green-700">
                  Add
                </button>
              </div>
            )}
          </div>

          {/* State */}
          {form.country && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
              {!showCustomState && statesList?.length > 0 ? (
                <>
                  <select 
                    value={form.state} 
                    onChange={e => {
                      if (e.target.value === 'Other') {
                        setShowCustomState(true);
                        setForm({...form, state: ''});
                      } else {
                        setForm({...form, state: e.target.value});
                      }
                    }} 
                    className="w-full p-2 border rounded"
                  >
                    <option value="">Select state</option>
                    {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                    <option value="Other">Other (add new)</option>
                  </select>
                </>
              ) : showCustomState ? (
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="State name" 
                    value={customState} 
                    onChange={e => setCustomState(e.target.value)} 
                    className="flex-1 p-2 border rounded" 
                  />
                  <button type="button" onClick={handleCustomStateSave} className="bg-green-600 text-white px-3 rounded hover:bg-green-700">
                    Add
                  </button>
                </div>
              ) : statesList?.length === 0 && !showCustomState ? (
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Enter state name" 
                    value={customState} 
                    onChange={e => setCustomState(e.target.value)} 
                    className="flex-1 p-2 border rounded" 
                  />
                  <button type="button" onClick={handleCustomStateSave} className="bg-green-600 text-white px-3 rounded hover:bg-green-700">
                    Add
                  </button>
                </div>
              ) : null}
              
              {!showCustomState && statesList?.length > 0 && (
                <button 
                  type="button" 
                  onClick={() => setShowCustomState(true)} 
                  className="text-sm text-green-600 mt-1 block hover:text-green-700"
                >
                  + Add new state
                </button>
              )}
            </div>
          )}

          {/* District */}
          {form.state && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
              {!showCustomDistrict && districtsList?.length > 0 ? (
                <>
                  <select 
                    value={form.district} 
                    onChange={e => {
                      if (e.target.value === 'Other') {
                        setShowCustomDistrict(true);
                        setForm({...form, district: ''});
                      } else {
                        setForm({...form, district: e.target.value});
                      }
                    }} 
                    className="w-full p-2 border rounded"
                  >
                    <option value="">Select district</option>
                    {districtsList.map(d => <option key={d} value={d}>{d}</option>)}
                    <option value="Other">Other (add new)</option>
                  </select>
                </>
              ) : showCustomDistrict ? (
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="District name" 
                    value={customDistrict} 
                    onChange={e => setCustomDistrict(e.target.value)} 
                    className="flex-1 p-2 border rounded" 
                  />
                  <button type="button" onClick={handleCustomDistrictSave} className="bg-green-600 text-white px-3 rounded hover:bg-green-700">
                    Add
                  </button>
                </div>
              ) : districtsList?.length === 0 && !showCustomDistrict ? (
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Enter district name" 
                    value={customDistrict} 
                    onChange={e => setCustomDistrict(e.target.value)} 
                    className="flex-1 p-2 border rounded" 
                  />
                  <button type="button" onClick={handleCustomDistrictSave} className="bg-green-600 text-white px-3 rounded hover:bg-green-700">
                    Add
                  </button>
                </div>
              ) : null}
              
              {!showCustomDistrict && districtsList?.length > 0 && (
                <button 
                  type="button" 
                  onClick={() => setShowCustomDistrict(true)} 
                  className="text-sm text-green-600 mt-1 block hover:text-green-700"
                >
                  + Add new district
                </button>
              )}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:bg-gray-400 transition-colors"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>
        
        {message && (
          <p className={`mt-4 text-center text-sm ${message.includes('✅') ? 'text-green-600' : 'text-red-600'}`}>
            {message}
          </p>
        )}
        
        <p className="text-center mt-4 text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-green-600 hover:text-green-700 font-medium">Login</Link>
        </p>
      </div>
    </div>
  );
}