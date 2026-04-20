import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

function Profile() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 page-enter">
      <div className="glass-panel p-8 rounded-2xl w-full max-w-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-cyan-500/80 to-amber-300/70"></div>
        
        <div className="relative mt-12 flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-white p-1 shadow-xl">
          <div className="w-full h-full rounded-full bg-cyan-100 flex items-center justify-center text-3xl font-bold text-slate-900">
                    {user.name.charAt(0).toUpperCase()}
                </div>
            </div>
            
        <h1 className="text-3xl font-bold text-cyan-50 mt-4">{user.name}</h1>
        <p className="text-cyan-100 mb-8">{user.email}</p>

            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="surface-strong p-6 rounded-xl border border-cyan-100/20">
            <h3 className="text-cyan-100 font-medium mb-2">Account Status</h3>
            <p className="text-xl font-bold text-emerald-300">Active</p>
                </div>
          <div className="surface-strong p-6 rounded-xl border border-cyan-100/20">
            <h3 className="text-cyan-100 font-medium mb-2">Member Since</h3>
            <p className="text-xl font-bold text-cyan-50">
                        {new Date(user.createdAt || Date.now()).toLocaleDateString()}
                    </p>
                </div>
            </div>

            <button
              onClick={() => navigate('/dashboard')}
          className="mt-8 px-8 py-3 bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-900 rounded-lg transition-all font-semibold"
            >
              Back to Dashboard
            </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
