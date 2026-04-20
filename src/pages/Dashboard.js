import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { boardAPI } from '../utils/api';
import socketService from '../utils/socketService';
import { Search, Plus, Trash2, LogOut, Layout, User } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { useDispatch, useSelector } from 'react-redux';
import { getBoards, createBoard, deleteBoard } from '../redux/slices/boardSlice';
import { logout } from '../redux/slices/authSlice';

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { boards, isLoading } = useSelector((state) => state.boards);
  const [searchQuery, setSearchQuery] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBoard, setNewBoard] = useState({
    title: '',
    description: '',
    backgroundColor: '#0079bf',
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      dispatch(getBoards());
    }
  }, [user, navigate, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleCreateBoard = (e) => {
    e.preventDefault();
    dispatch(createBoard(newBoard));
    setNewBoard({ title: '', description: '', backgroundColor: '#0079bf' });
    setShowCreateModal(false);
  };

  const handleDeleteBoard = (e, id) => {
    e.stopPropagation(); // Prevent navigating to board details
    if (window.confirm('Are you sure you want to delete this board?')) {
      dispatch(deleteBoard(id));
    }
  };

  const colors = ['#0079bf', '#d29034', '#519839', '#b04632', '#89609e', '#cd5a91'];

  const filteredBoards = boards.filter(board => 
    board.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="min-h-screen page-enter">
      {/* Header */}
      <header className="surface-strong backdrop-blur-md border-b border-cyan-100/20 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto mobile-safe-pad sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start">
            <Layout className="w-8 h-8 text-cyan-300" />
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 to-amber-200">
              CollabSync
            </h1>
          </div>
          
          <div className="flex-1 max-w-md w-full md:mx-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-100/70 w-5 h-5 group-focus-within:text-cyan-200 transition-colors" />
              <input
                type="text"
                placeholder="Search boards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/10 border border-cyan-100/20 rounded-lg text-cyan-50 placeholder-cyan-100/50 focus:outline-none focus:ring-2 focus:ring-cyan-300/60 focus:bg-white/15 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <button
               onClick={() => navigate('/profile')}
              className="flex items-center gap-2 group cursor-pointer hover:bg-white/10 px-3 py-1.5 rounded-lg transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-300 to-amber-300 flex items-center justify-center text-slate-900 font-bold text-sm shadow-md group-hover:shadow-lg">
                  <User className="w-5 h-5" />
               </div>
              <span className="text-cyan-50 font-medium group-hover:text-white transition-colors">{user?.name}</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-rose-500/80 hover:bg-rose-500 text-rose-50 rounded-lg backdrop-blur-sm transition-all shadow-lg hover:shadow-rose-500/30 font-medium text-sm flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto mobile-safe-pad sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-8 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <h2 className="text-2xl font-semibold text-cyan-50">Your Boards</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="w-full sm:w-auto justify-center px-6 py-3 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 rounded-lg transition-all shadow-lg font-semibold flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Create New Board
          </button>
        </div>

        {/* Boards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBoards.map((board, index) => (
            <div
              key={board._id}
              className="rounded-xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 overflow-hidden border border-cyan-100/20 backdrop-blur-md group relative stagger-in"
              style={{
                background: `linear-gradient(135deg, ${board.backgroundColor}cc 0%, ${board.backgroundColor}7f 100%)`,
                '--stagger': `${Math.min(index * 70, 560)}ms`,
              }}
            >
              <div
                onClick={() => navigate(`/board/${board._id}`)}
                className="p-6 h-40 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <h3 className="font-bold text-xl text-cyan-50 mb-2 tracking-wide group-hover:text-amber-100 transition-colors">{board.title}</h3>
                  <p className="text-cyan-100/80 text-sm line-clamp-2">{board.description || 'No description'}</p>
                </div>
                <div className="flex justify-between items-end">
                   <p className="text-cyan-50 font-medium bg-black/25 px-2 py-1 rounded text-xs border border-cyan-50/15">
                    {board.lists?.length || 0} lists
                  </p>
                </div>
              </div>
              <button
                onClick={(e) => handleDeleteBoard(e, board._id)}
                className="absolute top-4 right-4 p-2 text-cyan-100/65 hover:text-rose-200 hover:bg-black/20 rounded-full opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>

        {boards.length === 0 && (
          <div className="text-center py-12">
            <p className="text-cyan-100/75 text-lg">
              No boards yet. Create your first board to get started!
            </p>
          </div>
        )}
      </main>

      {/* Create Board Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel rounded-2xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-bold mb-6 text-cyan-50">Create New Board</h3>
            <form onSubmit={handleCreateBoard} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-cyan-100 mb-2">
                  Board Title
                </label>
                <input
                  type="text"
                  value={newBoard.title}
                  onChange={(e) =>
                    setNewBoard({ ...newBoard, title: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 bg-black/25 border border-cyan-100/25 rounded-lg text-cyan-50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent transition-all outline-none"
                  placeholder="Enter board title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-cyan-100 mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={newBoard.description}
                  onChange={(e) =>
                    setNewBoard({ ...newBoard, description: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-black/25 border border-cyan-100/25 rounded-lg text-cyan-50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent transition-all outline-none"
                  placeholder="Enter board description"
                  rows="3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-cyan-100 mb-2">
                  Background Color
                </label>
                <div className="flex gap-3 flex-wrap">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        setNewBoard({ ...newBoard, backgroundColor: color })
                      }
                      className={`w-10 h-10 rounded-full transition-all transform hover:scale-110 ${
                        newBoard.backgroundColor === color
                          ? 'ring-4 ring-white shadow-lg scale-110'
                          : 'hover:shadow-md'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 py-3 rounded-lg hover:from-cyan-300 hover:to-teal-300 transition-all font-semibold shadow-lg"
                >
                  Create Board
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-slate-900/40 text-cyan-100 py-3 rounded-lg hover:bg-slate-900/60 transition-colors font-medium border border-cyan-100/20"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
